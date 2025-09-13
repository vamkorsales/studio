export type CryptoCurrency = {
  value: string;
  label: string;
  // For converter
  rate?: number; // vs USD
  // For mining calculator
  blockReward?: number;
  difficulty?: number;
};

export type FiatCurrency = {
  value: string;
  label: string;
  rate: number; // vs USD
};

export const cryptoCurrencies: CryptoCurrency[] = [
  { value: 'btc', label: 'Bitcoin', rate: 65000, blockReward: 3.125, difficulty: 8.31e13 },
  { value: 'eth', label: 'Ethereum', rate: 3500, blockReward: 2, difficulty: 1.15e16 },
  { value: 'xrp', label: 'Ripple', rate: 0.5, blockReward: 0, difficulty: 0 },
  { value: 'bch', label: 'Bitcoin Cash', rate: 450, blockReward: 6.25, difficulty: 5.21e11 },
  { value: 'link', label: 'Chainlink', rate: 18, blockReward: 0, difficulty: 0 },
  { value: 'dot', label: 'Polkadot', rate: 7, blockReward: 0, difficulty: 0 },
  { value: 'xlm', label: 'Stellar', rate: 0.1, blockReward: 0, difficulty: 0 },
  { value: 'doge', label: 'Dogecoin', rate: 0.15, blockReward: 10000, difficulty: 6.88e6 },
  { value: 'ltc', label: 'Litecoin', rate: 80, blockReward: 6.25, difficulty: 2.12e7 },
  { value: 'xmr', label: 'Monero', rate: 170, blockReward: 0.6, difficulty: 3.65e11 },
  { value: 'sol', label: 'Solana', rate: 150, blockReward: 0.5, difficulty: 1.8e15 },
  { value: 'ada', label: 'Cardano', rate: 0.45, blockReward: 340, difficulty: 1.2e14 },
  { value: 'shib', label: 'Shiba Inu', rate: 0.000025, blockReward: 0, difficulty: 0 },
  { value: 'trx', label: 'TRON', rate: 0.12, blockReward: 0, difficulty: 0 },
  { value: 'avax', label: 'Avalanche', rate: 35, blockReward: 0, difficulty: 0 },
  { value: 'matic', label: 'Polygon', rate: 0.7, blockReward: 0, difficulty: 0 },
  { value: 'uni', label: 'Uniswap', rate: 10, blockReward: 0, difficulty: 0 },
  { value: 'etc', label: 'Ethereum Classic', rate: 30, blockReward: 2.56, difficulty: 2.1e14 },
];

export const fiatCurrencies: FiatCurrency[] = [
  { value: 'usd', label: 'United States Dollar', rate: 1 },
  { value: 'eur', label: 'Euro', rate: 0.92 },
  { value: 'jpy', label: 'Japanese Yen', rate: 157 },
  { value: 'gbp', label: 'British Pound Sterling', rate: 0.78 },
  { value: 'aud', label: 'Australian Dollar', rate: 1.5 },
  { value: 'cad', label: 'Canadian Dollar', rate: 1.37 },
  { value: 'chf', label: 'Swiss Franc', rate: 0.89 },
  { value: 'cny', label: 'Chinese Yuan', rate: 7.25 },
  { value: 'hkd', label: 'Hong Kong Dollar', rate: 7.8 },
  { value: 'sgd', label: 'Singapore Dollar', rate: 1.35 },
  { value: 'sek', label: 'Swedish Krona', rate: 10.5 },
  { value: 'krw', label: 'South Korean Won', rate: 1370 },
  { value: 'nok', label: 'Norwegian Krone', rate: 10.6 },
  { value: 'nzd', label: 'New Zealand Dollar', rate: 1.63 },
  { value: 'inr', label: 'Indian Rupee', rate: 83.5 },
  { value: 'mxn', label: 'Mexican Peso', rate: 18.4 },
  { value: 'twd', label: 'New Taiwan Dollar', rate: 32.3 },
  { value: 'zar', label: 'South African Rand', rate: 18.8 },
  { value: 'brl', label: 'Brazilian Real', rate: 5.4 },
];
