import React, { useState } from 'react';
import { useEco } from '../EcoContext';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  ShieldCheck, 
  RotateCcw, 
  Sparkles,
  Leaf
} from 'lucide-react';
import { motion } from 'motion/react';

export const Settings: React.FC = () => {
  const { user, setUser, resetAllData } = useEco();

  const [editName, setEditName] = useState(user?.displayName || 'Kowshikh V');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyAi, setNotifyAi] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user && editName.trim()) {
      setUser({
        ...user,
        displayName: editName.trim()
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleReset = () => {
    if (confirm('Are you absolutely sure you want to reset all active logs and badges? This will re-seed default baseline values.')) {
      resetAllData();
      alert('Data reset successfully completed!');
    }
  };

  return (
    <div id="settings-root" className="space-y-6 text-left max-w-2xl mx-auto">
      
      {/* Headlines */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Application Settings</h2>
        <p className="text-sm text-slate-500">Configure profile parameters, system triggers, and simulation variables.</p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-2xl text-xs sm:text-sm font-semibold">
          ★ Profile parameters saved successfully!
        </div>
      )}

      {/* User parameters form */}
      <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <User className="w-4 h-4 text-emerald-700" /> Public Profile Parameters
        </h3>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest">Display Full Name</label>
          <input
            type="text"
            required
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:outline text-xs sm:text-sm"
            placeholder="Kowshikh V"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest">Email Address (Read-only)</label>
          <input
            type="email"
            disabled
            value={user?.email || 'kowshikhv52@gmail.com'}
            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 text-xs sm:text-sm cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition cursor-pointer text-xs"
        >
          Save Changes
        </button>
      </form>

      {/* Toggles settings */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-700" /> System Notification Alerts
        </h3>

        <div className="space-y-3 pt-1">
          <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-600">
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="font-bold text-slate-800 block">Weekly Digest Email Digests</span>
              <span className="text-slate-400">Receive summaries of monthly co2 footprint reductions weekly on Mondays.</span>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-600">
            <input
              type="checkbox"
              checked={notifyAi}
              onChange={(e) => setNotifyAi(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="font-bold text-slate-800 block">Real-time Gemini Insight Alerts</span>
              <span className="text-slate-400">Allow background diagnostics triggers whenever massive transport or diet spikes occur.</span>
            </div>
          </label>
        </div>
      </div>

      {/* System Theme Info box */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Leaf className="w-4 h-4 text-emerald-700" /> Ecological Design Preference
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Theme configured as: <span className="font-bold text-emerald-800">Unified Ecological Mint-White</span>. Rounded geometry variables are adapted to conform with Material Design 3 regulations.
        </p>
      </div>

      {/* Developer Reset actions card */}
      <div className="bg-rose-50/50 p-6 rounded-3xl border border-rose-100 shadow-sm space-y-4 text-left">
        <div className="flex items-center gap-2 text-rose-850">
          <RotateCcw className="w-5 h-5 text-rose-700" />
          <h3 className="text-sm font-bold text-rose-900">Developer Reset controls</h3>
        </div>
        <p className="text-xs text-rose-700 leading-relaxed">
          Wipe current local storage databases to return to initial baseline templates for review.
        </p>
        <button
          onClick={handleReset}
          className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl transition cursor-pointer text-xs"
        >
          Factory Reset Databases
        </button>
      </div>

    </div>
  );
};
