import type { Language } from "@/i18n/translations";

const dinars = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const twoDecimals = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export const dinarUnit = (lang: Language) => lang === "ar" ? "دج" : "DA";

export function formatDinars(price: number | string, lang: Language, fixed = false) {
  return `${(fixed ? twoDecimals : dinars).format(Number(price))} ${dinarUnit(lang)}`;
}

export function convertDinars(price: number, rate: number) {
  // The DB stores two decimal places for prices and six for rates.
  // Divide scaled integers so a half-cent is rounded up consistently.
  const cents = Math.round(price * 100);
  const convertedCents = Math.round((cents * 1_000_000) / Math.round(rate * 1_000_000));
  return twoDecimals.format(convertedCents / 100);
}
