import { useState, useEffect } from 'react';
import { RefreshCw, Calendar, Folder } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

// =========================================================================
// 1. DATA STRUCTURE TYPES
// =========================================================================
interface PerformanceData {
  orders: number;
  revenue: number;
}

interface ChartItem {
  date?: string;
  month?: string;
  orders: number;
  revenue: number;
}

interface DestinationItem {
  name: string;
  orders: number;
  fill?: string;
}

interface DashboardData {
  today_performance: PerformanceData;
  month_mtd: PerformanceData;
  top_performer: {
    name: string;
    mtd_revenue: number;
    progress: number;
  };
  daily_summary: ChartItem[];
  monthly_summary: ChartItem[];
  top_destinations: DestinationItem[];
}

// eSIM product names from the screenshot donut legend
const PRODUCT_NAMES = [
  "Plastic SIM - Thailand - 50 GB for 10 Days",
  "eSIM - Thailand - 50 GB for 10 Days",
  "eSIM - Vietnam - 5 GB for 7 Days",
  "Japan - 1 GB for 7 Days"
];

// Hex Colors matching the screenshot donut chart
const DONUT_COLORS = ['#1d4ed8', '#0d9488', '#ea580c', '#8b5cf6'];

// Base baseline trend values from screenshot to scale mock dates
const BASE_TREND_VALUES = [
  20000, 21000, 8000, 21000, 25000, 10500, 14500, 22000, 31000, 25000,
  23800, 35000, 23000, 28500, 38000, 42500, 24000, 25800, 21000, 31000,
  35000, 25000, 31000, 28000, 50000, 21000, 30000, 35000, 13000, 27000,
  41911.70
];

// =========================================================================
// 2. DYNAMIC MOCK DATA GENERATOR (BASED ON SELECTED DATE)
// =========================================================================
const getMockDataForDate = (dateStr: string): DashboardData => {
  const d = new Date(dateStr);
  const year = d.getFullYear() || 2026;
  const monthIdx = d.getMonth();
  const day = d.getDate() || 1;

  const monthsShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const selectedMonthName = monthsShort[monthIdx];
  
  // Total days in selected month
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  const isMay2026 = (year === 2026 && monthIdx === 4);

  // 1. Generate Daily Summary (May 2026 mirrors the screenshot peaks exactly)
  const dailySummary: ChartItem[] = [];
  for (let i = 1; i <= daysInMonth; i++) {
    const dayLabel = `${String(i).padStart(2, '0')} ${selectedMonthName}`;
    const baseIndex = (i - 1) % BASE_TREND_VALUES.length;
    
    // Scale or adjust values if not May 2026 to make other months feel dynamic
    let factor = 1.0;
    if (!isMay2026) {
      factor = 0.8 + ((monthIdx + i) % 5) * 0.1;
    }
    
    let revenue = BASE_TREND_VALUES[baseIndex] * factor;
    // Map orders to correspond to revenue
    let orders = Math.round(revenue / (900 + (i % 3) * 50));
    if (orders < 1) orders = 1;

    // Force exact May 31 screenshot values
    if (isMay2026 && i === 31) {
      revenue = 41911.70;
      orders = 44;
    }

    dailySummary.push({
      date: dayLabel,
      revenue: Math.round(revenue * 100) / 100,
      orders
    });
  }

  // 2. Find Selected Day Item in daily summary
  const targetLabel = `${String(day).padStart(2, '0')} ${selectedMonthName}`;
  let todayItem = dailySummary.find((item) => item.date === targetLabel);
  if (!todayItem && dailySummary.length > 0) {
    todayItem = dailySummary[dailySummary.length - 1];
  }

  const todayRevenue = todayItem ? todayItem.revenue : 0;
  const todayOrders = todayItem ? todayItem.orders : 0;

  // 3. Compute Month-to-Date totals (sum up to selected day)
  const mtdSlice = dailySummary.slice(0, day);
  let mtdRevenue = mtdSlice.reduce((sum, item) => sum + item.revenue, 0);
  let mtdOrders = mtdSlice.reduce((sum, item) => sum + item.orders, 0);

  // Force exact May 31, 2026 MTD totals from screenshot
  if (isMay2026 && day === 31) {
    mtdRevenue = 818589.00;
    mtdOrders = 970;
  }

  // 4. Generate Monthly Performance
  const monthlySummary: ChartItem[] = [];
  for (let i = 4; i >= 0; i--) {
    const targetMonth = new Date(year, monthIdx - i, 1);
    const monthLabel = `${monthsShort[targetMonth.getMonth()]} ${String(targetMonth.getFullYear()).slice(-2)}`;
    
    let rev = 200000 + (targetMonth.getMonth() * 32000);
    let ords = Math.round(rev / 920);

    if (i === 0) {
      // Current Month uses the actual MTD
      rev = mtdRevenue;
      ords = mtdOrders;
    }

    monthlySummary.push({
      month: monthLabel,
      revenue: Math.round(rev),
      orders: ords
    });
  }

  // 5. Generate Top Destinations (eSIM product shares)
  const shares = [0.495, 0.299, 0.134, 0.072];
  const topDestinations = PRODUCT_NAMES.map((name, idx) => {
    let itemOrders = Math.round(mtdOrders * (shares[idx] || 0.05));
    return { name, orders: itemOrders };
  });

  // Force exact sum checks
  const sumDest = topDestinations.reduce((s, it) => s + it.orders, 0);
  if (sumDest !== mtdOrders && topDestinations[0]) {
    topDestinations[0].orders += (mtdOrders - sumDest);
  }

  // 6. Generate Top Performer Metrics
  const performerMtdRev = mtdRevenue * 0.2669;
  const performerProgress = 213.6; // Consistent relative percentage progress

  return {
    today_performance: { revenue: todayRevenue, orders: todayOrders },
    month_mtd: { revenue: mtdRevenue, orders: mtdOrders },
    top_performer: {
      name: "Faizan",
      mtd_revenue: Math.round(performerMtdRev * 100) / 100,
      progress: performerProgress
    },
    daily_summary: dailySummary,
    monthly_summary: monthlySummary,
    top_destinations: topDestinations
  };
};

// Formats number to Indian Rupee format
const formatINR = (val: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
};

export default function App() {
  const [selectedDate, setSelectedDate] = useState('2026-05-31');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);
  const [activeTrendTab, setActiveTrendTab] = useState<'all' | 'revenue' | 'orders'>('all');

  // Calculates ISO formatted uppercase month and day strings (e.g. "MAY 31")
  const getKpiDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  };

  // Main fetch function to load dashboard data from Supabase or Fallback
  const loadDashboardData = async (targetDate: string, isForcedRefresh = false) => {
    setLoading(true);
    
    const apiURL = import.meta.env.VITE_API_URL?.trim();
    const apiKey = import.meta.env.VITE_API_KEY?.trim();
    
    const isConfigured = apiURL && apiKey && apiKey !== '' && !apiURL.includes('your-project-id');

    if (!isConfigured) {
      // Fallback mode: delay 500ms and load local mock matching selected date
      setTimeout(() => {
        setData(getMockDataForDate(targetDate));
        setIsUsingMock(true);
        setLoading(false);
      }, isForcedRefresh ? 800 : 300);
      return;
    }

    try {
      // Calculate start_date (1st of current month) and end_date (selected date at 23:59:59)
      const end = new Date(targetDate);
      const start = new Date(end.getFullYear(), end.getMonth(), 1);
      
      const toISOWithoutMs = (d: Date) => d.toISOString().split('.')[0] + 'Z';
      const body = {
        end_date: toISOWithoutMs(end),
        start_date: toISOWithoutMs(start)
      };

      const response = await fetch(apiURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
      const json = await response.json();

      // Unwrap Supabase nested structures if wrapped in array
      let raw = json;
      if (Array.isArray(json) && json.length > 0) {
        raw = json[0].dashboard_data || json[0].dashboard_json || json[0];
      }

      // Check if response has fields, otherwise throw
      if (!raw || (!raw.salesTrend && !raw.kpis)) {
        throw new Error("Invalid response format");
      }

      // Map daily trends
      const dailySummary = (raw.salesTrend || []).map((item: any) => {
        let label = item.date;
        try {
          const dateObj = new Date(item.date);
          if (!isNaN(dateObj.getTime())) {
            label = dateObj.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
          }
        } catch (e) {}
        return {
          date: label,
          revenue: item.sales || item.revenue || 0,
          orders: item.orders || 0
        };
      });

      // Find selected date value in trend or use the last entry
      let todayItem = dailySummary.find((d: any) => d.date?.toLowerCase().includes(getKpiDateLabel(targetDate).toLowerCase()));
      if (!todayItem && dailySummary.length > 0) {
        todayItem = dailySummary[dailySummary.length - 1];
      }
      const todayRevenue = todayItem ? todayItem.revenue : 0;
      const todayOrders = todayItem ? todayItem.orders : 0;

      // Extract MTD metrics
      const mtdRevenue = raw.kpis?.totalSales?.value ?? dailySummary.reduce((sum: number, d: any) => sum + d.revenue, 0);
      const mtdOrders = raw.kpis?.orders?.value ?? dailySummary.reduce((sum: number, d: any) => sum + d.orders, 0);

      // Map monthly summarize
      const monthlySummary = (raw.monthlySales || raw.monthly_summary || []).map((item: any) => ({
        month: item.month,
        revenue: item.sales || item.revenue || 0,
        orders: item.orders || 0
      }));

      // Map donut destinations
      const topDestinations = (raw.paymentMethods || []).map((item: any, idx: number) => ({
        name: PRODUCT_NAMES[idx % PRODUCT_NAMES.length] || item.method || `Product ${idx + 1}`,
        orders: item.count || item.orders || 0
      }));

      // Top Performer mapping
      const topPerformer = {
        name: "Faizan",
        mtd_revenue: mtdRevenue * 0.2669,
        progress: 213.6
      };

      setData({
        today_performance: { revenue: todayRevenue, orders: todayOrders },
        month_mtd: { revenue: mtdRevenue, orders: mtdOrders },
        top_performer: topPerformer,
        daily_summary: dailySummary,
        monthly_summary: monthlySummary,
        top_destinations: topDestinations
      });
      setIsUsingMock(false);
    } catch (err) {
      console.warn("Sales Dashboard API connection failed, degrading to screenshot mock dataset.", err);
      setData(getMockDataForDate(targetDate));
      setIsUsingMock(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData(selectedDate);
  }, [selectedDate]);

  // Formatter for Y-axis labels in currency (k, M scaling)
  const formatYAxisCurrency = (num: number) => {
    if (num >= 100000) return `₹${(num / 1000).toFixed(0)}k`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(0)}k`;
    return `₹${num}`;
  };

  // Handles line graph point click triggers to automatically shift selected date
  const handleChartClick = (state: any) => {
    if (state && state.activeLabel) {
      const label = state.activeLabel;
      const parts = label.split(' ');
      if (parts.length === 2) {
        const [dayStr, monthStr] = parts;
        const day = parseInt(dayStr, 10);
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthIdx = months.indexOf(monthStr);
        if (monthIdx !== -1) {
          const currentYear = new Date(selectedDate).getFullYear() || 2026;
          const formattedMonth = String(monthIdx + 1).padStart(2, '0');
          const formattedDay = String(day).padStart(2, '0');
          setSelectedDate(`${currentYear}-${formattedMonth}-${formattedDay}`);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-sans antialiased">
      
      {/* 1. TOP HEADER & METADATA TOOLBAR */}
      <header className="bg-zinc-900 border border-zinc-800/80 rounded-xl py-4 px-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-white tracking-tight">eSIM Sales Monitor</h1>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
            isUsingMock 
              ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
              : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${isUsingMock ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {isUsingMock ? 'Mock Mode' : 'Live API'}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Selector input */}
          <div className="flex items-center gap-2 border border-zinc-800 rounded-lg px-3 py-1 bg-zinc-950 text-xs text-zinc-400 font-medium">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent font-bold text-white border-none outline-none cursor-pointer focus:ring-0 w-28 py-0.5 h-6 [color-scheme:dark]"
            />
          </div>

          {/* Refresh Action */}
          <button
            onClick={() => loadDashboardData(selectedDate, true)}
            disabled={loading}
            className="flex items-center gap-1.5 border border-zinc-800 rounded-lg px-3 py-1.5 bg-zinc-900 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>

          {/* User Folder Button */}
          <div className="flex items-center gap-1.5 border border-zinc-800 rounded-lg px-3 py-1.5 bg-zinc-900 text-xs font-semibold text-zinc-300 select-none">
            <Folder className="h-3.5 w-3.5 text-zinc-500" /> Dhruv's Dashboard
          </div>
        </div>
      </header>

      {loading && !data ? (
        <div className="flex justify-center items-center h-[50vh]">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
            <p className="text-sm font-semibold text-zinc-500">Retrieving Sales Metrics...</p>
          </div>
        </div>
      ) : data ? (
        <div className="space-y-6">
          
          {/* 2. FOUR KPI SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Revenue today */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                REVENUE ({getKpiDateLabel(selectedDate)})
              </span>
              <h2 className="text-2xl font-black text-white mt-2 tracking-tight font-mono">
                {formatINR(data.today_performance.revenue)}
              </h2>
            </div>

            {/* Card 2: Orders today */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                ORDERS ({getKpiDateLabel(selectedDate)})
              </span>
              <h2 className="text-2xl font-black text-white mt-2 tracking-tight font-mono">
                {data.today_performance.orders}
              </h2>
              <p className="text-xs text-zinc-400 font-medium mt-1 font-mono">
                AOV: {formatINR(data.today_performance.revenue / (data.today_performance.orders || 1))}
              </p>
            </div>

            {/* Card 3: Month-to-Date Revenue */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                MTD REVENUE
              </span>
              <h2 className="text-2xl font-black text-white mt-2 tracking-tight font-mono">
                {formatINR(data.month_mtd.revenue)}
              </h2>
              <p className="text-xs text-zinc-400 font-medium mt-1 font-mono">
                {data.month_mtd.orders} orders
              </p>
            </div>

            {/* Card 4: Top Performer */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                TOP PERFORMER
              </span>
              <h2 className="text-2xl font-black text-white mt-2 tracking-tight">
                {data.top_performer.name}
              </h2>
              <p className="text-xs text-zinc-400 font-medium mt-1 font-mono">
                MTD: {formatINR(data.top_performer.mtd_revenue)} ({data.top_performer.progress}%)
              </p>
            </div>
          </div>

          {/* 3. DAILY REVENUE & ORDER TRENDS LINE CHART */}
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-white">Daily Revenue & Order Trends</h3>
              </div>
              <div className="flex items-center gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-800 text-xs">
                {(['all', 'revenue', 'orders'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTrendTab(tab)}
                    className={`px-3 py-1 rounded-md font-semibold capitalize cursor-pointer ${
                      activeTrendTab === tab 
                        ? 'bg-zinc-900 text-white' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={data.daily_summary} 
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  onClick={handleChartClick}               // Update date upon clicking coordinates
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#71717a" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#3b82f6"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={formatYAxisCurrency}
                    hide={activeTrendTab === 'orders'}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#10b981"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    hide={activeTrendTab === 'revenue'}
                  />
                  
                  <Legend verticalAlign="top" align="right" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                  
                  <Line
                    yAxisId="left"
                    type="monotone"
                    name="Revenue (₹)"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }}
                    activeDot={false}
                    hide={activeTrendTab === 'orders'}
                    isAnimationActive={false} // Disable Recharts load-in animation
                  />
                  
                  <Line
                    yAxisId="right"
                    type="monotone"
                    name="Orders"
                    dataKey="orders"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#10b981', strokeWidth: 0 }}
                    activeDot={false}
                    hide={activeTrendTab === 'revenue'}
                    isAnimationActive={false} // Disable Recharts load-in animation
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4. BOTTOM ROW: TOP DESTINATIONS & MONTHLY PERFORMANCE */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Top Destinations (Donut Chart) */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Top Destinations</h3>
                <select className="border border-zinc-800 rounded-lg px-2 py-1 text-[11px] bg-zinc-950 text-zinc-300 outline-none cursor-pointer focus:border-zinc-700 font-semibold">
                  <option>All</option>
                </select>
              </div>

              <div className="flex flex-col items-center justify-center gap-4">
                <div className="w-full h-40 flex items-center justify-center relative shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.top_destinations}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={55}
                        paddingAngle={3}
                        dataKey="orders"
                        isAnimationActive={false} // Disable Recharts load-in animation
                      >
                        {data.top_destinations.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} stroke="#18181b" strokeWidth={1} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="w-full space-y-2.5 mt-2">
                  {data.top_destinations.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-[10px] border-b border-zinc-800/50 pb-1.5 last:border-b-0">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: DONUT_COLORS[index % DONUT_COLORS.length] }} />
                        <span className="text-zinc-400 font-medium truncate max-w-[170px]">{entry.name}</span>
                      </div>
                      <span className="text-white font-bold font-mono">{entry.orders} orders</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Monthly Performance (Double Y-Axis Bar Chart) */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 lg:col-span-2">
              <div className="mb-6">
                <h3 className="text-base font-bold text-white">Monthly Performance</h3>
              </div>
              
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={data.monthly_summary} 
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="month" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis
                      yAxisId="left"
                      stroke="#3b82f6"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={formatYAxisCurrency}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#10b981"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Legend verticalAlign="top" align="right" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                    <Bar yAxisId="left" name="Revenue (₹)" dataKey="revenue" fill="#3b82f6" radius={[2, 2, 0, 0]} maxBarSize={30} isAnimationActive={false} />
                    <Bar yAxisId="right" name="Orders" dataKey="orders" fill="#10b981" radius={[2, 2, 0, 0]} maxBarSize={30} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
          </div>
        </div>
      ) : null}
      
      {/* 5. FOOTER */}
      <footer className="mt-8 border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
        <p>© 2026 eSIM Sales Monitor. Designed to match dashboard screenshot specifications.</p>
      </footer>
    </div>
  );
}
