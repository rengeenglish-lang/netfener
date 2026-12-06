import { z } from "zod";

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Z0-9-]+$/, "Sadece büyük harf, rakam ve tire kullanın"),
  type: z.enum(["PERCENT", "FIXED", "FREE_PASS"]),
  /** Discount amount; free passes have no discount, so 0 is stored for them. */
  value: z.coerce.number().min(0),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  isActive: z.coerce.boolean().default(true),
  isPublic: z.coerce.boolean().default(false),
  minOrderAmount: z.coerce.number().min(0).optional().or(z.literal("")),
  maxRedemptions: z.coerce.number().int().min(1).optional().or(z.literal("")),
  expiresAt: z.string().trim().optional().or(z.literal("")),
  /** FREE_PASS only. */
  passDays: z.coerce.number().int().min(1).max(366).optional().or(z.literal("")),
  passTier: z.enum(["BASLANGIC", "CIRAK", "UZMAN"]).optional().or(z.literal("")),
}).superRefine((c, ctx) => {
  if (c.type === "FREE_PASS" && !c.passDays) ctx.addIssue({ code: "custom", path: ["passDays"], message: "Ücretsiz geçiş için gün sayısı gerekli." });
  if (c.type !== "FREE_PASS" && !(c.value > 0)) ctx.addIssue({ code: "custom", path: ["value"], message: "İndirim değeri 0'dan büyük olmalı." });
});
