import React, { useState } from 'react';
import { useEco } from '../EcoContext';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  Calendar, 
  TrendingDown, 
  Activity, 
  Share2, 
  ChevronRight,
  Sparkles,
  Info,
  CalendarDays,
  Target
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  BarChart, 
  Bar
} from 'recharts';

export const Analytics: React.FC = () => {
  const { activities, darkMode } = useEco();
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  // Compute category breakdown values
  const categoryTotals: Record<string, number> = {
    transportation: 0,
    electricity: 0,
    water: 0,
    food: 0,
    waste: 0,
  };

  activities.forEach(act => {
    const cat = act.category as string;
    if (typeof categoryTotals[cat] === 'number') {
      categoryTotals[cat] += act.co2InKg;
    }
  });

  const rawValues = Object.keys(categoryTotals).map(k => categoryTotals[k]);
  const grandTotal: number = rawValues.reduce((a: number, b: number) => a + b, 0) || 120;

  const categoryPercentages = {
    transportation: Number(((categoryTotals.transportation / grandTotal) * 100).toFixed(1)),
    electricity: Number(((categoryTotals.electricity / grandTotal) * 100).toFixed(1)),
    water: Number(((categoryTotals.water / grandTotal) * 100).toFixed(1)),
    food: Number(((categoryTotals.food / grandTotal) * 100).toFixed(1)),
    waste: Number(((categoryTotals.waste / grandTotal) * 100).toFixed(1))
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'transportation': return '#f97316'; // orange-500
      case 'electricity': return '#eab308'; // yellow-500
      case 'water': return '#3b82f6'; // blue-500
      case 'food': return '#059669'; // emerald-6
      case 'waste': return '#a855f7'; // purple-500
      default: return '#94a3b8';
    }
  };

  const colorsMap = [
    { name: 'transportation', value: categoryTotals.transportation, color: '#f97316' },
    { name: 'electricity', value: categoryTotals.electricity, color: '#eab308' },
    { name: 'water', value: categoryTotals.water, color: '#3b82f6' },
    { name: 'food', value: categoryTotals.food, color: '#059669' },
    { name: 'waste', value: categoryTotals.waste, color: '#a855f7' }
  ].filter(item => item.value > 0);

  // Fallback pie data if empty
  const pieData = colorsMap.length > 0 ? colorsMap : [
    { name: 'transportation', value: 30, color: '#f97316' },
    { name: 'electricity', value: 40, color: '#eab308' },
    { name: 'water', value: 10, color: '#3b82f6' },
    { name: 'food', value: 15, color: '#059669' },
    { name: 'waste', value: 5, color: '#a855f7' }
  ];

  // Group activities chronologically by day
  const dateMap: Record<string, number> = {};
  [...activities].reverse().forEach(act => {
    const dStr = new Date(act.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    dateMap[dStr] = (dateMap[dStr] || 0) + act.co2InKg;
  });

  const timelineData = Object.keys(dateMap).map(dateStr => ({
    date: dateStr,
    CO2: Number(dateMap[dateStr].toFixed(1))
  }));

  const fallbackTimeline = [
    { date: 'Jun 2', CO2: 12.5 },
    { date: 'Jun 3', CO2: 8.2 },
    { date: 'Jun 4', CO2: 15.0 },
    { date: 'Jun 5', CO2: 4.3 },
    { date: 'Jun 6', CO2: 22.1 },
    { date: 'Jun 7', CO2: 11.0 },
    { date: 'Jun 8', CO2: 14.8 }
  ];

  const chartTimelineData = timelineData.length > 0 ? timelineData : fallbackTimeline;

  return (
    <div id="analytics-root" className="space-y-6 text-left max-w-4xl mx-auto font-sans">
      
      {/* Headlines */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Emissions Diagnostics & Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Examine carbon equivalent metrics segmented by active sectors and resources.</p>
        </div>

        {/* Timeframe selector */}
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-full w-fit">
          {['daily', 'weekly', 'monthly'].map((timeStr) => (
            <button
              key={timeStr}
              onClick={() => setTimeframe(timeStr as any)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase cursor-pointer tracking-wider transition ${
                timeframe === timeStr 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {timeStr}
            </button>
          ))}
        </div>
      </div>

      {/* Main Charts displays */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main interactive Area Chart: takes 2 columns */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-700 dark:text-emerald-500" /> Emissions Over Time
            </h3>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono">Live Time series</span>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  stroke={darkMode ? "#475569" : "#94a3b8"} 
                  fontSize={10}
                  tickLine={false}
                />
                <YAxis
                  stroke={darkMode ? "#475569" : "#94a3b8"} 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff', 
                    borderRadius: '12px',
                    border: darkMode ? '1px solid #1e293b' : '1px solid #f1f5f9',
                    fontSize: '11px',
                    color: darkMode ? '#f1f5f9' : '#0f172a'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="CO2" 
                  stroke="#059669" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorCo2)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
            <span>Graph displays CO₂ equivalent load logged per calendar cycle</span>
            <span className="font-semibold font-mono text-emerald-700 dark:text-emerald-500 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 animate-pulse" /> Live Tracker Feed
            </span>
          </div>
        </div>

        {/* Dynamic Pie Chart display (Sector proportions): takes 1 column */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PieIcon className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-500" /> Sector Allocation
            </h3>
          </div>

          <div className="h-[180px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '8px', 
                    fontSize: '10px',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    color: darkMode ? '#fff' : '#000',
                    border: 'none'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col justify-center items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Footprint</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 font-mono">{grandTotal.toFixed(0)} kg</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="capitalize truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Subsection detailed parameters breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* List representation with dynamic bars details (taking 2 columns) */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Recourse Intensities</h3>
              <p className="text-[11px] text-slate-400">Relative impact breakdown of daily routines</p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold rounded-lg font-mono">Normalized</span>
          </div>

          <div className="space-y-4 pt-2">
            {Object.entries(categoryPercentages).map(([catName, percent], idx) => {
              const absVal = (categoryTotals[catName] || 0) as number;
              const barColor = getCategoryColor(catName);

              return (
                <div key={catName} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 capitalize flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: barColor }} />
                      {catName}
                    </span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">{percent}% ({absVal.toFixed(1)} kg)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highlights Display and streak metrics sidebar (taking 1 column) */}
        <div className="flex flex-col justify-between gap-6">
          
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3 flex-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-500" /> Milestone Goals
            </h3>
            
            <div className="space-y-3 pt-1">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-left">
                <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Baseline Comparison</span>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">{(grandTotal).toFixed(0)} <span className="text-xs font-normal">kg vs 150 kg limit</span></span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-left">
                <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Current Trend rating</span>
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-400">Excellent Conservation (Decreasing)</span>
              </div>
            </div>
          </div>

          <div className="p-5 bg-[#e6f1e7] dark:bg-emerald-950/20 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 text-left space-y-1.5 shrink-0">
            <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-500" /> Historical Offset
            </h4>
            <p className="text-xs text-emerald-900 dark:text-emerald-400 leading-relaxed">
              Your overall footprint is <span className="font-semibold">13% healthier</span> than standard regional baselines this timeframe, primarily driven by vegetarian meal choices.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
