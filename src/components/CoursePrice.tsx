import { useState } from "react";
import { currencies, type Currency } from "@/api/exchangeRates";
import { Button } from "@/components/ui/button";
import { useExchangeRates } from "@/hooks/useExchangeRates";
import { useLanguage } from "@/i18n/LanguageContext";
import { convertDinars, formatDinars } from "@/lib/currency";

const preferenceKey = "course-currency";

function savedCurrency(): Currency {
  try {
    return localStorage.getItem(preferenceKey) === "usd" ? "usd" : "eur";
  } catch {
    return "eur";
  }
}

export default function CoursePrice({ price }: { price: number }) {
  const { lang, t } = useLanguage();
  const { data: rates, isError } = useExchangeRates();
  const [preferred, setPreferred] = useState<Currency>(savedCurrency);
  const available = currencies.filter((key) => {
    const rate = rates?.[key];
    return !isError && typeof rate === "number" && Number.isFinite(rate) && rate >= 0.000001;
  });
  const selected = available.includes(preferred) ? preferred : available[0];
  const rate = selected ? rates?.[selected] : null;

  function choose(currency: Currency) {
    setPreferred(currency);
    try {
      localStorage.setItem(preferenceKey, currency);
    } catch {
      // The selection still works when browser storage is unavailable.
    }
  }

  return (
    <div className="text-center mb-6">
      <div className="text-3xl font-bold text-foreground tabular-nums">
        {formatDinars(price, lang)}
      </div>
      {selected && rate != null && (
        <div className="mt-3 space-y-2">
          {available.length > 1 && (
            <div role="group" aria-label={t.rates.choose} className="flex flex-wrap justify-center gap-2">
              {available.map((currency) => (
                <Button
                  key={currency}
                  type="button"
                  size="sm"
                  variant={selected === currency ? "default" : "outline"}
                  aria-pressed={selected === currency}
                  onClick={() => choose(currency)}
                >
                  {currency.toUpperCase()}
                </Button>
              ))}
            </div>
          )}
          <p aria-live="polite" className="text-sm font-medium text-muted-foreground tabular-nums">
            <span className="sr-only">{t.rates.approximate} </span>
            <bdi dir="ltr">≈ {convertDinars(price, rate)} {selected.toUpperCase()}</bdi>
          </p>
        </div>
      )}
    </div>
  );
}
