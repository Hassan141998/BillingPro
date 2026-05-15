export function formatCurrency(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString("en-PK", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function getDaysUntilExpiry(expiryDate: Date | string | null): number | null {
  if (!expiryDate) return null;
  return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function isLowStock(stockQty: number, reorderLevel: number): boolean {
  return stockQty <= reorderLevel;
}

export function isExpiringSoon(expiryDate: Date | string | null, days = 60): boolean {
  if (!expiryDate) return false;
  const d = getDaysUntilExpiry(expiryDate);
  return d !== null && d <= days && d >= 0;
}

export function isExpired(expiryDate: Date | string | null): boolean {
  if (!expiryDate) return false;
  return new Date(expiryDate) < new Date();
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
