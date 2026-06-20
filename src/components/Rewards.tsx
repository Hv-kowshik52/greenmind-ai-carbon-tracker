import React from 'react';
import { useEco } from '../EcoContext';
import { AchievementBadge } from '../types';
import { 
  Award, 
  Leaf, 
  Sparkles, 
  Zap, 
  ShieldAlert, 
  Apple, 
  Heart,
  ChevronRight,
  Milestone,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

export const Rewards: React.FC = () => {
  const { badges, user } = useEco();

  const getRankLevel = (pts: number) => {
    if (pts >= 1000) return 'Sage Decarbonizer';
    if (pts >= 600) return 'Green Champion';
    if (pts >= 300) return 'Carbon Reducer';
    return 'Eco-Novice';
  };

  const currentLevelLabel = getRankLevel(user?.ecoPoints || 0);

  const getIcon = (iconName: string, status: boolean) => {
    const cls = `w-6 h-6 ${status ? 'text-emerald-700' : 'text-slate-400'}`;
    switch (iconName) {
      case 'Leaf': return <Leaf className={cls} />;
      case 'Award': return <Award className={cls} />;
      case 'Apple': return <Apple className={cls} />;
      case 'ShieldAlert': return <ShieldAlert className={cls} />;
      case 'Zap': return <Zap className={cls} />;
      default: return <Sparkles className={cls} />;
    }
  };

  const ranks = [
    { name: 'Eco-Novice', requirement: '0 Points', desc: 'Initialize your profile tracker and start documenting your footprint vectors.' },
    { name: 'Carbon Reducer', requirement: '300 Points', desc: 'Actively prevent daily transit combustion emissions.' },
    { name: 'Green Champion', requirement: '600 Points', desc: 'Reach exceptional energy efficiency metrics and join community challenges.' },
    { name: 'Sage Decarbonizer', requirement: '1,000 Points', desc: 'Achieve carbon neutrality statuses.' }
  ];

  return (
    <div id="rewards-root" className="space-y-6 text-left max-w-4xl mx-auto">
      
      {/* Headlines */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Eco Rewards & Milestones</h2>
        <p className="text-sm text-slate-500">Examine achievement badges unlocked through daily conservation efforts.</p>
      </div>

      {/* Ranks and rating progress bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-905 flex items-center gap-2">
          <Milestone className="w-5 h-5 text-emerald-700" /> Sustainability Rank Level
        </h3>
        
        <div className="p-4 bg-emerald-50 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active Status Rank</span>
            <span className="text-lg font-bold text-emerald-950">{user?.rankName || currentLevelLabel}</span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Accumulated Balance</span>
            <span className="text-lg font-extrabold text-emerald-800 font-mono">{user?.ecoPoints || 0} pts</span>
          </div>
        </div>

        {/* Level comparison lists */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs pt-2">
          {ranks.map((r, idx) => {
            const isActive = currentLevelLabel === r.name;
            return (
              <div 
                key={idx} 
                className={`p-4 rounded-2xl border transition ${
                  isActive 
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-sm text-slate-900' 
                    : 'border-slate-100 bg-white text-slate-500'
                }`}
              >
                <div className="font-bold flex items-center justify-between text-[11px] mb-1">
                  <span>{r.name}</span>
                  {isActive && <span className="text-emerald-700">★ Active</span>}
                </div>
                <div className="font-semibold text-[10px] font-mono text-emerald-800 mb-2 uppercase">{r.requirement}</div>
                <p className="text-[10px] leading-relaxed text-slate-500">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badge awards grids */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" /> Unlock Achievement Badges
        </h3>
        <p className="text-xs text-slate-500">Record persistent parameters to earn commemorative vector designs</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
          {badges.map((b) => (
            <div 
              key={b.id}
              className={`p-5 rounded-2xl border flex items-start gap-4 transition duration-150 ${
                b.unlocked 
                  ? 'border-emerald-100 bg-white shadow-sm' 
                  : 'border-slate-100 bg-slate-50/70 select-none opacity-85'
              }`}
            >
              <div className={`p-3.5 rounded-2xl shrink-0 ${b.unlocked ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-200 text-slate-400'}`}>
                {getIcon(b.iconName, b.unlocked)}
              </div>
              <div className="space-y-1.5 text-left">
                <div className="flex items-center gap-2">
                  <h4 className={`text-xs font-bold ${b.unlocked ? 'text-slate-800' : 'text-slate-400'}`}>{b.name}</h4>
                  {b.unlocked && <span className="text-[9px] font-bold text-emerald-800 font-mono bg-emerald-100 px-1 py-0.5 rounded">Unlocked</span>}
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">{b.description}</p>
                {b.unlocked && b.unlockedAt && (
                  <span className="block text-[9px] font-medium text-slate-400 font-mono">
                    Unlocked on: {new Date(b.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
