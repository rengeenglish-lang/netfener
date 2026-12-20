"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CART_COUPON_COOKIE } from "@/lib/cart";
import { getAuthContext } from "@/server/auth/context";
import { redeemFreePass } from "@/server/services/coupons.service";
import { markWheelClaimed, wheelClaim } from "@/server/services/wheel.service";

const page = (token: string, extra = "") => `/cark/odul?t=${encodeURIComponent(token)}${extra}`;

/** Puts the wheel's discount code into the cart; the checkout applies it. */
export async function applyWheelDiscountAction(token: string) {
  const claim = await wheelClaim(token);
  if (!claim || claim.freePass || !claim.usable) redirect(page(token));
  (await cookies()).set(CART_COUPON_COOKIE, claim.code, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  await markWheelClaimed(claim.id);
  redirect("/planlar?cark=1");
}

/** Redeems the wheel's free pass on the signed-in account. */
export async function claimWheelPassAction(token: string) {
  const claim = await wheelClaim(token);
  if (!claim || !claim.freePass || !claim.usable) redirect(page(token));
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(page(token))}`);
  const result = await redeemFreePass(user.id, claim.code);
  if (!result.ok) redirect(page(token, `&hata=${encodeURIComponent(result.message)}`));
  await markWheelClaimed(claim.id);
  redirect("/dashboard?cark=1");
}
