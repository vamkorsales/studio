export type Country = {
  value: string; // ISO 3166-1 alpha-2 code
  label: string;
  currency: string; // ISO 4217 currency code
  taxRate: number; // General income tax rate for crypto, as a percentage
};

// Note: Tax laws are complex and vary greatly. These are simplified estimates
// for illustrative purposes and should not be considered financial advice.
export const countries: Country[] = [
  { value: "us", label: "United States", currency: "USD", taxRate: 24 },
  { value: "ca", label: "Canada", currency: "CAD", taxRate: 20.5 },
  { value: "gb", label: "United Kingdom", currency: "GBP", taxRate: 20 },
  { value: "au", label: "Australia", currency: "AUD", taxRate: 32.5 },
  { value: "de", label: "Germany", currency: "EUR", taxRate: 25 },
  { value: "jp", label: "Japan", currency: "JPY", taxRate: 20.42 },
  { value: "in", label: "India", currency: "INR", taxRate: 30 },
  { value: "br", label: "Brazil", currency: "BRL", taxRate: 15 },
  { value: "sg", label: "Singapore", currency: "SGD", taxRate: 0 },
  { value: "ch", label: "Switzerland", currency: "CHF", taxRate: 11.5 },
  { value: "pt", label: "Portugal", currency: "EUR", taxRate: 28 },
  { value: "nl", label: "Netherlands", currency: "EUR", taxRate: 33 },
  { value: "za", label: "South Africa", currency: "ZAR", taxRate: 18 },
  { value: "kr", label: "South Korea", currency: "KRW", taxRate: 22 },
];
