import React, { useState } from 'react';
import { useEco } from '../EcoContext';
import { Leaf, Flame, Sparkles, Trophy, Globe, HeartHandshake, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export const Onboarding: React.FC = () => {
  const { signInWithGoogleMock } = useEco();
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [showDirectInput, setShowDirectInput] = useState(false);

  const introFeatures = [
    {
      icon: <Sparkles className="w-6 h-6 text-emerald-600" />,
      title: "AI-Powered Diagnostics",
      description: "Get real-time carbon offsets calculation & custom green blueprints drafted by Gemini 3.5."
    },
    {
      icon: <Flame className="w-6 h-6 text-orange-500" />,
      title: "Real-time Tracking",
      description: "Log your daily transportation, diet habit patterns, electricity, water & waste metrics seamlessly."
    },
    {
      icon: <Trophy className="w-6 h-6 text-amber-500" />,
      title: "Gamified Challenges",
      description: "Participate in local eco challenges, amass eco points & unlock rare badges as you complete targets."
    },
    {
      icon: <Globe className="w-6 h-6 text-blue-500" />,
      title: "Community Growth",
      description: "Climb global leaderboards, share your carbon savings, and collaborate on shared reforestation targets."
    }
  ];

  const handleStartDefault = () => {
    signInWithGoogleMock("Kowshikh V", "kowshikhv52@gmail.com");
  };

  const handleStartCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim()) {
      signInWithGoogleMock(userName.trim(), userEmail.trim() || "ecowarrior@greenmind.ai");
    } else {
      handleStartDefault();
    }
  };

  return (
    <div id="onboarding-root" className="min-h-screen bg-gradient-to-b from-[#f2fcf2] to-[#ecf6ec] flex flex-col justify-between p-6 sm:p-12 font-sans overflow-x-hidden">
      
      {/* Top Brand Block */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-3 justify-center pt-4"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-900/10">
          <Leaf className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">GreenMind <span className="text-emerald-700">AI</span></h1>
          <p className="text-xs font-mono text-emerald-800 tracking-wider uppercase font-semibold">Carbon Intelligence Companion</p>
        </div>
      </motion.div>

      {/* Primary Hero Focus */}
      <div className="max-w-4xl mx-auto my-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center py-8">
        
        {/* Visual / Left Side */}
        <motion.div 
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="flex flex-col justify-center space-y-6 text-center md:text-left"
        >
          <div className="inline-flex self-center md:self-start items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase tracking-wider font-mono">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Material Design v3 Spec
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Track and Reduce Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 to-green-600">Carbon Footprint</span> with AI.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Measure, understand, and reduce your carbon footprint. Obtain weekly automated ecological diagnostics and join active community challenges to earn rewards.
          </p>

          {/* Action Blocks */}
          <div className="space-y-4 pt-4">
            {!showDirectInput ? (
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <button
                  id="btn-google-sign-in"
                  onClick={handleStartDefault}
                  className="flex items-center justify-center gap-3 px-8 py-4 bg-emerald-700 text-white font-medium rounded-full cursor-pointer hover:bg-emerald-800 transition duration-300 shadow-lg shadow-emerald-800/15"
                >
                  <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 2.502 15.46 1 12.24 1 6.133 1 1.18 5.927 1.18 12s4.953 11 11.06 11c6.373 0 10.596-4.47 10.596-10.78 0-.727-.08-1.281-.177-1.65H12.24z"/>
                  </svg>
                  <span>Google Sign In</span>
                </button>
                <button
                  id="btn-onboarding-custom"
                  onClick={() => setShowDirectInput(true)}
                  className="px-6 py-4 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-medium rounded-full transition duration-300 cursor-pointer"
                >
                  Create Custom Profile
                </button>
              </div>
            ) : (
              <motion.form 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onSubmit={handleStartCustom} 
                className="bg-white p-6 rounded-2xl shadow-md border border-emerald-100 space-y-4 text-left"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter name (e.g. Kowshikh V)"
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter email (e.g. user@greenmind.ai)"
                    value={userEmail}
                    onChange={e => setUserEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDirectInput(false)}
                    className="flex-1 py-3 text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl font-medium transition cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-xl transition cursor-pointer text-center"
                  >
                    Get Started Free
                  </button>
                </div>
              </motion.form>
            )}
            <p className="text-xs text-slate-400">By proceeding, you unlock the local persistent simulation synced with Firebase.</p>
          </div>
        </motion.div>

        {/* Features grid - Right Side */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {introFeatures.map((f, i) => (
            <div 
              key={i} 
              className="p-5 bg-white rounded-2xl border border-emerald-100/60 shadow-sm hover:shadow-md transition-shadow flex flex-col space-y-2.5 text-left"
            >
              <div className="p-2.5 bg-emerald-50 rounded-xl w-fit">
                {f.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-800">{f.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </motion.div>

      </div>

      {/* Footer Credentials */}
      <div className="text-center text-slate-400 text-xs py-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 border-t border-emerald-100/60">
        <span>GreenMind AI © 2026</span>
        <span className="hidden sm:inline">•</span>
        <span className="flex items-center gap-1"><HeartHandshake className="w-3.5 h-3.5 text-emerald-600" /> Active Reforestation Partner</span>
        <span className="hidden sm:inline">•</span>
        <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Zero Privacy PII Leak Risk</span>
      </div>

    </div>
  );
};
