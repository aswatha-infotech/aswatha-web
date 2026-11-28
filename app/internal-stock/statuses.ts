export const STOCK_STATUSES = [
  "Booked and Ready for RTO",
  "Booked and Vehicle Available",
  "Booked But Colour Not Choosen",
  "Booked But Customer Not Interested",
  "Booked but Vehicle Not Available",
  "Cancelled and refunded",
  "Delivered But RTO Not Done",
  "Open Stock",
  "RTO Done and Delivered",
  "RTO Done but Not Delivered",
  "Transfered to Co-dealer",
] as const;

export type StockSummaryCategory = "Open Stock" | "Booked" | "RTO Pending" | "Other statuses";

export function normalizeStockStatus(status: string) {
  return status.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getStockSummaryCategory(status: string): StockSummaryCategory {
  const normalized = normalizeStockStatus(status);
  if (normalized === "open stock") return "Open Stock";
  if (normalized === "booked and ready for rto" || normalized === "delivered but rto not done") {
    return "RTO Pending";
  }
  if (normalized.startsWith("booked")) return "Booked";
  return "Other statuses";
}
