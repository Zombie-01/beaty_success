/** Formats a whole-tögrög amount, e.g. 249000 -> "249,000 ₮" */
export function formatMNT(amount: number): string {
  const rounded = Math.round(amount);
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${rounded < 0 ? "-" : ""}${digits} ₮`;
}
