import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getExchangeRates, updateExchangeRates } from "@/api/exchangeRates";

const queryKey = ["exchange-rates"] as const;

export function useExchangeRates() {
  return useQuery({ queryKey, queryFn: getExchangeRates, staleTime: 0 });
}

export function useUpdateExchangeRates() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateExchangeRates,
    onSuccess: (rates) => client.setQueryData(queryKey, rates),
  });
}
