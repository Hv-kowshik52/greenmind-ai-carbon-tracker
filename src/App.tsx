import React from 'react';
import { EcoProvider, useEco } from './EcoContext';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { ActivityTracking } from './components/ActivityTracking';
import { AIInsights } from './components/AIInsights';
import { GoalsChallenges } from './components/GoalsChallenges';
import { Community } from './components/Community';
import { Analytics } from './components/Analytics';
import { Rewards } from './components/Rewards';
import { Settings } from './components/Settings';
import { 
  Leaf, 
  LayoutDashboard, 
  Compass, 
  Sparkles, 
  Trophy, 
  Users, 
  BarChart3, 
  Award, 
  Settings as SettingsIcon,
  LogOut,
  Flame,
  Bell,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AIChatBot } from './components/AIChatBot';

const SidebarLink: React.FC<{
  tab: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl cursor-pointer text-xs font-bold transition-all ${
        active 
          ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/10' 
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
      }`}
    >
      <span className={active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}>{icon}</span>
      <span>{label}</span>
    </button>
  );
};

const MobileLink: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center justify-center p-2.5 transition cursor-pointer text-[10px] uppercase tracking-wider font-bold ${
        active ? 'text-emerald-800 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
      }`}
    >
      <div className={`p-1 rounded-full mb-1 ${active ? 'bg-emerald-100 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300' : ''}`}>
        {icon}
      </div>
      <span className="scale-90">{label}</span>
    </button>
  );
};

function Shell() {
  const { user, activeTab, setActiveTab, signOutMock, darkMode, toggleDarkMode } = useEco();

  // If user is not logged in / has no active profile, show onboarding directly
  if (!user || activeTab === 'onboarding') {
    return <Onboarding />;
  }

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'tracking': return <ActivityTracking />;
      case 'insights': return <AIInsights />;
      case 'goals': return <GoalsChallenges />;
      case 'community': return <Community />;
      case 'analytics': return <Analytics />;
      case 'rewards': return <Rewards />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div id="application-container" className="min-h-screen bg-[#F5FFF5] dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans flex flex-col md:flex-row overflow-x-hidden transition-colors duration-200">
      
      {/* 1. Desktop Left Navigation Sidebar Drawer (>= md) */}
      <aside className="hidden md:flex md:w-64 bg-white dark:bg-slate-900 border-r border-[#E0E8E0] dark:border-slate-805/70 flex-col justify-between p-5 shrink-0 h-screen sticky top-0 transition-colors duration-200">
        <div className="space-y-6">
          
          {/* Top Brand Block */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center text-white">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-slate-900 dark:text-white leading-none">GreenMind <span className="text-emerald-700">AI</span></h1>
              <span className="text-[9px] font-bold text-emerald-800 dark:text-emerald-400 tracking-widest font-mono uppercase">Carbon Tracker</span>
            </div>
          </div>

          {/* User Micro Profile Widget */}
          <div className="p-3 bg-slate-50/70 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center text-xs font-bold font-mono uppercase">
              {user.displayName.substring(0, 2)}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{user.displayName}</div>
              <p className="text-[10px] text-emerald-800 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                <Flame className="w-3 h-3 text-orange-500 fill-orange-500" /> {user.streakDays || 5}d login streak
              </p>
            </div>
          </div>

          {/* Links lists navigation */}
          <nav className="space-y-1">
            <SidebarLink 
              tab="dashboard" 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              icon={<LayoutDashboard className="w-4 h-4" />} 
              label="Dashboard" 
            />
            <SidebarLink 
              tab="tracking" 
              active={activeTab === 'tracking'} 
              onClick={() => setActiveTab('tracking')} 
              icon={<Compass className="w-4 h-4" />} 
              label="Track Activities" 
            />
            <SidebarLink 
              tab="insights" 
              active={activeTab === 'insights'} 
              onClick={() => setActiveTab('insights')} 
              icon={<Sparkles className="w-4 h-4" />} 
              label="AI recommendations" 
            />
            <SidebarLink 
              tab="goals" 
              active={activeTab === 'goals'} 
              onClick={() => setActiveTab('goals')} 
              icon={<Trophy className="w-4 h-4" />} 
              label="Challenges & Goals" 
            />
            <SidebarLink 
              tab="community" 
              active={activeTab === 'community'} 
              onClick={() => setActiveTab('community')} 
              icon={<Users className="w-4 h-4" />} 
              label="Community" 
            />
            <SidebarLink 
              tab="analytics" 
              active={activeTab === 'analytics'} 
              onClick={() => setActiveTab('analytics')} 
              icon={<BarChart3 className="w-4 h-4" />} 
              label="Analytics" 
            />
            <SidebarLink 
              tab="rewards" 
              active={activeTab === 'rewards'} 
              onClick={() => setActiveTab('rewards')} 
              icon={<Award className="w-4 h-4" />} 
              label="Badges & Rewards" 
            />
            <SidebarLink 
              tab="settings" 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')} 
              icon={<SettingsIcon className="w-4 h-4" />} 
              label="Settings & Toggles" 
            />
          </nav>
        </div>

        {/* Sidebar Footer Logout action */}
        <button
          onClick={signOutMock}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl cursor-pointer text-xs font-bold transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Profile Exit</span>
        </button>
      </aside>

      {/* 2. Mobile Bottom Navigation Drawer bar Container (< md is visible) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-[#E0E8E0] dark:border-slate-800 z-45 flex justify-around items-center px-2 py-1 select-none transition-colors duration-200">
        <MobileLink 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={<LayoutDashboard className="w-4 h-4" />} 
          label="Home" 
        />
        <MobileLink 
          active={activeTab === 'tracking'} 
          onClick={() => setActiveTab('tracking')} 
          icon={<Compass className="w-4 h-4" />} 
          label="Track" 
        />
        <MobileLink 
          active={activeTab === 'insights'} 
          onClick={() => setActiveTab('insights')} 
          icon={<Sparkles className="w-4 h-4" />} 
          label="AI" 
        />
        <MobileLink 
          active={activeTab === 'goals'} 
          onClick={() => setActiveTab('goals')} 
          icon={<Trophy className="w-4 h-4" />} 
          label="Goals" 
        />
        <MobileLink 
          active={activeTab === 'community' || activeTab === 'analytics' || activeTab === 'rewards' || activeTab === 'settings'} 
          onClick={() => setActiveTab('community')} 
          icon={<Users className="w-4 h-4" />} 
          label="Social" 
        />
      </nav>

      {/* 3. Main content body panel */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        
        {/* Top Floating Header status row */}
        <header className="bg-white dark:bg-slate-900 border-b border-[#E0E8E0] dark:border-slate-800/80 py-3.5 px-6 sticky top-0 z-30 flex justify-between items-center select-none shrink-0 transition-colors duration-200">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-7 h-7 rounded-full bg-emerald-700 flex items-center justify-center text-white">
              <Leaf className="w-4.5 h-4.5" />
            </div>
            <span className="text-sm font-black text-slate-900 dark:text-white leading-none">GreenMind</span>
          </div>
          <div className="hidden md:block">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-widest">ECO CAMPAIGN STATUS: Active</span>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Auxiliary quick links on mobile */}
            <div className="md:hidden flex items-center gap-1.5">
              <button 
                onClick={() => setActiveTab('analytics')}
                className={`p-1.5 rounded-lg text-xs font-bold ${activeTab === 'analytics' ? 'bg-emerald-50 text-emerald-800' : 'text-slate-550'}`}
              >
                Analytics
              </button>
              <button 
                onClick={() => setActiveTab('rewards')}
                className={`p-1.5 rounded-lg text-xs font-bold ${activeTab === 'rewards' ? 'bg-emerald-50 text-emerald-800' : 'text-slate-550'}`}
              >
                Badges
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`p-1.5 rounded-lg text-xs font-bold ${activeTab === 'settings' ? 'bg-emerald-50 text-emerald-800' : 'text-slate-555'}`}
              >
                Setup
              </button>
            </div>

            {/* Dark Mode Switcher Toggle */}
            <button
              onClick={toggleDarkMode}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500 fill-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 hidden md:block" />

            <div className="flex items-center gap-2">
              <div className="bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-bold px-3 py-1.5 rounded-full text-xs flex items-center gap-1 border border-amber-200/30">
                <Trophy className="w-3.5 h-3.5 text-amber-700 dark:text-amber-500 fill-amber-300 dark:fill-amber-950" />
                <span className="font-mono">{user.ecoPoints} pt</span>
              </div>
            </div>

          </div>
        </header>

        {/* Dynamic page area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.15 }}
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating Chat Bot Widget with Gemini Advices */}
        <AIChatBot />

      </div>

    </div>
  );
}

export default function App() {
  return (
    <EcoProvider>
      <Shell />
    </EcoProvider>
  );
}
