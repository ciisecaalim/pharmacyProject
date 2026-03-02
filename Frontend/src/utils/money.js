// src/utils/money.js
export const money = (n, { locale = "en-US", currency = "USD" } = {}) => {
  const v = Number(n || 0);
  try {
    let s = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol", // prefers "$" over "US$"
      maximumFractionDigits: 2,
    }).format(v);

    // Safety net for browsers/locales that still prefix "US$"
    if (currency === "USD") s = s.replace(/^US\$/, "$");
    return s;
  } catch {
    // Fallback if Intl fails
    const fixed = v.toFixed(2);
    return `$${fixed}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
};
