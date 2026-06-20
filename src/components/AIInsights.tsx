import React, { useState, useEffect } from 'react';
import { useEco } from '../EcoContext';
import { 
  Sparkles, 
  RotateCw, 
  CornerDownRight, 
  Lightbulb, 
  TrendingUp, 
  TrendingDown, 
  ClipboardCheck, 
  Award,
  AlertTriangle,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

export const AIInsights: React.FC = () => {
  const { 
    activities, 
    user,
    aiRecommendations, 
    carbonPrediction, 
    weeklyReport, 
    isLoadingAI, 
    triggerAIRecommendations, 
    triggerAIPrediction, 
    triggerWeeklyReport 
  } = useEco();

  const [appliedRecs, setAppliedRecs] = useState<Record<string, boolean>>({});

  // Trigger loading automatically on mount if empty
  useEffect(() => {
    if (aiRecommendations.length === 0) {
      triggerAIRecommendations();
    }
    if (!carbonPrediction) {
      triggerAIPrediction();
    }
    if (!weeklyReport) {
      triggerWeeklyReport();
    }
  }, []);

  const handleApplyRecToggle = (id: string) => {
    setAppliedRecs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getImpactColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return 'text-orange-700 bg-orange-50 border-orange-100';
      case 'medium': return 'text-blue-700 bg-blue-50 border-blue-100';
      case 'low': return 'text-emerald-700 bg-emerald-50 border-emerald-100';
      default: return 'text-slate-700 bg-slate-50 border-slate-100';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend.toLowerCase()) {
      case 'decreasing':
        return <TrendingDown className="w-5 h-5 text-emerald-600" />;
      case 'increasing':
        return <TrendingUp className="w-5 h-5 text-red-600" />;
      default:
        return <RotateCw className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div id="ai-insights-root" className="space-y-6 text-left">
      
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-emerald-700 fill-emerald-100 animate-pulse" /> AI Sustainability Insights
          </h2>
          <p className="text-sm text-slate-500">
            Real-time personalized recommendations, carbon prediction, and weekly diagnostics powered by server-side Gemini 3.5.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              triggerAIRecommendations();
              triggerAIPrediction();
              triggerWeeklyReport();
            }}
            id="btn-re-analyze"
            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full transition cursor-pointer flex items-center gap-1.5 border border-emerald-100/65"
          >
            <RotateCw className="w-3.5 h-3.5" /> Re-Analyze All Metrics
          </button>
        </div>
      </div>

      {/* Grid Split Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Recommendations & Reduction Blueprints (2 columns span) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Personalized Decarbonization Tips</h3>
                <p className="text-xs text-slate-500">Custom climate recipes to lower monthly carbon footprints</p>
              </div>
              <span className="px-2.5 py-1 bg-slate-900 text-emerald-400 text-[10px] font-bold font-mono rounded-lg">GEMINI 3.5 ACTIVE</span>
            </div>

            {/* Spinner Overlay */}
            {isLoadingAI.recommendations && (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 rounded-full border-3 border-emerald-200 border-t-emerald-700 animate-spin" />
                <p className="text-xs font-mono text-slate-500 animate-pulse">Querying server-side model guidelines...</p>
              </div>
            )}

            {/* Recommendations Grid layout */}
            {!isLoadingAI.recommendations && aiRecommendations.length > 0 && (
              <div className="grid grid-cols-1 gap-4 pt-2">
                {aiRecommendations.map((rec) => {
                  const applied = !!appliedRecs[rec.id];

                  return (
                    <div 
                      key={rec.id} 
                      className={`p-5 rounded-2xl border transition duration-150 flex flex-col justify-between ${
                        applied ? 'border-emerald-600 bg-emerald-50/20' : 'border-slate-100 bg-slate-50/50'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getImpactColor(rec.impactLevel)}`}>
                            {rec.impactLevel} Impact Tip
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 capitalize font-mono">#{rec.category} Offset</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-800">{rec.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">{rec.explanation}</p>
                        
                        <div className="py-2 px-3 bg-white rounded-xl border border-slate-100 flex items-start gap-2 text-xs">
                          <CornerDownRight className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-bold text-slate-700">Action Step:</span>{' '}
                            <span className="text-slate-600">{rec.actionableStep}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-4 mt-2 border-t border-slate-100/50">
                        <div className="text-xs">
                          <span className="text-slate-400">Estimated Offset:</span>{' '}
                          <span className="font-bold text-emerald-800 font-mono">-{rec.co2ReductionEst} kg CO₂/mo</span>
                        </div>
                        <button
                          onClick={() => handleApplyRecToggle(rec.id)}
                          className={`px-4 py-2 hover:opacity-95 font-bold rounded-lg text-xs transition cursor-pointer ${
                            applied 
                              ? 'bg-emerald-700 text-white' 
                              : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                          }`}
                        >
                          {applied ? '✓ Offset Active' : 'Commit Focus'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isLoadingAI.recommendations && aiRecommendations.length === 0 && (
              <div className="py-8 text-center text-slate-400 text-xs">
                No active recommendations loaded. Use "Re-Analyze All Metrics" above.
              </div>
            )}

          </div>

          {/* Weekly diagnostics review block */}
          <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-emerald-700" /> Weekly Sustainability Report
            </h3>
            <p className="text-xs text-slate-500">Overview assessment comparing log records against baseline parameters</p>

            {isLoadingAI.report && (
              <div className="py-8 flex flex-col items-center justify-center space-y-3">
                <div className="w-6 h-6 rounded-full border-3 border-emerald-200 border-t-emerald-700 animate-spin" />
                <p className="text-xs text-slate-500 font-mono">Generating report breakdown...</p>
              </div>
            )}

            {!isLoadingAI.report && weeklyReport && (
              <div className="space-y-4 pt-2">
                
                {/* Score rating summary */}
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-widest font-mono">Diagnostics score</div>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed capitalize">{weeklyReport.overallPerformance}</p>
                </div>

                {/* Stat sidebyside breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Logged Emissions</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono">{weeklyReport.totalEmissionsKg} kg</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Baseline emissions</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono">{weeklyReport.lastWeekEmissionsKg} kg</span>
                  </div>
                </div>

                {/* Insights bullets */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Strategic Milestones Identified</label>
                  <ul className="space-y-2">
                    {weeklyReport.insights.map((insight, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-600 text-left">
                        <ChevronRight className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            )}
          </div>

        </div>

        {/* Right Side: Carbon Trajectory Forecast (1 column) */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-3xl border border-emerald-100/75 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-700" /> Carbon Trajectory Prediction
            </h3>
            <p className="text-xs text-slate-500">Forecasting emissions values for next month based on active habit trends</p>

            {isLoadingAI.prediction && (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-6 h-6 rounded-full border-2 border-emerald-200 border-t-emerald-700 animate-spin" />
                <p className="text-xs text-slate-500 font-mono">Extrapolating monthly logs...</p>
              </div>
            )}

            {!isLoadingAI.prediction && carbonPrediction && (
              <div className="space-y-4 pt-2">
                
                {/* Trend meter pill */}
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Forecast Trajectory</span>
                    <span className="text-sm font-bold text-slate-800 capitalize">{carbonPrediction.trend}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-slate-200/50 shadow-sm">
                    {getTrendIcon(carbonPrediction.trend)}
                  </div>
                </div>

                {/* Value meter */}
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center space-y-1">
                  <span className="block text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Next Month Est. Weight</span>
                  <div className="text-3xl font-black text-indigo-900 font-mono">
                    {carbonPrediction.nextMonthCo2} <span className="text-xs text-indigo-500">kg CO₂e</span>
                  </div>
                </div>

                {/* Confidence scale rating */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Confidence Accuracy:</span>
                    <span className="font-bold text-emerald-800 font-mono">{carbonPrediction.confidenceScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-700 rounded-full" 
                      style={{ width: `${carbonPrediction.confidenceScore}%` }}
                    />
                  </div>
                </div>

                {/* Summarized report card */}
                <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1.5">
                  <h4 className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" /> Summary Assessment
                  </h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {carbonPrediction.summary}
                  </p>
                </div>

              </div>
            )}
            
          </div>

          {/* AI Info context widget box */}
          <div className="p-5 bg-[#e6f1e7] rounded-3xl border border-emerald-200/40 space-y-3">
            <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-emerald-700 fill-emerald-100 shrink-0" />
              Securing Gemini API Calls
            </h4>
            <p className="text-xs text-emerald-900 leading-relaxed">
              Every request is securely proxied through Express, safely shielding keys from client variables. Fallbacks run instantly if connectivity scales offline.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
