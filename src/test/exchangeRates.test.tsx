import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import CoursePrice from "@/components/CoursePrice";
import ExchangeRatesForm from "@/components/admin/ExchangeRatesForm";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { convertDinars, formatDinars } from "@/lib/currency";

function showPrice(admin = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <CoursePrice price={5000} />
        {admin && <ExchangeRatesForm />}
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("course pricing", () => {
  it("uses DA in English, دج in Arabic and rounds approximate amounts to cents", () => {
    expect(formatDinars("5000.50", "en")).toBe("5,000.5 DA");
    expect(formatDinars(5000, "ar")).toBe("5,000 دج");
    expect(convertDinars(5000, 150)).toBe("33.33");
    expect(convertDinars(5000, 120)).toBe("41.67");
    expect(convertDinars(1, 8)).toBe("0.13");
    expect(convertDinars(201, 200)).toBe("1.01");
  });

  it("remembers a currency across visits without replacing the dinar price", async () => {
    const read = vi.spyOn(apiClient, "get").mockResolvedValue({ data: { eur: 150, usd: 125 } });
    const view = showPrice();
    expect(await screen.findByText("≈ 33.33 EUR")).toBeVisible();
    expect(read).toHaveBeenCalledWith("/exchange-rates");
    fireEvent.click(screen.getByRole("button", { name: "USD" }));
    expect(screen.getByText("≈ 40.00 USD")).toBeVisible();
    expect(screen.getByText("5,000 DA")).toBeVisible();
    view.unmount();
    localStorage.setItem("lang", "ar");
    showPrice();
    expect(await screen.findByText("≈ 40.00 USD")).toBeVisible();
    expect(screen.getByText("5,000 دج")).toBeVisible();
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("falls back to the available currency when the remembered rate is cleared", async () => {
    localStorage.setItem("course-currency", "usd");
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { eur: 150, usd: null } });
    showPrice();
    expect(await screen.findByText("≈ 33.33 EUR")).toBeVisible();
    expect(screen.queryByText(/USD/)).not.toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it.each([null, 0])("shows only dinars with no euro rate and a USD rate of %s", async (usd) => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { eur: null, usd } });
    showPrice(true);
    await screen.findByLabelText(/1 EUR/);
    expect(screen.getByText("5,000 DA")).toBeVisible();
    expect(screen.queryByText(/≈/)).not.toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("keeps prices visible and offers an admin retry if rates cannot be loaded", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ data: { eur: null, usd: 125 } });
    showPrice(true);
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t load");
    expect(screen.getByText("5,000 DA")).toBeVisible();
    expect(screen.queryByText(/≈/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("≈ 40.00 USD")).toBeVisible();
  });

  it("saves only changed rates, refreshes the card and supports clearing fields", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { eur: 150, usd: 125 } });
    const patch = vi.spyOn(apiClient, "patch")
      .mockResolvedValueOnce({ data: { eur: 160.5, usd: 125 } })
      .mockResolvedValueOnce({ data: { eur: null, usd: 125 } });
    showPrice(true);
    const eur = await screen.findByLabelText(/1 EUR/);
    expect(eur).toHaveValue(150);
    expect(screen.getByLabelText(/1 USD/)).toHaveValue(125);
    fireEvent.change(eur, { target: { value: "160.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Exchange rates saved.")).toBeVisible();
    expect(patch).toHaveBeenCalledWith("/admin/exchange-rates", { eur: 160.5 });
    expect(screen.getByText("≈ 31.15 EUR")).toBeVisible();
    fireEvent.change(eur, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(patch).toHaveBeenLastCalledWith("/admin/exchange-rates", { eur: null }));
    expect(await screen.findByText("≈ 40.00 USD")).toBeVisible();
  });

  it("keeps edits after a failed save and does not change the published price", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { eur: 150, usd: null } });
    vi.spyOn(apiClient, "patch").mockRejectedValue(new Error("forbidden"));
    showPrice(true);
    const eur = await screen.findByLabelText(/1 EUR/);
    fireEvent.change(eur, { target: { value: "155" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t save");
    expect(eur).toHaveValue(155);
    expect(screen.getByText("≈ 33.33 EUR")).toBeVisible();
  });
});
