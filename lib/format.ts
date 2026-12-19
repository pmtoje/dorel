import { store } from "@/store.config";

const fmt = new Intl.NumberFormat(store.locale, {
  style: "currency",
  currency: store.currency,
  maximumFractionDigits: 0,
});

export const naira = (n: number) => fmt.format(n);
