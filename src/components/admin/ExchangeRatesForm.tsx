import { useState, type FormEvent } from "react";
import { currencies, type Currency, type ExchangeRates } from "@/api/exchangeRates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useExchangeRates, useUpdateExchangeRates } from "@/hooks/useExchangeRates";
import { useLanguage } from "@/i18n/LanguageContext";
import { dinarUnit } from "@/lib/currency";

export default function ExchangeRatesForm() {
  const { t: { rates: text }, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useExchangeRates();
  const save = useUpdateExchangeRates();
  const [draft, setDraft] = useState<Partial<Record<Currency, string>>>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const changes: Partial<ExchangeRates> = {};
    for (const key of currencies) {
      const value = draft[key];
      if (value !== undefined) changes[key] = value === "" ? null : Number(value);
    }
    save.mutate(changes, { onSuccess: () => setDraft({}) });
  }

  return (
    <section className="mt-8 rounded-xl border bg-card p-5" aria-labelledby="rates-title">
      <h2 id="rates-title" className="text-lg font-semibold">{text.title}</h2>
      {isLoading ? (
        <p role="status">{text.loading}</p>
      ) : isError || !data ? (
        <div className="mt-3 space-y-2">
          <p role="alert" className="text-sm text-destructive">{text.loadError}</p>
          <Button variant="outline" onClick={() => refetch()}>{text.retry}</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-2 space-y-4">
          <p className="text-sm text-muted-foreground">{text.hint}</p>
          <div className="grid gap-4 lg:grid-cols-2">
            {currencies.map((key) => (
              <div key={key} dir="ltr" className="flex items-center gap-2">
                <Label htmlFor={`rate-${key}`} className="whitespace-nowrap">
                  1 {key.toUpperCase()} =
                </Label>
                <Input
                  id={`rate-${key}`}
                  aria-describedby={`unit-${key}`}
                  className="min-w-0 tabular-nums"
                  type="number"
                  inputMode="decimal"
                  min="0.000001"
                  max="999999999.999999"
                  step="0.000001"
                  disabled={save.isPending}
                  value={draft[key] ?? data[key] ?? ""}
                  onChange={(event) => {
                    setDraft({ ...draft, [key]: event.target.value });
                    save.reset();
                  }}
                />
                <span id={`unit-${key}`} className="text-sm font-medium">{dinarUnit(lang)}</span>
              </div>
            ))}
          </div>
          <Button type="submit" disabled={save.isPending || Object.keys(draft).length === 0}>
            {save.isPending ? text.saving : text.save}
          </Button>
          {save.isSuccess && <p role="status" className="text-sm font-medium">{text.saved}</p>}
          {save.isError && <p role="alert" className="text-sm text-destructive">{text.saveError}</p>}
        </form>
      )}
    </section>
  );
}
