import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell,
  Brush,
  ComposedChart,
  Scatter
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertCircle, 
  Lightbulb, 
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Info,
  RefreshCw,
  LayoutDashboard,
  BarChart3,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Map,
  Target,
  Trophy,
  Medal,
  User as UserIcon,
  MessageSquare,
  Lock,
  Settings,
  LogOut,
  CheckCircle2,
  XCircle,
  Brain,
  Calendar,
  Filter,
  Download,
  Upload,
  Bell,
  Check,
  Users,
  DollarSign,
  HeartPulse,
  ShieldCheck,
  ArrowRightLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MOCK_ECONOMIC_DATA, 
  INDICATORS, 
  EconomicDataPoint, 
  GLOBAL_MARKET_DATA, 
  GLOBAL_TRENDS_DATA,
  COUNTRY_COMPARISON_DATA,
  GLOBAL_LEADERBOARD,
  REGIONAL_LEADERBOARDS,
  MarketData,
  TrendData,
  CountryEconomicData,
  LeaderboardEntry
} from './constants';
import { 
  getEconomicInsights, 
  EconomicInsight, 
  getRegionalData, 
  RegionalData, 
  getRegionalPrediction, 
  RegionalPrediction, 
  getGlobalTrendsAnalysis, 
  GlobalTrendsAnalysis,
  verifyPrediction,
  PredictionVerification
} from './services/geminiService';
import { cn } from './lib/utils';
import { Toaster, toast } from 'sonner';

interface LeaderboardProps {
  title: string;
  entries: LeaderboardEntry[];
  icon: any;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

const NotificationBell = ({ 
  notifications, 
  onMarkRead, 
  onClearAll, 
  isOpen, 
  onToggle 
}: { 
  notifications: Notification[], 
  onMarkRead: (id: string) => void, 
  onClearAll: () => void,
  isOpen: boolean,
  onToggle: () => void
}) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button 
        onClick={onToggle}
        className="relative p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
      >
        <Bell className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-zinc-900">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Notifications</h3>
              <button 
                onClick={onClearAll}
                className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 dark:hover:text-white uppercase tracking-widest"
              >
                Clear All
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-8 h-8 text-zinc-200 dark:text-zinc-800 mx-auto mb-2" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">No new notifications</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div 
                    key={notification.id}
                    onClick={() => onMarkRead(notification.id)}
                    className={cn(
                      "p-4 border-b border-zinc-50 dark:border-zinc-800/50 cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                      !notification.read && "bg-indigo-50/30 dark:bg-indigo-500/5"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "mt-1 w-2 h-2 rounded-full shrink-0",
                        notification.type === 'info' && "bg-indigo-500",
                        notification.type === 'success' && "bg-emerald-500",
                        notification.type === 'warning' && "bg-amber-500",
                        notification.type === 'error' && "bg-rose-500"
                      )} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{notification.title}</h4>
                          <span className="text-[10px] text-zinc-400">{new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Leaderboard: React.FC<LeaderboardProps> = ({ title, entries, icon: Icon }) => (
  <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2 bg-amber-500/10 rounded-lg">
        <Icon className="w-5 h-5 text-amber-500" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{title}</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Top economic forecasters</p>
      </div>
    </div>
    <div className="space-y-4">
      {entries.map((entry) => (
        <div key={entry.name} className="flex items-center gap-4 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:scale-[1.02] transition-all">
          <div className="w-8 h-8 flex items-center justify-center text-sm font-bold text-zinc-400 dark:text-zinc-500">
            #{entry.rank}
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-xs shadow-sm">
            {entry.avatar}
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{entry.name}</h4>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">{entry.predictions} Predictions</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-emerald-500">{entry.accuracy}%</div>
            <div className="flex items-center justify-end gap-1">
              {entry.trend === 'up' && <TrendingUp className="w-3 h-3 text-emerald-500" />}
              {entry.trend === 'down' && <TrendingDown className="w-3 h-3 text-rose-500" />}
              {entry.trend === 'stable' && <Minus className="w-3 h-3 text-zinc-400" />}
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Accuracy</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  const [data, setData] = useState<EconomicDataPoint[]>(MOCK_ECONOMIC_DATA);
  const [insights, setInsights] = useState<EconomicInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [aggregating, setAggregating] = useState(false);
  const [activeMetric, setActiveMetric] = useState<string>('gdp');
  const [activeView, setActiveView] = useState<'dashboard' | 'market' | 'global' | 'pricing' | 'regional' | 'forecasting' | 'profile' | 'comparison' | 'leaderboard-global' | 'leaderboard-regional'>('dashboard');
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['USA', 'UK', 'Japan', 'Germany']);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(['gdp', 'inflation']);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ecoforecast_theme');
    if (saved) return saved as 'light' | 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [aggregatedInfo, setAggregatedInfo] = useState<string | null>(null);
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const saved = localStorage.getItem('ecoforecast_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [userProfile, setUserProfile] = useState({
    name: 'Martino Bayley',
    avatar: 'MB',
    bio: 'Economic enthusiast and strategic forecaster.',
    predictions: [
      { id: 1, text: 'GDP will hit 3% by Q4 2026', correct: null, weight: 0.1 },
      { id: 2, text: 'Inflation will drop below 2% in 2027', correct: null, weight: 0.15 }
    ],
    dms: [
      { id: 1, from: 'System', text: 'Welcome to EcoForecast Pro!' },
      { id: 2, from: 'Analyst Sarah', text: 'Check out the new East Asia trade data.' }
    ]
  });
  const [isAddingPrediction, setIsAddingPrediction] = useState(false);
  const [newPredictionText, setNewPredictionText] = useState('');
  const [verifyingPredictionId, setVerifyingPredictionId] = useState<number | null>(null);
  const [regionalSearch, setRegionalSearch] = useState('');
  const [regionalData, setRegionalData] = useState<RegionalData | null>(null);
  const [regionalPrediction, setRegionalPrediction] = useState<RegionalPrediction | null>(null);
  const [regionalLoading, setRegionalLoading] = useState(false);
  const [globalTrendsAnalysis, setGlobalTrendsAnalysis] = useState<GlobalTrendsAnalysis | null>(null);
  const [globalTrendsLoading, setGlobalTrendsLoading] = useState(false);
  const [chartType, setChartType] = useState<'line' | 'area' | 'candlestick'>('line');
  const [showForecastOnly, setShowForecastOnly] = useState(false);
  const [startYear, setStartYear] = useState(2021);
  const [endYear, setEndYear] = useState(2027);
  const [visibleIndicators, setVisibleIndicators] = useState<string[]>(INDICATORS.map(i => i.id));
  const [tooltipIndicators, setTooltipIndicators] = useState<string[]>(INDICATORS.map(i => i.id));
  const [isTooltipSettingsOpen, setIsTooltipSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Market Refresh',
      message: 'Global market data has been updated with the latest Q1 projections.',
      timestamp: new Date(),
      read: false,
      type: 'info'
    },
    {
      id: '2',
      title: 'Forecast Change',
      message: 'Significant upward trend detected in East Asia GDP projections.',
      timestamp: new Date(Date.now() - 3600000),
      read: false,
      type: 'warning'
    }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isInsightsMinimized, setIsInsightsMinimized] = useState(false);
  const [marketData, setMarketData] = useState(GLOBAL_MARKET_DATA);
  const [marketCountdown, setMarketCountdown] = useState(60);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem('ecoforecast_onboarding_completed') !== 'true';
  });
  const [tourStep, setTourStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMarketCountdown((prev) => {
        if (prev <= 1) {
          refreshMarketData();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const refreshMarketData = () => {
    setMarketData(prev => prev.map(market => {
      const changeAmount = (Math.random() - 0.5) * 0.5; // Small random change
      const newValue = market.value * (1 + changeAmount / 100);
      const newChange = Number((market.change + changeAmount).toFixed(2));
      
      return {
        ...market,
        value: newValue,
        change: newChange,
        status: newChange > 0.5 ? 'bull' : newChange < -0.5 ? 'bear' : 'neutral'
      };
    }));
    toast.info('Market data refreshed', {
      description: 'Global indices updated with latest simulated fluctuations.',
      duration: 2000
    });
    addNotification('Market Data Refreshed', 'Global indices updated with latest simulated fluctuations.', 'info');
  };

  const tourSteps = [
    {
      title: "Welcome to EcoForecast Pro!",
      content: "Your advanced command center for economic analysis and predictive modeling.",
      target: "body",
      position: "center"
    },
    {
      title: "Navigation Hub",
      content: "Switch between Dashboard, Market Analysis, Global Trends, and Pro features here.",
      target: "#sidebar-nav",
      position: "right"
    },
    {
      title: "Interactive Controls",
      content: "Filter by date, toggle indicators, and customize your chart tooltips for precise analysis.",
      target: "#dashboard-filters",
      position: "bottom"
    },
    {
      title: "AI Insights",
      content: "Generate deep-dive analysis on current data using our integrated Gemini AI engine.",
      target: "#ai-analysis-btn",
      position: "bottom"
    }
  ];

  const handleNextStep = () => {
    if (tourStep < tourSteps.length - 1) {
      setTourStep(tourStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const completeOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('ecoforecast_onboarding_completed', 'true');
  };

  const addNotification = (title: string, message: string, type: Notification['type'] = 'info') => {
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      timestamp: new Date(),
      read: false,
      type
    };
    setNotifications(prev => [newNotification, ...prev]);
    toast(title, { description: message });
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
    setShowNotifications(false);
  };

  const CONE_DATA = [
    { year: '2025', value: 100, upper: 100, lower: 100 },
    { year: '2026 Q1', value: 102, upper: 105, lower: 99 },
    { year: '2026 Q2', value: 104, upper: 110, lower: 98 },
    { year: '2026 Q3', value: 106, upper: 118, lower: 96 },
    { year: '2026 Q4', value: 108, upper: 128, lower: 94 },
    { year: '2027 F', value: 110, upper: 145, lower: 90 },
  ];

  const filteredData = data.filter(d => {
    const yearNum = parseInt(d.year);
    const matchesYear = yearNum >= startYear && yearNum <= endYear;
    const matchesForecast = showForecastOnly ? (d.year.includes('(Q1)') || d.year.includes('(F)')) : true;
    return matchesYear && matchesForecast;
  }).map(d => {
    // Simulate OHLC data for the active metric
    const val = d[activeMetric as keyof EconomicDataPoint] as number;
    const variance = val * 0.05; // 5% variance
    return {
      ...d,
      open: val - (Math.random() * variance),
      close: val + (Math.random() * variance - variance / 2),
      high: val + (Math.random() * variance + variance / 2),
      low: val - (Math.random() * variance + variance / 2),
    };
  });

  const fetchInsights = async (info?: string) => {
    setLoading(true);
    try {
      const result = await getEconomicInsights(data, info || aggregatedInfo || undefined, user !== null);
      setInsights(result);
      addNotification('AI Analysis Updated', 'New economic insights have been generated based on current market data.', 'success');
    } catch (error) {
      console.error(error);
      addNotification('Analysis Error', 'Failed to generate AI insights. Please check your connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAggregate = async () => {
    setAggregating(true);
    // Simulate complex data aggregation and verification based on active tab
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    let summary = '';
    let dataToAnalyze: any = data;

    if (activeView === 'dashboard') {
      summary = `Aggregated Dashboard: Verified ${data.length} historical points. Average GDP: ${(data.reduce((acc, d) => acc + d.gdp, 0) / data.length).toFixed(2)}%.`;
      dataToAnalyze = data;
    } else if (activeView === 'market') {
      summary = `Aggregated Market Data: Analyzed ${GLOBAL_MARKET_DATA.length} global indices. Bullish sentiment dominates at 65%.`;
      dataToAnalyze = GLOBAL_MARKET_DATA;
    } else if (activeView === 'global') {
      summary = `Aggregated Global Trends: Processed trade volumes for ${GLOBAL_TRENDS_DATA.length} regions. South Asia leading growth at 6.2%.`;
      dataToAnalyze = GLOBAL_TRENDS_DATA;
    } else if (activeView === 'regional') {
      summary = `Aggregated Regional Data for ${regionalSearch || 'Global'}: Local indicators verified against satellite trade flows.`;
      dataToAnalyze = { region: regionalSearch, status: 'verified' };
    } else if (activeView === 'forecasting') {
      summary = `Aggregated Strategic Forecast: Cone of uncertainty narrowed by 15% using latest volatility metrics.`;
      dataToAnalyze = { forecast: 'strategic', confidence: 0.85 };
    }

    setAggregatedInfo(summary);
    setAggregating(false);
    // Automatically update AI analysis after aggregation as requested
    fetchInsights(summary);
  };

  const handleAnalyzeRegion = async () => {
    if (!regionalSearch.trim()) return;
    setRegionalLoading(true);
    setRegionalPrediction(null);
    try {
      const result = await getRegionalData(regionalSearch);
      setRegionalData(result);
      
      // Generate AI prediction based on the fetched data
      const prediction = await getRegionalPrediction(regionalSearch, result);
      setRegionalPrediction(prediction);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch regional data');
    } finally {
      setRegionalLoading(false);
    }
  };

  const handleAnalyzeGlobalTrends = async () => {
    setGlobalTrendsLoading(true);
    try {
      const result = await getGlobalTrendsAnalysis(GLOBAL_TRENDS_DATA);
      setGlobalTrendsAnalysis(result);
      toast.success('Global trends analysis complete');
    } catch (error) {
      console.error(error);
      toast.error('Failed to analyze global trends');
    } finally {
      setGlobalTrendsLoading(false);
    }
  };

  const handleAddPrediction = () => {
    if (!newPredictionText.trim()) {
      toast.error('Prediction text cannot be empty');
      return;
    }

    const newPrediction = {
      id: Date.now(),
      text: newPredictionText,
      correct: null,
      weight: 0.1 // Default weight
    };

    setUserProfile(prev => ({
      ...prev,
      predictions: [...prev.predictions, newPrediction]
    }));

    setNewPredictionText('');
    setIsAddingPrediction(false);
    toast.success('Prediction added to your profile');
  };

  const handleMarkPrediction = (id: number, status: 'correct' | 'incorrect' | 'pending') => {
    setUserProfile(prev => ({
      ...prev,
      predictions: prev.predictions.map(p => p.id === id ? { ...p, correct: status === 'correct' ? true : status === 'incorrect' ? false : null } : p)
    }));
    toast.success(`Prediction marked as ${status}`);
  };

  const handleVerifyPredictionAI = async (id: number, text: string) => {
    setVerifyingPredictionId(id);
    try {
      const result = await verifyPrediction(text);
      setUserProfile(prev => ({
        ...prev,
        predictions: prev.predictions.map(p => p.id === id ? { ...p, correct: result.status === 'correct' ? true : result.status === 'incorrect' ? false : null } : p)
      }));
      
      if (result.status === 'pending') {
        toast.info('AI Assessment: Too early to tell', { description: result.explanation });
      } else {
        toast.success(`AI Assessment: ${result.status.toUpperCase()}`, { description: result.explanation });
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to verify prediction with AI');
    } finally {
      setVerifyingPredictionId(null);
    }
  };

  const handleExportCSV = () => {
    if (filteredData.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Year', 'GDP (%)', 'Inflation (%)', 'Unemployment (%)', 'Interest Rate (%)'];
    const csvRows = [
      headers.join(','),
      ...filteredData.map(d => [
        d.year,
        d.gdp,
        d.inflation,
        d.unemployment,
        d.interestRate
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ecoforecast_data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Data exported successfully');
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').filter(row => row.trim() !== '');
      
      if (rows.length < 2) {
        toast.error('Invalid CSV format');
        return;
      }

      try {
        const newData: EconomicDataPoint[] = rows.slice(1).map(row => {
          const cols = row.split(',');
          if (cols.length < 5) throw new Error('Invalid row');
          return {
            year: cols[0].trim(),
            gdp: parseFloat(cols[1]),
            inflation: parseFloat(cols[2]),
            unemployment: parseFloat(cols[3]),
            interestRate: parseFloat(cols[4])
          };
        });

        setData(newData);
        toast.success(`Imported ${newData.length} data points`);
      } catch (err) {
        toast.error('Error parsing CSV. Please ensure correct format.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  const handleUpgrade = async () => {
    const toastId = toast.loading('Connecting to Google...');
    try {
      const response = await fetch('/api/auth/url');
      if (!response.ok) {
        throw new Error('Failed to fetch auth URL');
      }
      
      const { url, isDemo } = await response.json();
      
      if (isDemo || !url) {
        toast.info('Developer Mode: Using Demo Login', { id: toastId });
        const demoUser = { email: 'Martino.Bayley@gmail.com' };
        setUser(demoUser);
        localStorage.setItem('ecoforecast_user', JSON.stringify(demoUser));
        setActiveView('dashboard');
        return;
      }
      
      const width = 500;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      
      const authWindow = window.open(
        url,
        'google_oauth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!authWindow) {
        toast.error('Popup blocked. Please allow popups for this site.', { id: toastId });
        return;
      }

      const handleMessage = (event: MessageEvent) => {
        // Basic origin check
        if (!event.origin.includes('run.app') && !event.origin.includes('localhost')) return;

        if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
          const newUser = { email: 'Martino.Bayley@gmail.com' };
          setUser(newUser);
          localStorage.setItem('ecoforecast_user', JSON.stringify(newUser));
          toast.success('Successfully upgraded to Pro Plan!', { id: toastId });
          setActiveView('dashboard');
          window.removeEventListener('message', handleMessage);
        }
      };
      window.addEventListener('message', handleMessage);
    } catch (error) {
      console.error('OAuth error:', error);
      toast.error(error instanceof Error ? error.message : 'Authentication failed', { id: toastId });
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('ecoforecast_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    console.log('Theme toggled to:', newTheme);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const filteredPayload = payload.filter((entry: any) => {
        if (entry.name === 'OHLC') return true;
        const indicator = INDICATORS.find(ind => ind.label === entry.name);
        return indicator ? tooltipIndicators.includes(indicator.id) : true;
      });

      if (filteredPayload.length === 0) return null;

      return (
        <div className={cn(
          "p-4 rounded-2xl border shadow-xl backdrop-blur-md transition-all duration-300 z-50",
          theme === 'dark' 
            ? "bg-zinc-900/95 border-zinc-800 text-white" 
            : "bg-white/95 border-zinc-100 text-zinc-900"
        )}>
          <div className="flex items-center justify-between mb-3 border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">{label}</p>
            <Info className="w-3 h-3 opacity-30" />
          </div>
          <div className="space-y-3">
            {filteredPayload.map((entry: any, index: number) => {
              if (entry.name === 'OHLC') {
                const { open, high, low, close } = entry.payload;
                return (
                  <div key={index} className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] font-bold uppercase tracking-widest">
                    <div className="flex justify-between gap-2">
                      <span className="opacity-50">Open:</span>
                      <span>{open.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-50">High:</span>
                      <span>{high.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-50">Low:</span>
                      <span>{low.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-50">Close:</span>
                      <span>{close.toFixed(2)}%</span>
                    </div>
                  </div>
                );
              }
              const name = entry.name.toLowerCase();
              const isCurrency = name.includes('cash') || name.includes('value') || name.includes('market');
              const isPercentage = name.includes('rate') || name.includes('growth') || name.includes('inflation');
              
              return (
                <div key={index} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span className="text-xs font-medium opacity-70">{entry.name}</span>
                    </div>
                    <span className="text-sm font-bold">
                      {isPercentage ? `${entry.value.toFixed(2)}%` : isCurrency ? formatCurrency(entry.value) : entry.value.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  const CandlestickShape = (props: any) => {
    const { x, y, width, height, open, close, high, low } = props;
    const isUp = close >= open;
    const color = isUp ? '#10b981' : '#ef4444';
    
    const ratio = height / (high - low);
    const openY = y + (high - open) * ratio;
    const closeY = y + (high - close) * ratio;
    
    return (
      <g>
        <line
          x1={x + width / 2}
          y1={y}
          x2={x + width / 2}
          y2={y + height}
          stroke={color}
          strokeWidth={1}
        />
        <rect
          x={x}
          y={Math.min(openY, closeY)}
          width={width}
          height={Math.max(Math.abs(openY - closeY), 1)}
          fill={color}
        />
      </g>
    );
  };

  const latestData = filteredData[filteredData.length - 1] || data[data.length - 1];
  const previousData = filteredData[filteredData.length - 2] || data[data.length - 2];

  const getTrend = (current: number, previous: number) => {
    const diff = current - previous;
    if (diff > 0) return { icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' };
    if (diff < 0) return { icon: TrendingDown, color: 'text-rose-600', bg: 'bg-rose-50' };
    return { icon: Activity, color: 'text-zinc-500', bg: 'bg-zinc-50' };
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <Toaster position="top-center" richColors theme={theme} />
      
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 z-50 flex items-center justify-between px-4 transition-colors duration-300">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <LayoutDashboard className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </button>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-zinc-900 dark:bg-zinc-100 rounded-lg">
              <BarChart3 className="w-4 h-4 text-white dark:text-zinc-900" />
            </div>
            <h1 className="font-bold text-base tracking-tight dark:text-white">EcoForecast</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            {theme === 'light' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            )}
          </button>
          <button
            onClick={() => setActiveView('profile')}
            className="h-8 w-8 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs dark:text-white"
          >
            {userProfile.avatar}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-[60] lg:hidden backdrop-blur-sm"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 h-full w-72 bg-white dark:bg-zinc-900 z-[70] lg:hidden p-6 border-r border-zinc-200 dark:border-zinc-800 transition-colors duration-300"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-zinc-900 dark:bg-zinc-100 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-white dark:text-zinc-900" />
                  </div>
                  <h1 className="font-bold text-lg tracking-tight dark:text-white">EcoForecast</h1>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500 dark:text-zinc-400"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>

              <nav className="space-y-1">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                  { id: 'leaderboard-global', label: 'Global Leaderboard', icon: Trophy },
                  { id: 'market', label: 'Market Analysis', icon: TrendingUp },
                  { id: 'global', label: 'Global Trends', icon: Activity },
                  { id: 'comparison', label: 'Country Comparison', icon: BarChart3 },
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id as any);
                      setIsSidebarOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      activeView === item.id ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
                
                <div className="pt-4 pb-2">
                  <span className="px-3 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Pro Features</span>
                </div>

                <button 
                  onClick={() => {
                    user ? setActiveView('leaderboard-regional') : setActiveView('pricing');
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    activeView === 'leaderboard-regional' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Medal className="w-4 h-4" />
                    Regional Leaderboards
                  </div>
                  {!user && <Lock className="w-3 h-3 opacity-40" />}
                </button>

                <button 
                  onClick={() => {
                    user ? setActiveView('regional') : setActiveView('pricing');
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    activeView === 'regional' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Map className="w-4 h-4" />
                    Regional Dashboard
                  </div>
                  {!user && <Lock className="w-3 h-3 opacity-40" />}
                </button>

                <button 
                  onClick={() => {
                    user ? setActiveView('forecasting') : setActiveView('pricing');
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    activeView === 'forecasting' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Target className="w-4 h-4" />
                    Strategic Node
                  </div>
                  {!user && <Lock className="w-3 h-3 opacity-40" />}
                </button>
              </nav>

              <div className="absolute bottom-6 left-6 right-6">
                <button 
                  onClick={() => {
                    setActiveView('profile');
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-4",
                    activeView === 'profile' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
                  )}
                >
                  <UserIcon className="w-4 h-4" />
                  Profile
                </button>
                <div className="p-4 bg-zinc-900 dark:bg-zinc-800 rounded-xl text-white">
                  <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-2">Pro Plan</h3>
                  <p className="text-sm mb-4">Unlock advanced predictive models.</p>
                  {user ? (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-medium opacity-80">Pro Active</span>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        handleUpgrade();
                        setIsSidebarOpen(false);
                      }}
                      className="w-full py-2 bg-white text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-100 transition-colors"
                    >
                      Upgrade Now
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation (Desktop) */}
      <aside id="sidebar-nav" className="fixed left-0 top-0 hidden h-full w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 lg:block transition-colors duration-300">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-zinc-900 dark:bg-zinc-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-white dark:text-zinc-900" />
            </div>
            <h1 className="font-bold text-lg tracking-tight dark:text-white">EcoForecast</h1>
          </div>
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            )}
          </button>
        </div>

        <nav className="space-y-1">
          <button 
            onClick={() => setActiveView('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'dashboard' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveView('leaderboard-global')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'leaderboard-global' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <Trophy className="w-4 h-4" />
            Global Leaderboard
          </button>
          <button 
            onClick={() => setActiveView('market')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'market' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Market Analysis
          </button>
          <button 
            onClick={() => setActiveView('global')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'global' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <Activity className="w-4 h-4" />
            Global Trends
          </button>
          <button 
            onClick={() => setActiveView('comparison')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'comparison' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            Country Comparison
          </button>
          
          <div className="pt-4 pb-2">
            <span className="px-3 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Pro Features</span>
          </div>

          <button 
            onClick={() => user ? setActiveView('leaderboard-regional') : setActiveView('pricing')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'leaderboard-regional' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <div className="flex items-center gap-3">
              <Medal className="w-4 h-4" />
              Regional Leaderboards
            </div>
            {!user && <Lock className="w-3 h-3 opacity-40" />}
          </button>

          <button 
            onClick={() => user ? setActiveView('regional') : setActiveView('pricing')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'regional' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <div className="flex items-center gap-3">
              <Map className="w-4 h-4" />
              Regional Dashboard
            </div>
            {!user && <Lock className="w-3 h-3 opacity-40" />}
          </button>

          <button 
            onClick={() => user ? setActiveView('forecasting') : setActiveView('pricing')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
              activeView === 'forecasting' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
            )}
          >
            <div className="flex items-center gap-3">
              <Target className="w-4 h-4" />
              Strategic Node
            </div>
            {!user && <Lock className="w-3 h-3 opacity-40" />}
          </button>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="p-4 bg-zinc-900 dark:bg-zinc-800 rounded-xl text-white">
            <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-2">Pro Plan</h3>
            <p className="text-sm mb-4">Unlock advanced predictive models.</p>
            {user ? (
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium opacity-80">Pro Active</span>
              </div>
            ) : (
              <button 
                onClick={handleUpgrade}
                className="w-full py-2 bg-white text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-100 transition-colors"
              >
                Upgrade Now (Demo)
              </button>
            )}
          </div>
          <div className="mt-4">
            <button 
              onClick={() => setActiveView('profile')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                activeView === 'profile' ? "text-zinc-900 bg-zinc-100 dark:text-white dark:bg-zinc-800" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-800"
              )}
            >
              <UserIcon className="w-4 h-4" />
              Profile
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 p-4 md:p-8 lg:p-12 max-w-7xl mx-auto transition-colors duration-300 pt-24 lg:pt-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {activeView === 'dashboard' && 'Economic Outlook'}
              {activeView === 'leaderboard-global' && 'Global Leaderboard'}
              {activeView === 'leaderboard-regional' && 'Regional Leaderboards'}
              {activeView === 'market' && 'Market Analysis'}
              {activeView === 'global' && 'Global Trends'}
              {activeView === 'pricing' && 'Pro Plan'}
              {activeView === 'regional' && 'Regional Analysis'}
              {activeView === 'forecasting' && 'Strategic Node'}
              {activeView === 'profile' && 'User Profile'}
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">
              Current as of {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. AI-driven market analysis.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleAggregate}
              disabled={aggregating}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn("w-4 h-4", aggregating && "animate-spin")} />
              Aggregate & Verify Data
            </button>
            <button 
              id="ai-analysis-btn"
              onClick={() => fetchInsights()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 dark:text-zinc-300"
            >
              <Activity className={cn("w-4 h-4", loading && "animate-pulse")} />
              Update AI Analysis
            </button>
            
            <NotificationBell 
              notifications={notifications}
              onMarkRead={markNotificationRead}
              onClearAll={clearNotifications}
              isOpen={showNotifications}
              onToggle={() => setShowNotifications(!showNotifications)}
            />

            <button
              onClick={() => setActiveView('profile')}
              className={cn(
                "h-10 w-10 rounded-full border-2 shadow-sm flex items-center justify-center font-bold transition-all",
                activeView === 'profile' ? "border-zinc-900 dark:border-white bg-zinc-900 dark:bg-white text-white dark:text-zinc-900" : "border-white dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700"
              )}
            >
              {userProfile.avatar}
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeView === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Interactive Filters */}
              <motion.div 
                id="dashboard-filters"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-center gap-6 mb-8 p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                    <Calendar className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <select 
                      value={startYear} 
                      onChange={(e) => setStartYear(Number(e.target.value))}
                      className="bg-transparent text-sm font-bold text-zinc-900 dark:text-white border-none focus:ring-0 cursor-pointer outline-none"
                    >
                      {[2021, 2022, 2023, 2024, 2025, 2026, 2027].map(y => (
                        <option key={y} value={y} className="dark:bg-zinc-900">{y}</option>
                      ))}
                    </select>
                    <span className="text-zinc-400">—</span>
                    <select 
                      value={endYear} 
                      onChange={(e) => setEndYear(Number(e.target.value))}
                      className="bg-transparent text-sm font-bold text-zinc-900 dark:text-white border-none focus:ring-0 cursor-pointer outline-none"
                    >
                      {[2021, 2022, 2023, 2024, 2025, 2026, 2027].map(y => (
                        <option key={y} value={y} className="dark:bg-zinc-900">{y}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 hidden md:block" />

                <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                  <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg shrink-0">
                    <Filter className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    {INDICATORS.map(ind => (
                      <button
                        key={ind.id}
                        onClick={() => {
                          if (visibleIndicators.includes(ind.id)) {
                            if (visibleIndicators.length > 1) {
                              setVisibleIndicators(visibleIndicators.filter(id => id !== ind.id));
                            }
                          } else {
                            setVisibleIndicators([...visibleIndicators, ind.id]);
                          }
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shrink-0",
                          visibleIndicators.includes(ind.id)
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm"
                            : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        )}
                      >
                        {ind.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 hidden md:block" />

                <button
                  onClick={() => setIsTooltipSettingsOpen(!isTooltipSettingsOpen)}
                  className={cn(
                    "p-2 rounded-lg transition-all ml-auto",
                    isTooltipSettingsOpen 
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm" 
                      : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  )}
                  title="Tooltip Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {isTooltipSettingsOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="w-full overflow-hidden"
                    >
                      <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 mt-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Tooltip Display Settings</h4>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 italic">Select which indicators appear on hover</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {INDICATORS.map(ind => (
                            <button
                              key={ind.id}
                              onClick={() => {
                                if (tooltipIndicators.includes(ind.id)) {
                                  if (tooltipIndicators.length > 1) {
                                    setTooltipIndicators(tooltipIndicators.filter(id => id !== ind.id));
                                  }
                                } else {
                                  setTooltipIndicators([...tooltipIndicators, ind.id]);
                                }
                              }}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                                tooltipIndicators.includes(ind.id)
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20"
                                  : "bg-zinc-50 text-zinc-400 border border-transparent dark:bg-zinc-800/50 dark:text-zinc-600"
                              )}
                            >
                              {ind.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Indicator Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {INDICATORS.filter(ind => visibleIndicators.includes(ind.id)).map((indicator) => {
                  const current = latestData[indicator.id as keyof EconomicDataPoint] as number;
                  const prev = previousData[indicator.id as keyof EconomicDataPoint] as number;
                  const trend = getTrend(current, prev);
                  const TrendIcon = trend.icon;

                  return (
                    <motion.button
                      key={indicator.id}
                      whileHover={{ y: -2 }}
                      onClick={() => setActiveMetric(indicator.id)}
                      className={cn(
                        "p-5 rounded-2xl border transition-all text-left",
                        activeMetric === indicator.id 
                          ? "bg-white dark:bg-zinc-900 border-zinc-900 dark:border-white shadow-sm ring-1 ring-zinc-900 dark:ring-white" 
                          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                      )}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{indicator.label}</span>
                        <div className={cn("p-1.5 rounded-md", trend.bg, "dark:bg-zinc-800")}>
                          <TrendIcon className={cn("w-4 h-4", trend.color)} />
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-zinc-900 dark:text-white">{current}{indicator.unit}</span>
                        <span className={cn("text-xs font-medium", trend.color)}>
                          {current > prev ? '+' : ''}{(current - prev).toFixed(1)}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart Section */}
                <div className="lg:col-span-2 space-y-8">
                  <section className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Forecast Projection</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Historical data vs. 2-year forward outlook</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                          <button 
                            onClick={() => setChartType('line')}
                            className={cn(
                              "px-3 py-1 text-xs font-bold rounded-md transition-all",
                              chartType === 'line' ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-white" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                            )}
                          >
                            Line
                          </button>
                          <button 
                            onClick={() => setChartType('area')}
                            className={cn(
                              "px-3 py-1 text-xs font-bold rounded-md transition-all",
                              chartType === 'area' ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-white" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                            )}
                          >
                            Area
                          </button>
                          <button 
                            onClick={() => setChartType('candlestick')}
                            className={cn(
                              "px-3 py-1 text-xs font-bold rounded-md transition-all",
                              chartType === 'candlestick' ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-white" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                            )}
                          >
                            Candle
                          </button>
                        </div>
                        <button 
                          onClick={() => setShowForecastOnly(!showForecastOnly)}
                          className={cn(
                            "px-3 py-1.5 text-xs font-bold rounded-lg border transition-all",
                            showForecastOnly 
                              ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100" 
                              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                          )}
                        >
                          {showForecastOnly ? 'Show All Data' : 'Forecast Only'}
                        </button>
                      </div>
                    </div>

                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'line' ? (
                          <LineChart data={filteredData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                            <XAxis 
                              dataKey="year" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dy={10}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dx={-10}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend 
                              verticalAlign="top" 
                              align="right" 
                              iconType="circle"
                              wrapperStyle={{ paddingBottom: '20px' }}
                            />
                            {INDICATORS.filter(ind => visibleIndicators.includes(ind.id)).map(ind => (
                              <Line 
                                key={ind.id}
                                type="monotone" 
                                dataKey={ind.id} 
                                name={ind.label}
                                stroke={ind.color} 
                                strokeWidth={activeMetric === ind.id ? 4 : 2}
                                dot={{ r: 4, strokeWidth: 2, fill: theme === 'dark' ? '#18181b' : '#fff' }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                                opacity={activeMetric === ind.id ? 1 : 0.3}
                              />
                            ))}
                            <Brush 
                              dataKey="year" 
                              height={30} 
                              stroke={theme === 'dark' ? '#3f3f46' : '#e4e4e7'}
                              fill={theme === 'dark' ? '#18181b' : '#f4f4f5'}
                              travellerWidth={10}
                            />
                          </LineChart>
                        ) : chartType === 'area' ? (
                          <AreaChart data={filteredData}>
                            <defs>
                              {INDICATORS.filter(ind => visibleIndicators.includes(ind.id)).map(ind => (
                                <linearGradient key={`grad-${ind.id}`} id={`grad-${ind.id}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor={ind.color} stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor={ind.color} stopOpacity={0}/>
                                </linearGradient>
                              ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                            <XAxis 
                              dataKey="year" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dy={10}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dx={-10}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend 
                              verticalAlign="top" 
                              align="right" 
                              iconType="circle"
                              wrapperStyle={{ paddingBottom: '20px' }}
                            />
                            {INDICATORS.filter(ind => visibleIndicators.includes(ind.id)).map(ind => (
                              <Area 
                                key={ind.id}
                                type="monotone" 
                                dataKey={ind.id} 
                                name={ind.label}
                                stroke={ind.color} 
                                fillOpacity={1}
                                fill={`url(#grad-${ind.id})`}
                                strokeWidth={activeMetric === ind.id ? 4 : 2}
                                opacity={activeMetric === ind.id ? 1 : 0.1}
                              />
                            ))}
                            <Brush 
                              dataKey="year" 
                              height={30} 
                              stroke={theme === 'dark' ? '#3f3f46' : '#e4e4e7'}
                              fill={theme === 'dark' ? '#18181b' : '#f4f4f5'}
                              travellerWidth={10}
                            />
                          </AreaChart>
                        ) : (
                          <ComposedChart data={filteredData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                            <XAxis 
                              dataKey="year" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dy={10}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                              dx={-10}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar
                              dataKey="high"
                              name="OHLC"
                              shape={<CandlestickShape />}
                              barSize={20}
                            />
                            <Brush 
                              dataKey="year" 
                              height={30} 
                              stroke={theme === 'dark' ? '#3f3f46' : '#e4e4e7'}
                              fill={theme === 'dark' ? '#18181b' : '#f4f4f5'}
                              travellerWidth={10}
                            />
                          </ComposedChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-zinc-900 p-6 rounded-3xl text-white overflow-hidden relative">
                      <Activity className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5" />
                      <h4 className="text-sm font-semibold uppercase tracking-widest opacity-60 mb-4">Market Volatility</h4>
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-4xl font-bold tracking-tighter">Low</span>
                        <TrendingDown className="w-5 h-5 text-emerald-400" />
                      </div>
                      <p className="text-sm opacity-80 leading-relaxed">
                        The current market environment shows signs of stabilization as inflation pressures ease globally.
                      </p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-zinc-200">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-amber-50 rounded-lg">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        </div>
                        <h4 className="text-sm font-bold text-zinc-900">Upcoming Events</h4>
                      </div>
                      <ul className="space-y-4">
                        <li className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 mt-1.5" />
                          <div>
                            <p className="text-sm font-medium">Fed Interest Rate Decision</p>
                            <p className="text-xs text-zinc-500">March 24, 2026</p>
                          </div>
                        </li>
                        <li className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 mt-1.5" />
                          <div>
                            <p className="text-sm font-medium">Q1 GDP Preliminary Release</p>
                            <p className="text-xs text-zinc-500">April 12, 2026</p>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </section>
                </div>

                {/* AI Insights Sidebar */}
                <div className="space-y-6">
                  <section className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm h-full flex flex-col transition-colors duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                          <Lightbulb className="w-5 h-5 text-zinc-900 dark:text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">AI Analysis</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {insights?.verificationStatus === 'verified' && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            <Activity className="w-3 h-3" />
                            Verified
                          </div>
                        )}
                        <button 
                          onClick={() => setIsInsightsMinimized(!isInsightsMinimized)}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 dark:text-zinc-400"
                          title={isInsightsMinimized ? "Expand Analysis" : "Minimize Analysis"}
                        >
                          {isInsightsMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {!isInsightsMinimized && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <AnimatePresence mode="wait">
                            {loading ? (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex-1 flex flex-col items-center justify-center py-12 text-center"
                        >
                          <RefreshCw className="w-8 h-8 text-zinc-300 dark:text-zinc-700 animate-spin mb-4" />
                          <p className="text-zinc-500 dark:text-zinc-400 text-sm">Synthesizing economic data...</p>
                        </motion.div>
                      ) : insights ? (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-8"
                        >
                          {aggregatedInfo && (
                            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">Aggregation Context</p>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">{aggregatedInfo}</p>
                            </div>
                          )}

                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">Executive Summary</h4>
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed italic font-serif">
                              "{insights.summary}"
                            </p>
                          </div>

                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">Key Risks</h4>
                            <ul className="space-y-4">
                              {insights.keyRisks.map((risk, i) => (
                                <li key={i} className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                                  <div className="flex items-start gap-2">
                                    <ChevronRight className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                                    {typeof risk === 'string' ? (
                                      <span>{risk}</span>
                                    ) : (
                                      <div className="space-y-2">
                                        <span className="font-bold text-zinc-900 dark:text-white">{risk.risk}</span>
                                        <div className="grid grid-cols-1 gap-2 pl-4 border-l-2 border-rose-500/20 ml-1">
                                          <p className="text-xs"><span className="font-bold text-rose-500 uppercase text-[9px] tracking-tighter mr-1">Impact:</span> {risk.impact}</p>
                                          <p className="text-xs bg-zinc-100 dark:bg-zinc-800 p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 italic">
                                            <span className="font-bold text-emerald-500 uppercase text-[9px] tracking-tighter mr-1">Actionable Step:</span> {risk.actionableStep}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">Opportunities</h4>
                            <ul className="space-y-4">
                              {insights.opportunities.map((opp, i) => (
                                <li key={i} className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                                  <div className="flex items-start gap-2">
                                    <ChevronRight className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                    {typeof opp === 'string' ? (
                                      <span>{opp}</span>
                                    ) : (
                                      <div className="space-y-2">
                                        <span className="font-bold text-zinc-900 dark:text-white">{opp.opportunity}</span>
                                        <div className="grid grid-cols-1 gap-2 pl-4 border-l-2 border-emerald-500/20 ml-1">
                                          <p className="text-xs"><span className="font-bold text-emerald-500 uppercase text-[9px] tracking-tighter mr-1">Potential:</span> {opp.potential}</p>
                                          <p className="text-xs bg-zinc-100 dark:bg-zinc-800 p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 italic">
                                            <span className="font-bold text-indigo-500 uppercase text-[9px] tracking-tighter mr-1">Actionable Step:</span> {opp.actionableStep}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                            <div className="flex items-center gap-2 mb-2">
                              <Info className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                              <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Strategic Recommendation</h4>
                            </div>
                            <p className="text-sm font-medium text-zinc-900 dark:text-white">
                              {insights.recommendation}
                            </p>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                          <Activity className="w-12 h-12 text-zinc-100 dark:text-zinc-800 mb-4" />
                          <p className="text-zinc-400 dark:text-zinc-500 text-sm">No analysis available.</p>
                          <button 
                            onClick={() => fetchInsights()}
                            className="mt-4 text-sm font-bold text-zinc-900 dark:text-white underline underline-offset-4"
                          >
                            Generate Insights
                          </button>
                        </div>
                      )}
                          </AnimatePresence>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </section>
                </div>
              </div>
            </motion.div>
          ) : activeView === 'leaderboard-global' ? (
            <motion.div
              key="leaderboard-global"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto"
            >
              <Leaderboard 
                title="Global Forecasting Leaderboard" 
                entries={GLOBAL_LEADERBOARD} 
                icon={Trophy} 
              />
              <div className="mt-8 p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-2">About Global Rankings</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Rankings are calculated based on prediction accuracy, consistency, and the weight of economic indicators analyzed. Top forecasters gain access to exclusive institutional data streams.
                </p>
              </div>
            </motion.div>
          ) : activeView === 'leaderboard-regional' ? (
            <motion.div
              key="leaderboard-regional"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(REGIONAL_LEADERBOARDS).map(([region, entries]) => (
                  <Leaderboard 
                    key={region}
                    title={`${region} Rankings`} 
                    entries={entries} 
                    icon={Medal} 
                  />
                ))}
              </div>
              <div className="p-8 bg-zinc-900 rounded-3xl text-white relative overflow-hidden">
                <Globe className="absolute -right-8 -bottom-8 w-48 h-48 text-white/5" />
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-2">Regional Specialization</h3>
                  <p className="text-sm opacity-60 max-w-xl">
                    Master specific markets to climb regional leaderboards. Regional experts are often consulted for localized economic policy simulations.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : activeView === 'regional' ? (
            <motion.div
              key="regional"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                <h3 className="text-xl font-bold mb-4 text-zinc-900 dark:text-white">Regional Intelligence Node</h3>
                <div className="flex gap-3 mb-8">
                  <input 
                    type="text" 
                    placeholder="Enter country or region name..." 
                    value={regionalSearch}
                    onChange={(e) => setRegionalSearch(e.target.value)}
                    className="flex-1 px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all text-zinc-900 dark:text-white"
                  />
                  <button 
                    onClick={handleAnalyzeRegion}
                    disabled={regionalLoading}
                    className="px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
                  >
                    {regionalLoading ? 'Analyzing...' : 'Analyze Region'}
                  </button>
                </div>

                {regionalData ? (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">GDP Growth</span>
                        <div className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">{regionalData.gdp}</div>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Real-time verified</p>
                      </div>
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Employment</span>
                        <div className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">{regionalData.employment}</div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">Current market rate</p>
                      </div>
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Poverty Rate</span>
                        <div className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">{regionalData.povertyRate}</div>
                        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">Latest reported</p>
                      </div>
                    </div>
                    
                    <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Economic Outlook</h4>
                      <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{regionalData.summary}</p>
                    </div>

                    {regionalPrediction && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-zinc-900 p-8 rounded-3xl text-white relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-6">
                          <div className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                            regionalPrediction.riskLevel === 'Low' ? 'bg-emerald-500/20 text-emerald-400' :
                            regionalPrediction.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                            'bg-rose-500/20 text-rose-400'
                          )}>
                            {regionalPrediction.riskLevel} Risk
                          </div>
                        </div>
                        
                        <div className="relative z-10">
                          <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6">AI Strategic Forecast</h4>
                          
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            <div>
                              <div className="text-4xl font-bold tracking-tighter mb-4">
                                {regionalPrediction.growthProjection}
                                <span className="text-sm font-medium text-zinc-500 ml-2">12M Projection</span>
                              </div>
                              <p className="text-zinc-400 leading-relaxed">
                                {regionalPrediction.forecast}
                              </p>
                            </div>
                            
                            <div>
                              <h5 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-4">Key Growth Drivers</h5>
                              <div className="space-y-3">
                                {regionalPrediction.keyDrivers.map((driver, idx) => (
                                  <div key={idx} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                    <span className="text-sm text-zinc-300">{driver}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {regionalData.sources.length > 0 && (
                      <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <h5 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Sources</h5>
                        <div className="flex flex-wrap gap-2">
                          {regionalData.sources.map((source, idx) => (
                            <a 
                              key={idx} 
                              href={source} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-[10px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 underline truncate max-w-[200px]"
                            >
                              {source}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-20 text-center border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-3xl">
                    <Map className="w-12 h-12 text-zinc-200 dark:text-zinc-800 mx-auto mb-4" />
                    <p className="text-zinc-400 dark:text-zinc-500 font-medium">Enter a region to pull localized trade and economic data.</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeView === 'forecasting' ? (
            <motion.div
              key="forecasting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Strategic Forecasting Node</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Cone of Uncertainty: Cash Flow & Survival Status</p>
                  </div>
                  <Target className="w-6 h-6 text-zinc-300 dark:text-zinc-700" />
                </div>

                <div className="flex gap-3 mb-8">
                  <input 
                    type="text" 
                    placeholder="Enter country or region for strategic analysis..." 
                    value={regionalSearch}
                    onChange={(e) => setRegionalSearch(e.target.value)}
                    className="flex-1 px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all text-zinc-900 dark:text-white"
                  />
                  <button 
                    onClick={handleAnalyzeRegion}
                    disabled={regionalLoading}
                    className="px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
                  >
                    {regionalLoading ? 'Analyzing...' : 'Analyze Strategic Region'}
                  </button>
                </div>
                
                {regionalData ? (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-2">
                          <ArrowRightLeft className="w-4 h-4 text-zinc-400" />
                          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Net Cash Flow</span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white">{regionalData.netCashFlow}</div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">National level flow</p>
                      </div>
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-4 h-4 text-zinc-400" />
                          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Employment Numbers</span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white">{regionalData.employmentNumbers}</div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">Total workforce</p>
                      </div>
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingDown className="w-4 h-4 text-zinc-400" />
                          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Normal Poverty Line</span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white">{regionalData.povertyLine}</div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">Gov baseline</p>
                      </div>
                      <div className="p-6 bg-zinc-900 dark:bg-zinc-800 rounded-2xl border border-zinc-800 dark:border-zinc-700 text-white">
                        <div className="flex items-center gap-2 mb-2">
                          <ShieldCheck className="w-4 h-4 text-indigo-400" />
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Survivor Line Prediction</span>
                        </div>
                        <div className="flex items-end gap-4">
                          <div>
                            <div className="text-xl font-bold text-emerald-400">{regionalData.survivorLine?.overLivable}</div>
                            <p className="text-[8px] text-zinc-500 uppercase font-bold tracking-tighter">Over Livable</p>
                          </div>
                          <div className="w-px h-8 bg-zinc-800" />
                          <div>
                            <div className="text-xl font-bold text-rose-400">{regionalData.survivorLine?.underLivable}</div>
                            <p className="text-[8px] text-zinc-500 uppercase font-bold tracking-tighter">Under Livable</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={CONE_DATA}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                          <XAxis 
                            dataKey="year" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }} 
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }} 
                            tickFormatter={(value) => `$${value}`}
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Area 
                            type="monotone" 
                            dataKey="upper" 
                            stroke="none" 
                            fill="#6366f1" 
                            fillOpacity={0.1} 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="lower" 
                            stroke="none" 
                            fill="#6366f1" 
                            fillOpacity={0.1} 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#6366f1" 
                            strokeWidth={3} 
                            fill="url(#colorValue)" 
                          />
                          <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : (
                  <div className="py-20 text-center border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-3xl">
                    <Target className="w-12 h-12 text-zinc-200 dark:text-zinc-800 mx-auto mb-4" />
                    <p className="text-zinc-400 dark:text-zinc-500 font-medium">Enter a region for strategic forecasting and survivor line analysis.</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeView === 'profile' ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-10">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full bg-zinc-900 dark:bg-zinc-800 text-white text-4xl font-bold flex items-center justify-center shadow-xl">
                      {userProfile.avatar}
                    </div>
                    <button className="absolute bottom-0 right-0 p-2 bg-white dark:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-700 shadow-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors">
                      <Settings className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                    </button>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                      <h3 className="text-3xl font-bold text-zinc-900 dark:text-white">{userProfile.name}</h3>
                      <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-full uppercase tracking-widest w-fit mx-auto md:mx-0">Pro Member</span>
                    </div>
                    <p className="text-zinc-500 dark:text-zinc-400 mb-4">{userProfile.bio}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <MessageSquare className="w-4 h-4" />
                        {userProfile.dms.length} Messages
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <Target className="w-4 h-4" />
                        {userProfile.predictions.length} Predictions
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setUser(null);
                      localStorage.removeItem('ecoforecast_user');
                    }}
                    className="px-4 py-2 text-rose-600 dark:text-rose-400 font-bold text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Personal Predictions</h4>
                    <div className="space-y-3">
                      {userProfile.predictions.map((pred) => (
                        <div key={pred.id} className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-zinc-900 dark:text-white">{pred.text}</p>
                            <div className="flex items-center gap-2">
                              {pred.correct === true && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                              {pred.correct === false && <XCircle className="w-4 h-4 text-rose-500" />}
                              {pred.correct === null && <div className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />}
                              <div className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Weight: {pred.weight * 100}%</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                            <button 
                              onClick={() => handleMarkPrediction(pred.id, 'correct')}
                              className={cn(
                                "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors",
                                pred.correct === true ? "bg-emerald-500 text-white" : "text-zinc-400 hover:text-emerald-500"
                              )}
                            >
                              Correct
                            </button>
                            <button 
                              onClick={() => handleMarkPrediction(pred.id, 'incorrect')}
                              className={cn(
                                "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors",
                                pred.correct === false ? "bg-rose-500 text-white" : "text-zinc-400 hover:text-rose-500"
                              )}
                            >
                              Incorrect
                            </button>
                            <button 
                              onClick={() => handleMarkPrediction(pred.id, 'pending')}
                              className={cn(
                                "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors",
                                pred.correct === null ? "bg-zinc-500 text-white" : "text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                              )}
                            >
                              Reset
                            </button>
                            <div className="flex-1" />
                            <button 
                              disabled={verifyingPredictionId === pred.id}
                              onClick={() => handleVerifyPredictionAI(pred.id, pred.text)}
                              className="flex items-center gap-1.5 px-2 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-md text-[10px] font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                            >
                              {verifyingPredictionId === pred.id ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <Brain className="w-3 h-3" />
                              )}
                              AI Verify
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {isAddingPrediction ? (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-900 dark:border-white space-y-3"
                        >
                          <input 
                            autoFocus
                            type="text"
                            value={newPredictionText}
                            onChange={(e) => setNewPredictionText(e.target.value)}
                            placeholder="Enter your economic prediction..."
                            className="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddPrediction();
                              if (e.key === 'Escape') setIsAddingPrediction(false);
                            }}
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => setIsAddingPrediction(false)}
                              className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={handleAddPrediction}
                              className="px-3 py-1.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold uppercase tracking-widest rounded-lg hover:scale-105 active:scale-95 transition-all"
                            >
                              Save Prediction
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <button 
                          onClick={() => setIsAddingPrediction(true)}
                          className="w-full py-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-400 dark:text-zinc-500 text-sm font-bold hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-500 dark:hover:text-zinc-400 transition-all"
                        >
                          + Add New Prediction
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Recent DMs</h4>
                    <div className="space-y-3">
                      {userProfile.dms.map((dm) => (
                        <div key={dm.id} className="p-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-zinc-900 dark:text-white">{dm.from}</span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">2h ago</span>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">{dm.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm mb-8 mt-8">
                <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white">Data Management</h3>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export Current Data (CSV)
                  </button>
                  <label className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-white text-zinc-900 dark:text-white rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Import New Data (CSV)
                    <input type="file" accept=".csv" onChange={handleImportCSV} className="hidden" />
                  </label>
                </div>
                <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Importing data will overwrite the current economic dataset. Ensure your CSV follows the format: <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">Year, GDP, Inflation, Unemployment, Interest Rate</code>.
                </p>
              </div>

              <div className="bg-emerald-900 p-8 rounded-3xl text-white relative overflow-hidden">
                <TrendingUp className="absolute -right-8 -bottom-8 w-48 h-48 text-white/5" />
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-2">Your Weighted Dashboard</h3>
                  <p className="text-sm opacity-60 mb-6">Your dashboard is currently weighted by your predictions. Accuracy: 85%.</p>
                  <div className="flex items-center gap-4">
                    <button className="px-6 py-3 bg-white text-emerald-900 font-bold rounded-xl hover:bg-zinc-100 transition-colors">
                      View My Public Dashboard
                    </button>
                    <button className="px-6 py-3 bg-emerald-800 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors">
                      Explore Others
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeView === 'pricing' ? (
            <motion.div
              key="pricing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto"
            >
              <div className="text-center mb-12">
                <h3 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mb-4">Elevate Your Economic Intelligence</h3>
                <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto">
                  Get access to institutional-grade tools and real-time global data flows.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                  <h4 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white">Standard Features</h4>
                  <ul className="space-y-4 mb-8">
                    {[
                      'Basic Economic Indicators',
                      'AI-Generated Summaries',
                      'Historical Data Visualization',
                      'Standard Market Analysis'
                    ].map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl text-center">
                    <span className="text-sm font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Current Plan</span>
                  </div>
                </div>

                <div className="bg-zinc-900 dark:bg-zinc-950 p-8 rounded-3xl text-white relative overflow-hidden transition-colors duration-300">
                  <Activity className="absolute -right-8 -bottom-8 w-48 h-48 text-white/5" />
                  <div className="relative z-10">
                    <div className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
                      Most Popular
                    </div>
                    <h4 className="text-xl font-bold mb-6">Pro Features</h4>
                    <ul className="space-y-4 mb-8">
                      {[
                        'Real-time Global Trade Flows',
                        'Advanced Predictive AI Models',
                        'Custom Indicator Tracking',
                        'Exportable Raw Data (CSV/JSON)',
                        'Priority AI Analysis Refresh'
                      ].map((feature) => (
                        <li key={feature} className="flex items-center gap-3">
                          <ChevronRight className="w-4 h-4 text-emerald-400" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={handleUpgrade}
                      className="w-full py-4 bg-white text-zinc-900 font-bold rounded-2xl hover:bg-zinc-100 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Connect with Google
                    </button>
                    <button 
                      onClick={() => {
                        const demoUser = { email: 'Martino.Bayley@gmail.com' };
                        setUser(demoUser);
                        localStorage.setItem('ecoforecast_user', JSON.stringify(demoUser));
                        toast.success('Demo Pro Access Granted');
                        setActiveView('dashboard');
                      }}
                      className="w-full mt-3 py-3 bg-white/10 text-white font-bold rounded-2xl hover:bg-white/20 transition-all border border-white/20"
                    >
                      Use Demo Pro Access
                    </button>
                    <p className="text-[10px] text-center mt-4 opacity-40">
                      By connecting, you agree to our Terms of Service.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white mb-1">99.9%</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Uptime Guarantee</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white mb-1">24/7</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Expert Support</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white mb-1">Global</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Market Coverage</p>
                </div>
              </div>
            </motion.div>
          ) : activeView === 'market' ? (
            <motion.div
              key="market"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <Activity className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Live Market Pulse</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Real-time global index tracking</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
                  <div className="flex items-center gap-2">
                    <RefreshCw className={cn("w-3.5 h-3.5 text-zinc-400", marketCountdown < 5 && "animate-spin")} />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Next Refresh</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={cn(
                      "font-mono text-sm font-bold",
                      marketCountdown < 10 ? "text-rose-500" : "text-zinc-900 dark:text-white"
                    )}>
                      {marketCountdown}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400">s</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {marketData.slice(0, 4).map((market) => (
                  <div key={market.index} className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{market.region}</span>
                      {market.status === 'bull' && <ArrowUpRight className="w-4 h-4 text-emerald-500" />}
                      {market.status === 'bear' && <ArrowDownRight className="w-4 h-4 text-rose-500" />}
                      {market.status === 'neutral' && <Minus className="w-4 h-4 text-zinc-400" />}
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{market.index}</h4>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold text-zinc-900 dark:text-white">{formatCurrency(market.value)}</span>
                      <span className={cn(
                        "text-xs font-bold",
                        market.change > 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {market.change > 0 ? '+' : ''}{market.change}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                  <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white">Major Global Indices</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-zinc-100 dark:border-zinc-800">
                          <th className="pb-4 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Index</th>
                          <th className="pb-4 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Region</th>
                          <th className="pb-4 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Value</th>
                          <th className="pb-4 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Change</th>
                          <th className="pb-4 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                        {marketData.map((market) => (
                          <tr key={market.index} className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                            <td className="py-4 font-bold text-zinc-900 dark:text-white">{market.index}</td>
                            <td className="py-4 text-sm text-zinc-500 dark:text-zinc-400">{market.region}</td>
                            <td className="py-4 font-mono text-sm text-zinc-900 dark:text-zinc-300">{formatCurrency(market.value)}</td>
                            <td className={cn(
                              "py-4 text-sm font-bold",
                              market.change > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                            )}>
                              {market.change > 0 ? '+' : ''}{market.change}%
                            </td>
                            <td className="py-4">
                              <span className={cn(
                                "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                market.status === 'bull' ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" :
                                market.status === 'bear' ? "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400" :
                                "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                              )}>
                                {market.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-zinc-900 dark:bg-zinc-950 p-8 rounded-3xl text-white transition-colors duration-300">
                  <h3 className="text-xl font-bold mb-6">Market Sentiment</h3>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60 mb-2">
                        <span>Bullish</span>
                        <span>65%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '65%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60 mb-2">
                        <span>Bearish</span>
                        <span>25%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-500" style={{ width: '25%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60 mb-2">
                        <span>Neutral</span>
                        <span>10%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-zinc-500" style={{ width: '10%' }} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-12 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-sm italic opacity-80 leading-relaxed">
                      "Market breadth remains positive despite regional headwinds in East Asia. Diversification into South Asian emerging markets is recommended."
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-widest mt-4 opacity-40">— AI Market Strategist</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="global"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Regional Growth Comparison</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">Projected GDP expansion by region</p>
                    </div>
                    <Globe className="w-6 h-6 text-zinc-300 dark:text-zinc-600" />
                  </div>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={GLOBAL_TRENDS_DATA} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                        <XAxis type="number" hide />
                        <YAxis 
                          dataKey="region" 
                          type="category" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                          width={100}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="growth" radius={[0, 4, 4, 0]}>
                          {GLOBAL_TRENDS_DATA.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.growth > 3 ? '#10b981' : entry.growth > 1 ? '#6366f1' : '#f59e0b'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Economic Sentiment Analysis</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">Composite score across key markets</p>
                    </div>
                    <Activity className="w-6 h-6 text-zinc-300 dark:text-zinc-600" />
                  </div>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={GLOBAL_TRENDS_DATA}>
                        <PolarGrid stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                        <PolarAngleAxis dataKey="region" tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 10 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar
                          name="Sentiment"
                          dataKey="sentiment"
                          stroke="#6366f1"
                          fill="#6366f1"
                          fillOpacity={0.5}
                        />
                        <Tooltip content={<CustomTooltip />} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">AI Global Trends Analysis</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Insights into regional growth drivers and trade shifts</p>
                  </div>
                  <button
                    onClick={handleAnalyzeGlobalTrends}
                    disabled={globalTrendsLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold text-xs hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {globalTrendsLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lightbulb className="w-4 h-4" />
                    )}
                    {globalTrendsAnalysis ? 'Refresh Analysis' : 'Analyze Trends'}
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {globalTrendsLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-20 text-center"
                    >
                      <RefreshCw className="w-12 h-12 text-zinc-200 dark:text-zinc-800 animate-spin mx-auto mb-4" />
                      <p className="text-zinc-500 dark:text-zinc-400 font-medium">Analyzing global trade patterns and regional drivers...</p>
                    </motion.div>
                  ) : globalTrendsAnalysis ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                    >
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">Global Outlook Summary</h4>
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed italic font-serif">
                          "{globalTrendsAnalysis.summary}"
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(['Emerging Markets', 'Established Economies', 'Risk Factors'] as const).map((category) => (
                          <div key={category} className="space-y-4">
                            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg w-fit">
                              {category === 'Emerging Markets' && <TrendingUp className="w-3 h-3 text-emerald-500" />}
                              {category === 'Established Economies' && <Activity className="w-3 h-3 text-indigo-500" />}
                              {category === 'Risk Factors' && <AlertCircle className="w-3 h-3 text-rose-500" />}
                              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-400">{category}</span>
                            </div>

                            <div className="space-y-3">
                              {globalTrendsAnalysis.insights
                                .filter(insight => insight.category === category)
                                .map((insight, idx) => (
                                  <div key={idx} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl shadow-sm">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-sm font-bold text-zinc-900 dark:text-white">{insight.region}</span>
                                      <span className={cn(
                                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                        insight.impact === 'High' ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" :
                                        insight.impact === 'Medium' ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" :
                                        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                                      )}>
                                        {insight.impact} Impact
                                      </span>
                                    </div>
                                    <div className="space-y-2">
                                      <div>
                                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Primary Driver</span>
                                        <p className="text-xs text-zinc-600 dark:text-zinc-400">{insight.driver}</p>
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Trade Shift Prediction</span>
                                        <p className="text-xs text-zinc-600 dark:text-zinc-400">{insight.prediction}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="py-20 text-center border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-3xl">
                      <Globe className="w-12 h-12 text-zinc-200 dark:text-zinc-800 mx-auto mb-4" />
                      <p className="text-zinc-400 dark:text-zinc-500 font-medium">Click 'Analyze Trends' to generate AI-driven global insights.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {activeView === 'comparison' && (
            <motion.div
              key="comparison"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Country Comparison</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Side-by-side economic indicator analysis</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {INDICATORS.map((indicator) => (
                      <button
                        key={indicator.id}
                        onClick={() => {
                          if (selectedIndicators.includes(indicator.id)) {
                            if (selectedIndicators.length > 1) {
                              setSelectedIndicators(selectedIndicators.filter(id => id !== indicator.id));
                            }
                          } else {
                            setSelectedIndicators([...selectedIndicators, indicator.id]);
                          }
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                          selectedIndicators.includes(indicator.id)
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-md"
                            : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        )}
                      >
                        {indicator.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-8">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Select Countries</h4>
                  <div className="flex flex-wrap gap-2">
                    {COUNTRY_COMPARISON_DATA.map((data) => (
                      <button
                        key={data.country}
                        onClick={() => {
                          if (selectedCountries.includes(data.country)) {
                            if (selectedCountries.length > 1) {
                              setSelectedCountries(selectedCountries.filter(c => c !== data.country));
                            }
                          } else {
                            setSelectedCountries([...selectedCountries, data.country]);
                          }
                        }}
                        className={cn(
                          "px-4 py-2 rounded-xl text-sm font-medium border transition-all",
                          selectedCountries.includes(data.country)
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-400"
                            : "bg-white border-zinc-200 text-zinc-600 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                        )}
                      >
                        {data.country}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[500px] w-full mt-10">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={COUNTRY_COMPARISON_DATA.filter(d => selectedCountries.includes(d.country))}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#f0f0f0'} />
                      <XAxis 
                        dataKey="country" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: theme === 'dark' ? '#a1a1aa' : '#71717a', fontSize: 12 }}
                        unit="%"
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        verticalAlign="top" 
                        align="right" 
                        iconType="circle"
                        wrapperStyle={{ paddingBottom: '20px' }}
                      />
                      {selectedIndicators.map((indicatorId) => {
                        const indicator = INDICATORS.find(i => i.id === indicatorId);
                        return (
                          <Bar 
                            key={indicatorId}
                            dataKey={indicatorId} 
                            name={indicator?.label} 
                            fill={indicator?.color} 
                            radius={[6, 6, 0, 0]}
                            barSize={30}
                          />
                        );
                      })}
                      <Brush 
                        dataKey="country" 
                        height={30} 
                        stroke={theme === 'dark' ? '#3f3f46' : '#e4e4e7'}
                        fill={theme === 'dark' ? '#18181b' : '#f4f4f5'}
                        travellerWidth={10}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {COUNTRY_COMPARISON_DATA.filter(d => selectedCountries.includes(d.country)).map((data) => (
                  <div key={data.country} className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">{data.country}</h4>
                    <div className="space-y-3">
                      {INDICATORS.map((indicator) => (
                        <div key={indicator.id} className="flex items-center justify-between">
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">{indicator.label}</span>
                          <span className={cn(
                            "text-sm font-bold",
                            selectedIndicators.includes(indicator.id) ? "text-zinc-900 dark:text-white" : "text-zinc-400 dark:text-zinc-600"
                          )}>
                            {(data as any)[indicator.id]}{indicator.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Onboarding Tour Overlay */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-100 dark:bg-zinc-800">
                <motion.div 
                  className="h-full bg-zinc-900 dark:bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${((tourStep + 1) / tourSteps.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-zinc-900 dark:bg-zinc-100 rounded-lg">
                    <BarChart3 className="w-4 h-4 text-white dark:text-zinc-900" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Step {tourStep + 1} of {tourSteps.length}</span>
                </div>
                <button 
                  onClick={completeOnboarding}
                  className="text-xs font-bold text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                >
                  Skip Tour
                </button>
              </div>

              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">
                {tourSteps[tourStep].title}
              </h3>
              <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                {tourSteps[tourStep].content}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {tourSteps.map((_, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "h-1 rounded-full transition-all",
                        i === tourStep ? "w-4 bg-zinc-900 dark:bg-white" : "w-1 bg-zinc-200 dark:bg-zinc-800"
                      )}
                    />
                  ))}
                </div>
                <button 
                  onClick={handleNextStep}
                  className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-zinc-900/10 dark:shadow-white/5"
                >
                  {tourStep === tourSteps.length - 1 ? "Get Started" : "Next Step"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
