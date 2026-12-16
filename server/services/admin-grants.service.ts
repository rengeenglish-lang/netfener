import "server-only";
import { z } from "zod";
import { db } from "@/server/db";
import { deliverOrderItems } from "@/server/services/orders.service";
import { enrollGroupSlotAndSeries } from "@/server/services/group-availability.service";
import { notify } from "@/server/services/notifications.service";
import { addMonths } from "@/lib/plans";
import { NETFENER_EBOOKS } from "@/lib/netfener-ebooks";
import { editionSlug } from "@/lib/netfener-ebook-editions";

/**
 * Admin grants: an administrator gives a student a product without payment, at their own
 * discretion. Each grant is a 0 TL order marked PAID with payment provider ADMIN_GRANT, so the
 * student's access works exactly like a purchase (courses, groups, plans, e-books, Premium) and
 * shows in their orders; it is audited, sends no invoice or receipt and earns no referral reward.
 * A grant can be withdrawn again, which takes back only what that grant gave.
 */
export const ADMIN_GRANT_PROVIDER = "ADMIN_GRANT";
export const PREMIUM_SLUG = "platform-premium-subscription";
const PRINTED_SLUGS = new Set(NETFENER_EBOOKS.map((book) => editionSlug(book.slug, "print")));

async function assertAdministrator(actorId: string) {
  const actor = await db.user.findUnique({ where: { id: actorId }, select: { isActive: true, role: true } });
  if (!actor?.isActive || !["ADMIN", "SUPER_ADMIN"].includes(actor.role)) throw new Error("Erişim tanımlamak için yönetici yetkisi gerekiyor.");
}

/** Things that can't be handed over this way: printed books need an address, group programmes a seat. */
function grantBlocker(product: { slug: string; book: { format: string } | null; course: { curriculumKey: string | null } | null }) {
  if (product.course?.curriculumKey) return "Yapılandırılmış grup programları kontenjanlı olduğu için program sayfasından kaydedilir.";
  if (PRINTED_SLUGS.has(product.slug) || product.book?.format === "PRINT" || product.book?.format === "PRINT_AND_PDF") return "Basılı kitaplar kargo adresi gerektirdiği için buradan tanımlanamaz.";
  return null;
}

/** Products an admin can grant, grouped for the picker (unpublished ones too: admins decide). */
export async function listGrantableProducts() {
  const products = await db.product.findMany({
    orderBy: [{ category: "asc" }, { displayOrder: "asc" }, { title: "asc" }],
    select: { id: true, slug: true, title: true, category: true, isPublished: true, accessMonths: true, planTier: true, book: { select: { format: true } }, course: { select: { curriculumKey: true } } },
  });
  const premium = products.find((p) => p.slug === PREMIUM_SLUG);
  return [
    { id: premium?.id ?? PREMIUM_SLUG, title: premium?.title ?? "Tek Premium Üyelik", category: "PREMIUM" as const, isPublished: true, unit: "ay" },
    ...products
      .filter((p) => p.slug !== PREMIUM_SLUG && !grantBlocker(p))
      .map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        isPublished: p.isPublished,
        unit: p.category === "PLAN" ? "dönem" : p.category === "PREP_GROUP" ? "ay" : null,
      })),
  ];
}

const grantSchema = z.object({
  productId: z.string().trim().min(1, "Bir ürün seçin."),
  quantity: z.coerce.number().int().min(1).max(36).default(1),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

/**
 * Gives `userId` the chosen product free of charge. `quantity` is months for Premium and group
 * lessons (Hazırlık grupları) and plan periods for plans; other products ignore it.
 */
export async function grantProductToUser(actorId: string, userId: string, raw: unknown) {
  await assertAdministrator(actorId);
  const input = grantSchema.parse(raw);
  const student = await db.user.findUnique({ where: { id: userId }, select: { id: true, isActive: true } });
  if (!student) throw new Error("Öğrenci bulunamadı.");

  const isPremium = input.productId === PREMIUM_SLUG;
  const product = isPremium
    ? await db.product.upsert({ where: { slug: PREMIUM_SLUG }, update: {}, create: { slug: PREMIUM_SLUG, title: "Tek Premium Üyelik", category: "STUDY_PACKAGE", basePrice: 0, salePrice: 0, isPublished: false } })
    : await db.product.findUnique({ where: { id: input.productId } });
  if (!product) throw new Error("Ürün bulunamadı.");
  const full = await db.product.findUniqueOrThrow({ where: { id: product.id }, include: { course: true, book: true } });
  const premium = isPremium || full.slug === PREMIUM_SLUG;
  if (!premium) {
    const blocker = grantBlocker(full);
    if (blocker) throw new Error(blocker);
  }
  const quantity = premium || full.category === "PLAN" || full.category === "PREP_GROUP" ? input.quantity : 1;

  const result = await db.$transaction(async (tx) => {
    const now = new Date();
    const order = await tx.order.create({
      data: {
        userId,
        status: "PAID",
        subtotal: 0,
        total: 0,
        ...(premium ? { commercialKind: "PREMIUM" as const } : {}),
        items: {
          create: {
            productId: full.id,
            titleSnapshot: full.title,
            unitPrice: 0,
            lineTotal: 0,
            // Premium lines are always quantity 1; the months live in the period dates below.
            quantity: premium ? 1 : quantity,
            ...(premium ? { purchaseType: "PREMIUM_SUBSCRIPTION" as const, billingInterval: "MONTHLY" as const } : {}),
          },
        },
        payment: { create: { provider: ADMIN_GRANT_PROVIDER, providerRef: input.note || null, amount: 0, status: "SUCCEEDED", paidAt: now } },
      },
      include: { items: { include: { product: { include: { course: true } } } } },
    });
    const item = order.items[0];

    let delivered = { enrolled: 0, slotBookings: [] as string[], renewed: [] as string[] };
    if (premium) {
      // Starts after any Premium time the student already has, so nothing is lost.
      const latest = await tx.membershipSubscription.findFirst({ where: { userId, revokedAt: null, expiresAt: { gt: now } }, orderBy: { expiresAt: "desc" } });
      const startsAt = latest ? latest.expiresAt : now;
      const expiresAt = addMonths(startsAt, quantity);
      await tx.orderItem.update({ where: { id: item.id }, data: { periodStartsAt: startsAt, paidThrough: expiresAt, accessExpiresAt: expiresAt } });
      await tx.membershipSubscription.create({ data: { userId, orderItemId: item.id, interval: "MONTHLY", startsAt, expiresAt } });
      await tx.accessGrant.create({ data: { userId, orderItemId: item.id, capability: "PREMIUM_SIMULATIONS", startsAt, expiresAt } });
    } else {
      delivered = await deliverOrderItems(tx, userId, order.items);
    }
    await tx.commercialAudit.create({
      data: { actorId, action: "ADMIN_GRANT", targetId: order.id, details: { userId, productId: full.id, title: full.title, quantity, note: input.note || null } },
    });
    return { orderId: order.id, title: full.title, ...delivered };
  });

  for (const slotId of result.slotBookings) await enrollGroupSlotAndSeries(slotId, userId).catch(() => null);
  await notify(userId, {
    category: "PURCHASE",
    key: `grant:${result.orderId}`,
    title: "Hesabınıza yeni erişim tanımlandı",
    body: `${result.title} hesabınıza eklendi. İyi çalışmalar!`,
    href: "/dashboard",
    en: { title: "New access added to your account", body: `${result.title} was added to your account. Happy studying!` },
  }).catch(() => null);
  return result;
}

/** What a student can currently use, with where it came from (purchase or admin grant). */
export async function listStudentAccess(userId: string) {
  const now = new Date();
  const [enrollments, plans, memberships, books] = await Promise.all([
    db.enrollment.findMany({
      where: { userId },
      orderBy: { grantedAt: "desc" },
      include: { course: { include: { product: { select: { title: true, category: true } } } }, orderItem: { select: { orderId: true, order: { select: { payment: { select: { provider: true } } } } } } },
    }),
    db.planSubscription.findMany({ where: { userId }, orderBy: { expiresAt: "desc" }, include: { orderItem: { select: { orderId: true, titleSnapshot: true, order: { select: { payment: { select: { provider: true } } } } } } } }),
    db.membershipSubscription.findMany({ where: { userId }, orderBy: { expiresAt: "desc" }, include: { orderItem: { select: { orderId: true, order: { select: { payment: { select: { provider: true } } } } } } } }),
    db.orderItem.findMany({
      where: { order: { userId, status: "PAID" }, product: { category: "BOOK" } },
      include: { order: { select: { id: true, createdAt: true, payment: { select: { provider: true } } } } },
    }),
  ]);
  type Row = { key: string; title: string; kind: string; active: boolean; until: Date | null; granted: boolean; orderId: string | null };
  const rows: Row[] = [];
  for (const e of enrollments) {
    const until = e.paidThrough ?? e.expiresAt;
    rows.push({ key: `e:${e.id}`, title: e.course.product.title, kind: ({ PREP_GROUP: "Grup dersi", MOCK_CAMP: "Deneme kampı", TRANSLATION_SUPPORT: "Çeviri" } as Record<string, string>)[e.course.product.category] ?? "Kurs", active: e.status === "ACTIVE" && (!e.expiresAt || e.expiresAt > now), until, granted: e.orderItem?.order.payment?.provider === ADMIN_GRANT_PROVIDER, orderId: e.orderItem?.orderId ?? null });
  }
  for (const p of plans) rows.push({ key: `p:${p.id}`, title: p.orderItem?.titleSnapshot ?? `Plan · ${p.tier}`, kind: "Plan", active: p.status === "ACTIVE" && p.expiresAt > now, until: p.expiresAt, granted: p.orderItem?.order.payment?.provider === ADMIN_GRANT_PROVIDER, orderId: p.orderItem?.orderId ?? null });
  for (const m of memberships) rows.push({ key: `m:${m.id}`, title: "Tek Premium Üyelik", kind: "Premium", active: !m.revokedAt && m.expiresAt > now, until: m.expiresAt, granted: m.orderItem.order.payment?.provider === ADMIN_GRANT_PROVIDER, orderId: m.orderItem.orderId });
  for (const b of books) rows.push({ key: `b:${b.id}`, title: b.titleSnapshot, kind: "Kitap", active: true, until: null, granted: b.order.payment?.provider === ADMIN_GRANT_PROVIDER, orderId: b.order.id });
  return rows;
}

/** Takes back one admin grant: only what that grant gave, never anything the student paid for. */
export async function revokeAdminGrant(actorId: string, orderId: string) {
  await assertAdministrator(actorId);
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM orders WHERE id = ${orderId} FOR UPDATE`;
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { payment: true, items: { select: { id: true } } } });
    if (!order || order.payment?.provider !== ADMIN_GRANT_PROVIDER) throw new Error("Yalnızca yönetici tarafından tanımlanan erişimler geri alınabilir.");
    if (order.status !== "PAID") return;
    const itemIds = order.items.map((i) => i.id);
    const now = new Date();
    await tx.order.update({ where: { id: orderId }, data: { status: "CANCELLED" } });
    await tx.enrollment.updateMany({ where: { orderItemId: { in: itemIds } }, data: { status: "REVOKED" } });
    await tx.planSubscription.updateMany({ where: { orderItemId: { in: itemIds } }, data: { status: "REVOKED" } });
    await tx.membershipSubscription.updateMany({ where: { orderItemId: { in: itemIds }, revokedAt: null }, data: { revokedAt: now } });
    await tx.accessGrant.updateMany({ where: { orderItemId: { in: itemIds }, revokedAt: null }, data: { revokedAt: now } });
    await tx.commercialAudit.create({ data: { actorId, action: "ADMIN_GRANT_REVOKED", targetId: orderId, details: { userId: order.userId } } });
  });
}
