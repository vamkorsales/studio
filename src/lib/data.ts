export type CryptoCurrency = {
  value: string;
  label: string;
  // For mining calculator
  blockReward?: number;
  difficulty?: number;
};

export type FiatCurrency = {
  value: string;
  label: string;
};

export const cryptoCurrencies: CryptoCurrency[] = [
  { value: 'bitcoin', label: 'Bitcoin', blockReward: 3.125, difficulty: 8.31e13 },
  { value: 'ethereum', label: 'Ethereum', blockReward: 2, difficulty: 1.15e16 },
  { value: 'ripple', label: 'XRP' },
  { value: 'bitcoin-cash', label: 'Bitcoin Cash', blockReward: 6.25, difficulty: 5.21e11 },
  { value: 'chainlink', label: 'Chainlink' },
  { value: 'polkadot', label: 'Polkadot' },
  { value: 'stellar', label: 'Stellar' },
  { value: 'dogecoin', label: 'Dogecoin', blockReward: 10000, difficulty: 6.88e6 },
  { value: 'litecoin', label: 'Litecoin', blockReward: 6.25, difficulty: 2.12e7 },
  { value: 'monero', label: 'Monero', blockReward: 0.6, difficulty: 3.65e11 },
  { value: 'solana', label: 'Solana' },
  { value: 'cardano', label: 'Cardano' },
  { value: 'shiba-inu', label: 'Shiba Inu' },
  { value: 'tron', label: 'TRON' },
  { value: 'avalanche-2', label: 'Avalanche' },
  { value: 'matic-network', label: 'Polygon' },
  { value: 'uniswap', label: 'Uniswap' },
  { value: 'ethereum-classic', label: 'Ethereum Classic', blockReward: 2.56, difficulty: 2.1e14 },
];

export const fiatCurrencies: FiatCurrency[] = [
  { value: 'usd', label: 'United States Dollar' },
  { value: 'eur', label: 'Euro' },
  { value: 'jpy', label: 'Japanese Yen' },
  { value: 'gbp', label: 'British Pound Sterling' },
  { value: 'aud', label: 'Australian Dollar' },
  { value: 'cad', label: 'Canadian Dollar' },
  { value: 'chf', label: 'Swiss Franc' },
  { value: 'cny', label: 'Chinese Yuan' },
  { value: 'hkd', label: 'Hong Kong Dollar' },
  { value: 'sgd', label: 'Singapore Dollar' },
  { value: 'sek', label: 'Swedish Krona' },
  { value: 'krw', label: 'South Korean Won' },
  { value: 'nok', label: 'Norwegian Krone' },
  { value: 'nzd', label: 'New Zealand Dollar' },
  { value: 'inr', label: 'Indian Rupee' },
  { value: 'mxn', label: 'Mexican Peso' },
  { value: 'twd', label: 'New Taiwan Dollar' },
  { value: 'zar', label: 'South African Rand' },
  { value: 'brl', label: 'Brazilian Real' },
];
