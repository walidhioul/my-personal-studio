import { apiClient } from "@/api/client";
import type { ApiResponse } from "@/types/course";

export const currencies = ["eur", "usd"] as const;
export type Currency = (typeof currencies)[number];
export type ExchangeRates = Record<Currency, number | null>;

export async function getExchangeRates(): Promise<ExchangeRates> {
  const response = await apiClient.get<ApiResponse<ExchangeRates>>("/exchange-rates");
  return response.data;
}

export async function updateExchangeRates(changes: Partial<ExchangeRates>): Promise<ExchangeRates> {
  const response = await apiClient.patch<ApiResponse<ExchangeRates>>("/admin/exchange-rates", changes);
  return response.data;
}
