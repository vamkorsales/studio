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
  { value: 'doge', label: 'Dogecoin', rate: 0.15, blockReward: 10000, difficulty: 6.88e6 },
  { value: 'ltc', label: 'Litecoin', rate: 80, blockReward: 6.25, difficulty: 2.12e7 },
  { value: 'xmr', label: 'Monero', rate: 170, blockReward: 0.6, difficulty: 3.65e11 },
  { value: 'sol', label: 'Solana', rate: 150, blockReward: 0.5, difficulty: 1.8e15 },
  { value: 'ada', label: 'Cardano', rate: 0.45, blockReward: 340, difficulty: 1.2e14 },
];

export const fiatCurrencies: FiatCurrency[] = [
  { value: 'usd', label: 'United States Dollar', rate: 1 },
  { value: 'eur', label: 'Euro', rate: 0.92 },
  { value: 'jpy', label: 'Japanese Yen', rate: 157 },
  { value: 'gbp', label: 'British Pound', rate: 0.78 },
  { value: 'cad', label: 'Canadian Dollar', rate: 1.37 },
  { value: 'aud', label: 'Australian Dollar', rate: 1.5 },
  { value: 'chf', label: 'Swiss Franc', rate: 0.89 },
];
