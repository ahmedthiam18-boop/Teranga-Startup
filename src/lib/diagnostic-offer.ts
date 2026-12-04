/**
 * Single source for the paid diagnostic report offer. Change the price here only.
 * `onlinePaymentAvailable` stays false until a payment provider and a signed webhook are verified.
 */
export const DIAGNOSTIC_REPORT_OFFER = {
  productKey: "diagnostic_full_report",
  name: "Rapport complet du diagnostic",
  priceFcfa: 1500,
  priceNote: "Prix de lancement indicatif",
  onlinePaymentAvailable: false,
} as const;

export const formatFcfa = (n: number) =>
  `${new Intl.NumberFormat("fr-FR").format(n).replace(/\u202f|\u00a0/g, " ")} FCFA`;

/** Access is granted only by a confirmed server-side record; nothing client-supplied counts. */
export function hasConfirmedAccess(
  rows: readonly { status: string; product_key: string; confirmed_at: string | null }[],
  productKey: string = DIAGNOSTIC_REPORT_OFFER.productKey,
) {
  return rows.some((r) => r.product_key === productKey && r.status === "paid" && !!r.confirmed_at);
}
