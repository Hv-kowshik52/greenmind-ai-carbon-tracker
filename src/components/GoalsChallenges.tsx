import React, { useState } from 'react';
import { useEco } from '../EcoContext';
import { Challenge } from '../types';
import { 
  Trophy, 
  Calendar, 
  CheckCircle, 
  Zap, 
  Award,
  PlusCircle,
  TrendingUp,
  CircleDot
} from 'lucide-react';
import { motion } from 'motion/react';

export const GoalsChallenges: React.FC = () => {
  const { challenges, completeChallenge } = useEco();
  const [filterType, setFilterType] = useState<'all' | 'weekly' | 'monthly'>('all');

  const filteredChallenges = challenges.filter(c => {
    if (filterType === 'all') return true;
    return c.type === filterType;
  });

  const getProgressPercent = (c: Challenge) => {
    if (c.completed) return 100;
    return Math.round((c.currentValue / c.targetValue) * 100);
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'transportation': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'electricity': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case 'water': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'food': return 'bg-emerald-50 text-emerald-800 border-emerald-100';
      case 'waste': return 'bg-purple-50 text-purple-700 border-purple-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div id="goals-root" className="space-y-6 text-left max-w-4xl mx-auto">
      
      {/* Headlines */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Eco Challenges & Goals</h2>
          <p className="text-sm text-slate-500">Achieve periodic carbon reduction goals to amass points & climb the rankings.</p>
        </div>
        
        {/* Toggle selectors */}
        <div className="flex gap-1.5 p-1 bg-slate-100 rounded-full w-fit">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All Goals
          </button>
          <button
            onClick={() => setFilterType('weekly')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'weekly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setFilterType('monthly')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Grid displays */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredChallenges.map((c) => {
          const percent = getProgressPercent(c);

          return (
            <div 
              key={c.id} 
              className={`p-5 rounded-3xl border transition duration-150 flex flex-col justify-between ${
                c.completed 
                  ? 'border-emerald-200 bg-emerald-50/15' 
                  : 'border-slate-100 bg-white hover:shadow-sm'
              }`}
            >
              <div className="space-y-3">
                
                {/* Meta details */}
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${getCategoryBadgeColor(c.category)}`}>
                    {c.category === 'general' ? 'general' : `${c.category} sector`}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 capitalize flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> {c.type} task
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    {c.completed ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <CircleDot className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {c.description}
                  </p>
                </div>

              </div>

              {/* Progress metrics and buttons */}
              <div className="pt-4 mt-4 border-t border-slate-100/60 space-y-3">
                
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Progress:</span>
                    <span className="font-bold text-slate-700">
                      {c.currentValue} / {c.targetValue} {c.unit} ({percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${c.completed ? 'bg-emerald-600' : 'bg-emerald-700'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <div className="text-xs flex items-center gap-1">
                    <span className="text-slate-400">Awards:</span>
                    <span className="font-bold text-amber-600 flex items-center gap-0.5 font-mono">
                      <Trophy className="w-3.5 h-3.5" /> +{c.pointsValue} Points
                    </span>
                  </div>

                  {!c.completed ? (
                    <button
                      onClick={() => completeChallenge(c.id)}
                      className="px-3.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer"
                    >
                      Instant Complete
                    </button>
                  ) : (
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded inline-block">
                      ★ Active Reward Redeemed
                    </span>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {challenges.length === 0 && (
        <div className="py-12 text-center text-slate-400 text-xs">
          No challenges parsed in active session.
        </div>
      )}

    </div>
  );
};
