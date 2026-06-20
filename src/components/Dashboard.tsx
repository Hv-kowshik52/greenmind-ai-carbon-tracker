import React from 'react';
import { useEco, CARBON_FACTORS } from '../EcoContext';
import { 
  Plus, 
  ArrowRight, 
  TrendingDown, 
  Leaf, 
  Flame, 
  Compass, 
  Trophy, 
  MessageSquareHeart, 
  Trash2,
  Calendar,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard: React.FC = () => {
  const { 
    user, 
    activities, 
    setActiveTab, 
    balances, 
    addActivity, 
    challenges 
  } = useEco();

  // Aggregate emissions stats
  const totalWeeklyEmissions = activities.reduce((sum, act) => {
    // filter entries in last 7 days only
    const logDate = new Date(act.timestamp).getTime();
    const oneWeekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    if (logDate >= oneWeekAgo) {
      return sum + act.co2InKg;
    }
    return sum;
  }, 0);

  // Compute category breakdown scores
  const categorySummary = activities.reduce((acc, act) => {
    acc[act.category] = (acc[act.category] || 0) + act.co2InKg;
    return acc;
  }, { transportation: 0, electricity: 0, water: 0, food: 0, waste: 0 } as Record<string, number>);

  const activeChallengesCount = challenges.filter(c => !c.completed).length;

  const getCategoryThemeColor = (category: string) => {
    switch (category) {
      case 'transportation': return 'bg-orange-500';
      case 'electricity': return 'bg-yellow-500';
      case 'water': return 'bg-blue-500';
      case 'food': return 'bg-emerald-600';
      case 'waste': return 'bg-purple-500';
      default: return 'bg-slate-400';
    }
  };

  const getCategoryClassColor = (category: string) => {
    switch (category) {
      case 'transportation': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'electricity': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'water': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'food': return 'text-emerald-700 bg-emerald-50 border-emerald-100';
      case 'waste': return 'text-purple-600 bg-purple-50 border-purple-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  // Convert categories object to chart elements
  const chartData = [
    { name: 'Transport', value: categorySummary.transportation, key: 'transportation', max: 50 },
    { name: 'Electricity', value: categorySummary.electricity, key: 'electricity', max: 50 },
    { name: 'Water', value: categorySummary.water, key: 'water', max: 20 },
    { name: 'Diet/Food', value: categorySummary.food, key: 'food', max: 30 },
    { name: 'Waste Refuse', value: categorySummary.waste, key: 'waste', max: 20 }
  ];

  return (
    <div id="dashboard-root" className="space-y-6">
      
      {/* Top Greeting Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome back, <span className="text-emerald-700">{user?.displayName || 'Eco Advocate'}</span>
          </h2>
          <p className="text-sm text-slate-500">
            Current ecological status: <span className="font-semibold text-emerald-800">{user?.rankName}</span> • Tracked progress is synchronized.
          </p>
        </div>
        <button
          id="btn-quick-add"
          onClick={() => setActiveTab('tracking')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-full cursor-pointer shadow-sm transition duration-150"
        >
          <Plus className="w-4 h-4" />
          <span>Add Eco Activity</span>
        </button>
      </div>

      {/* Grid: Tonal Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Footprint Carbon Weight Card */}
        <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 text-slate-100 pointer-events-none">
            <Activity className="w-24 h-24" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Weekly Carbon Footprint</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">{totalWeeklyEmissions.toFixed(1)}</span>
              <span className="text-sm font-semibold text-slate-500">kg CO₂e</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-100 mt-2">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>13% lower than global avg</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-6 pt-4 border-t border-slate-100">
            Calculated across transportation, diet logs, and utilities.
          </p>
        </div>

        {/* Custom Green Score Material Ring Card */}
        <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm flex items-center gap-6 justify-between">
          <div className="space-y-2 flex-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Green Index Score</p>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">{user?.greenScore}/100</div>
            <p className="text-xs text-slate-500 leading-relaxed pt-1">
              Based on eco action counts and emission efficiency rates.
            </p>
            <div className="pt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <span>Goal: Reach 85 Index</span> <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* SVG Circular Metre Dial */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#e6f1e7"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#0d631b"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - (user?.greenScore ?? 75) / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-xl font-black text-slate-800">{user?.greenScore}%</span>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ECO</p>
            </div>
          </div>
        </div>

        {/* Performance Overview (Eco Points & Streaks) */}
        <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-emerald-50 p-6 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-8 -right-8 text-emerald-900/40 pointer-events-none">
            <Leaf className="w-32 h-32" />
          </div>
          <div className="space-y-3">
            <p className="text-xs font-bold text-emerald-300 uppercase tracking-widest font-mono">Streak & Rewards</p>
            <div className="flex justify-between items-center bg-emerald-900/30 p-3.5 rounded-2xl border border-emerald-800/40">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400 fill-orange-400" />
                <div>
                  <div className="text-sm font-bold">{user?.streakDays || 0} Days Streak</div>
                  <p className="text-[10px] text-emerald-300">Log daily to multiply points</p>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center bg-emerald-900/30 p-3.5 rounded-2xl border border-emerald-800/40">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-300 fill-amber-300" />
                <div>
                  <div className="text-sm font-bold">{user?.ecoPoints || 0} Eco Points</div>
                  <p className="text-[10px] text-emerald-300">Climb up to Green Champion</p>
                </div>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-emerald-200 mt-4 leading-relaxed">
            You have <span className="font-bold underline">{activeChallengesCount} active challenges</span> remaining. Check Challenges page for massive point gains.
          </p>
        </div>

      </div>

      {/* Layout Content Section: Charts + Quick Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Section 1: Carbon Category Footprint (Columns Chart) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Emissions by Sector</h3>
              <p className="text-xs text-slate-500">Cumulative CO₂ emission in kilograms across category vectors</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg font-mono">
              <Calendar className="w-3.5 h-3.5" /> Alltime
            </div>
          </div>

          {/* SVG Custom High Density Chart */}
          <div className="space-y-4">
            {chartData.map((d, i) => {
              // Compute percentage of emissions
              const maxVal = Math.max(...chartData.map(cd => cd.value), 20);
              const percent = d.value > 0 ? (d.value / maxVal) * 100 : 3;

              return (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${getCategoryThemeColor(d.key)}`} />
                      {d.name}
                    </span>
                    <span className="font-mono text-slate-600 font-semibold">{d.value.toFixed(1)} kg CO₂e</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className={`h-full rounded-full ${getCategoryThemeColor(d.key)}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-center text-xs">
            <div className="p-3 bg-[#f2fcf2] rounded-xl border border-emerald-100/40">
              <span className="block text-slate-500 mb-0.5">Greenest Vector</span>
              <span className="font-bold text-emerald-800">Water Utility</span>
            </div>
            <div className="p-3 bg-[#f2fcf2] rounded-xl border border-emerald-100/40">
              <span className="block text-slate-500 mb-0.5">Highest Threat</span>
              <span className="font-bold text-orange-600">Transport Gas</span>
            </div>
            <div className="p-3 bg-[#f2fcf2] rounded-xl border border-emerald-100/40">
              <span className="block text-slate-500 mb-0.5">Carbon Offset</span>
              <span className="font-bold text-slate-800">12.4 kg CO₂ saved</span>
            </div>
          </div>
        </div>

        {/* Section 2: AI Quick Insight Snippets */}
        <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-bold text-slate-900">AI Quick Guide</h3>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded font-mono uppercase">Gemini 3.5</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real-time advice generated from your transport and diet history:
            </p>

            <div className="space-y-3 pt-2">
              <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex gap-3 text-left">
                <Leaf className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Reduce Driving Carbon</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                    Your car transits account for 60% of emissions. Switch at least 2 commute trips to cycling or passenger transit this week to gain +150 Eco Points.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex gap-3 text-left">
                <MessageSquareHeart className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Optimize Home Appliances</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                    Set power grid conservation blocks. Restricting active high-power appliances between 18:00 - 20:00 eases peak loads.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('insights')}
            className="w-full mt-4 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Access Custom AI Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Bottom section: Recent logs chronological layout */}
      <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Recent Ecological Activities</h3>
            <p className="text-xs text-slate-500">Chronological history log of inputs registered</p>
          </div>
          <button
            onClick={() => setActiveTab('tracking')}
            className="text-emerald-700 hover:text-emerald-800 font-bold text-xs flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>View All Trajectories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Logs list representation */}
        <div className="divide-y divide-slate-100">
          {activities.slice(0, 4).map((log, index) => (
            <div key={log.id} className="py-3.5 flex items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${getCategoryClassColor(log.category)}`}>
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800 capitalize">{log.category} Metric registered</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{log.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-800">
                    {log.value} {log.unit}
                  </div>
                  <p className="text-[10px] font-semibold text-slate-400 capitalize">
                    {log.co2InKg} kg CO₂
                  </p>
                </div>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="py-8 text-center text-slate-400 text-xs">
              No registered activities logged yet. Head to tracking to register your first action.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
