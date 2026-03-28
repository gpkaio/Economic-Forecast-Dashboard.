export interface EconomicDataPoint {
  year: string;
  gdp: number;
  inflation: number;
  unemployment: number;
  interestRate: number;
}

export const MOCK_ECONOMIC_DATA: EconomicDataPoint[] = [
  { year: '2021', gdp: 5.9, inflation: 4.7, unemployment: 5.4, interestRate: 0.25 },
  { year: '2022', gdp: 2.1, inflation: 8.0, unemployment: 3.6, interestRate: 1.50 },
  { year: '2023', gdp: 2.5, inflation: 4.1, unemployment: 3.6, interestRate: 5.25 },
  { year: '2024', gdp: 2.1, inflation: 2.8, unemployment: 3.9, interestRate: 5.33 },
  { year: '2025', gdp: 2.4, inflation: 2.6, unemployment: 4.1, interestRate: 4.75 },
  { year: '2026 (Q1)', gdp: 2.2, inflation: 2.3, unemployment: 4.0, interestRate: 4.25 },
  { year: '2027 (F)', gdp: 2.1, inflation: 2.1, unemployment: 4.2, interestRate: 3.50 },
];

export const INDICATORS = [
  { id: 'gdp', label: 'GDP Growth', unit: '%', color: '#10b981' },
  { id: 'inflation', label: 'Inflation Rate', unit: '%', color: '#f59e0b' },
  { id: 'unemployment', label: 'Unemployment', unit: '%', color: '#ef4444' },
  { id: 'interestRate', label: 'Interest Rate', unit: '%', color: '#6366f1' },
];

export interface MarketData {
  index: string;
  region: string;
  value: number;
  change: number;
  status: 'bull' | 'bear' | 'neutral';
}

export const GLOBAL_MARKET_DATA: MarketData[] = [
  { index: 'S&P 500', region: 'USA', value: 5241.53, change: 1.2, status: 'bull' },
  { index: 'FTSE 100', region: 'UK', value: 7930.92, change: 0.8, status: 'bull' },
  { index: 'Nikkei 225', region: 'Japan', value: 40888.43, change: -0.5, status: 'bull' },
  { index: 'DAX', region: 'Germany', value: 18179.25, change: 0.3, status: 'neutral' },
  { index: 'Hang Seng', region: 'Hong Kong', value: 16499.47, change: -2.1, status: 'bear' },
  { index: 'CAC 40', region: 'France', value: 8179.72, change: 0.4, status: 'bull' },
  { index: 'Nifty 50', region: 'India', value: 22096.75, change: 1.5, status: 'bull' },
  { index: 'ASX 200', region: 'Australia', value: 7813.70, change: 0.2, status: 'neutral' },
];

export interface TrendData {
  region: string;
  growth: number;
  tradeVolume: number;
  sentiment: number;
}

export const GLOBAL_TRENDS_DATA: TrendData[] = [
  { region: 'North America', growth: 2.1, tradeVolume: 85, sentiment: 72 },
  { region: 'European Union', growth: 0.8, tradeVolume: 78, sentiment: 58 },
  { region: 'East Asia', growth: 4.5, tradeVolume: 92, sentiment: 81 },
  { region: 'South Asia', growth: 6.2, tradeVolume: 65, sentiment: 88 },
  { region: 'Latin America', growth: 1.5, tradeVolume: 45, sentiment: 42 },
  { region: 'Middle East', growth: 3.1, tradeVolume: 72, sentiment: 65 },
];

export interface CountryEconomicData {
  country: string;
  gdp: number;
  inflation: number;
  unemployment: number;
  interestRate: number;
}

export const COUNTRY_COMPARISON_DATA: CountryEconomicData[] = [
  { country: 'USA', gdp: 2.1, inflation: 3.1, unemployment: 3.8, interestRate: 5.25 },
  { country: 'UK', gdp: 0.5, inflation: 4.0, unemployment: 4.2, interestRate: 5.25 },
  { country: 'Japan', gdp: 1.2, inflation: 2.5, unemployment: 2.4, interestRate: 0.1 },
  { country: 'Germany', gdp: -0.3, inflation: 2.9, unemployment: 5.8, interestRate: 4.5 },
  { country: 'France', gdp: 0.9, inflation: 3.4, unemployment: 7.5, interestRate: 4.5 },
  { country: 'India', gdp: 7.3, inflation: 5.1, unemployment: 7.0, interestRate: 6.5 },
  { country: 'Australia', gdp: 1.5, inflation: 4.1, unemployment: 3.7, interestRate: 4.35 },
  { country: 'Canada', gdp: 1.1, inflation: 3.4, unemployment: 5.8, interestRate: 5.0 },
];

export interface LeaderboardEntry {
  rank: number;
  name: string;
  accuracy: number;
  predictions: number;
  avatar: string;
  trend: 'up' | 'down' | 'stable';
}

export const GLOBAL_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: 'Elena Vance', accuracy: 94.2, predictions: 128, avatar: 'EV', trend: 'up' },
  { rank: 2, name: 'Marcus Thorne', accuracy: 91.8, predictions: 85, avatar: 'MT', trend: 'up' },
  { rank: 3, name: 'Sarah Chen', accuracy: 89.5, predictions: 210, avatar: 'SC', trend: 'stable' },
  { rank: 4, name: 'David Miller', accuracy: 88.2, predictions: 56, avatar: 'DM', trend: 'down' },
  { rank: 5, name: 'Aisha Khan', accuracy: 87.9, predictions: 94, avatar: 'AK', trend: 'up' },
];

export const REGIONAL_LEADERBOARDS: Record<string, LeaderboardEntry[]> = {
  'North America': [
    { rank: 1, name: 'John Doe', accuracy: 96.5, predictions: 45, avatar: 'JD', trend: 'up' },
    { rank: 2, name: 'Jane Smith', accuracy: 92.1, predictions: 38, avatar: 'JS', trend: 'stable' },
    { rank: 3, name: 'Bob Wilson', accuracy: 88.4, predictions: 52, avatar: 'BW', trend: 'down' },
  ],
  'European Union': [
    { rank: 1, name: 'Hans Müller', accuracy: 93.2, predictions: 64, avatar: 'HM', trend: 'up' },
    { rank: 2, name: 'Claire Dubois', accuracy: 91.5, predictions: 41, avatar: 'CD', trend: 'up' },
    { rank: 3, name: 'Luca Rossi', accuracy: 89.8, predictions: 55, avatar: 'LR', trend: 'stable' },
  ],
  'East Asia': [
    { rank: 1, name: 'Yuki Tanaka', accuracy: 95.8, predictions: 72, avatar: 'YT', trend: 'up' },
    { rank: 2, name: 'Wei Zhang', accuracy: 94.2, predictions: 88, avatar: 'WZ', trend: 'up' },
    { rank: 3, name: 'Min-ho Kim', accuracy: 91.4, predictions: 63, avatar: 'MK', trend: 'down' },
  ],
};
