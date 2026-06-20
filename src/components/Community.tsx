import React, { useState } from 'react';
import { useEco } from '../EcoContext';
import { 
  Users, 
  Trophy, 
  Globe, 
  Trees, 
  Heart, 
  ExternalLink,
  Milestone,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { motion } from 'motion/react';

export const Community: React.FC = () => {
  const { leaderboard, user } = useEco();
  const [showShareModal, setShowShareModal] = useState(false);

  // Global shared metric simulations
  const globalTargetTrees = 15000;
  const globalPlantedTrees = 11450;
  const globalPercent = Math.round((globalPlantedTrees / globalTargetTrees) * 100);

  const handleShareClick = () => {
    setShowShareModal(true);
  };

  const getLeaderboardAvatarClass = (seed: string) => {
    switch (seed) {
      case 'aria': return 'bg-purple-100 text-purple-800';
      case 'liam': return 'bg-sky-100 text-sky-800';
      case 'mei': return 'bg-rose-100 text-rose-800';
      case 'k': return 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-300';
      case 'elena': return 'bg-amber-100 text-amber-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div id="community-root" className="space-y-6 text-left max-w-4xl mx-auto">
      
      {/* Headlines */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">GreenMind Community</h2>
          <p className="text-sm text-slate-500">Compete with global eco advocates, log shared actions, and restore forests collectively.</p>
        </div>
        <button
          onClick={handleShareClick}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-full text-xs sm:text-sm shadow-sm hover:shadow transition cursor-pointer"
        >
          <Share2 className="w-4 h-4" /> Share My Achievements
        </button>
      </div>

      {/* Reforestation Progress Card */}
      <div className="bg-gradient-to-br from-[#103e13] to-[#041a06] text-white p-6 rounded-3xl shadow-sm border border-emerald-950/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-emerald-900/40 pointer-events-none">
          <Trees className="w-44 h-44" />
        </div>
        <div className="max-w-xl space-y-4 relative">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-900 text-emerald-300 text-[10px] font-bold uppercase tracking-widest font-mono">
            <Globe className="w-3.5 h-3.5" /> Collective Reforestation project
          </div>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-black">Shared Global Canopy Initiative</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every point you log contributes directly to our corporate seedling pledges. Together, we are funding active forestation in deforested areas.
            </p>
          </div>

          {/* Progress gauge */}
          <div className="space-y-2 pt-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-300">Trees Planted: {globalPlantedTrees.toLocaleString()} / {globalTargetTrees.toLocaleString()}</span>
              <span className="text-emerald-100 font-mono">{globalPercent}% Achieved</span>
            </div>
            <div className="w-full bg-emerald-950 h-3 border border-emerald-800/40 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${globalPercent}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Excellent effort! You contributed <span className="font-bold underline text-white">35 trees</span> this month.</span>
          </div>
        </div>
      </div>

      {/* Grid: High scores leaderboard vs community tasks list */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Leaderboards: taking 3 columns */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 md:col-span-3">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500 fill-amber-100" /> Climber Leaderboard
          </h3>
          <p className="text-xs text-slate-500">Weekly rankings indicating top advocates by earned points</p>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5">Rank</th>
                  <th className="py-2.5">Advocate</th>
                  <th className="py-2.5">Green Score</th>
                  <th className="py-2.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leaderboard.map((item) => {
                  const isCurUser = item.userId === user?.uid;

                  return (
                    <tr 
                      key={item.userId} 
                      className={`transition ${isCurUser ? 'bg-emerald-50/50 font-semibold text-slate-900 border-l-2 border-emerald-700' : 'text-slate-600 hover:bg-slate-50/50'}`}
                    >
                      <td className="py-3 px-1 font-bold font-mono">
                        {item.rank === 1 && '🥇'}
                        {item.rank === 2 && '🥈'}
                        {item.rank === 3 && '🥉'}
                        {item.rank > 3 && `#${item.rank}`}
                      </td>
                      <td className="py-3 flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold capitalize ${getLeaderboardAvatarClass(item.avatarSeed)}`}>
                          {item.displayName.substring(0, 2)}
                        </div>
                        <span className={isCurUser ? 'text-emerald-950 font-black' : ''}>
                          {item.displayName} {isCurUser && '(You)'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-bold text-slate-700 font-mono">{item.greenScore}%</span>
                      </td>
                      <td className="py-3 text-right font-bold text-slate-800 font-mono">
                        {item.ecoPoints.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Community events / news: taking 2 columns */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 md:col-span-2">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" /> Shared Milestones
          </h3>
          <p className="text-xs text-slate-500">Live events and shared targets managed by the ESG circles</p>

          <div className="space-y-3 pt-2">
            
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-1">
              <span className="text-[9px] font-bold text-emerald-800 uppercase bg-emerald-100/60 px-2 py-0.5 rounded">Active Campaign</span>
              <h4 className="text-xs font-bold text-slate-800 mt-1">Green Neighborhood Cleanup</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Log sorted trash recycling activities 3 consecutive times to secure your local badge rewards and grant bonus reforestation offsets.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-200/60 px-2 py-0.5 rounded">Completed Goal</span>
              <h4 className="text-xs font-bold text-slate-800 mt-1">Solar Grid Transition Event</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Collective grid optimization week offset an estimated 35,000 kg of equivalents regional grid load successfully last Saturday.
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* Simulation Achievement Share dialog popup */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-6 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-3xl shadow-xl w-full max-w-md space-y-4 border border-slate-100"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-xl">
                ★
              </div>
              <h3 className="text-lg font-bold text-slate-900">Share Carbon Savings!</h3>
              <p className="text-xs text-slate-500">Publish your custom accomplishments score with coworkers and communities.</p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-2 font-mono text-[11px] text-slate-600">
              <p>🌱 GREENMIND CO₂ PERFORMANCE REPORT</p>
              <p>👤 Name: {user?.displayName || 'Kowshikh V'}</p>
              <p>👑 Status Rank: {user?.rankName || 'Carbon Reducer'}</p>
              <p>🏆 Cumulative Points: {user?.ecoPoints || 340} pts</p>
              <p>♻️ Ecological Index: {user?.greenScore || 78}% efficient</p>
              <p>-------------------------</p>
              <p className="text-emerald-700">★ Direct offset contribution: 12.4 kg CO₂ prevented!</p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowShareModal(false)}
                className="flex-1 py-3 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold cursor-pointer text-xs uppercase"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert('Accomplishments copied to clipboard!');
                  setShowShareModal(false);
                }}
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold cursor-pointer text-xs uppercase"
              >
                Copy Clipboard Link
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};
