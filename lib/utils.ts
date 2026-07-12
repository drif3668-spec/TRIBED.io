import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export function riskLabel(risk: string) {
  return risk === "low" ? "منخفض" : risk === "high" ? "مرتفع" : "متوسط";
}

export function maskAccountId(accountId: string) {
  if (accountId.length <= 4) return "****";
  return `${"*".repeat(Math.max(4, accountId.length - 4))}${accountId.slice(-4)}`;
}

export function formatDateTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(date);
}
