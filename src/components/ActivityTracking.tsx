import React, { useState } from 'react';
import { useEco, CARBON_FACTORS } from '../EcoContext';
import { ActivityCategory } from '../types';
import { 
  Car, 
  Zap, 
  Droplet, 
  UtensilsCrossed, 
  Trash2, 
  PlusCircle, 
  ArrowRight, 
  CheckCircle, 
  Sparkles,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

export const ActivityTracking: React.FC = () => {
  const { addActivity, user } = useEco();

  // Active logging subcategory filter tab
  const [category, setCategory] = useState<ActivityCategory>('transportation');

  // Value inputs
  const [inputValue, setInputValue] = useState<string>('12');
  const [description, setDescription] = useState<string>('');

  // Category specific suboptions
  const [suboption, setSuboption] = useState<string>('petrol_car');

  // Completion Notification trigger
  const [successMsg, setSuccessMsg] = useState<string>('');

  const handleCategorySelect = (cat: ActivityCategory) => {
    setCategory(cat);
    // Set smart defaults
    if (cat === 'transportation') {
      setInputValue('12');
      setSuboption('petrol_car');
    } else if (cat === 'electricity') {
      setInputValue('10');
      setSuboption('grid');
    } else if (cat === 'water') {
      setInputValue('120');
      setSuboption('standard_shower');
    } else if (cat === 'food') {
      setInputValue('2');
      setSuboption('vegetarian');
    } else if (cat === 'waste') {
      setInputValue('2');
      setSuboption('mixed_solid');
    }
  };

  const calculateLiveCarbon = () => {
    const val = parseFloat(inputValue) || 0;
    const baseFactor = CARBON_FACTORS[category].factor;
    let modifier = 1.0;

    if (category === 'transportation') {
      if (suboption === 'walk_or_cycle') return 0;
      if (suboption === 'electric_car' || suboption === 'metro' || suboption === 'train') modifier = 0.25;
      else if (suboption === 'bus') modifier = 0.4;
    } else if (category === 'food') {
      if (suboption === 'vegan') modifier = 0.15;
      else if (suboption === 'vegetarian') modifier = 0.3;
      else if (suboption === 'poultry_or_pork') modifier = 0.8;
      else if (suboption === 'beef_lamb') modifier = 3.5;
    }

    return Number((val * baseFactor * modifier).toFixed(2));
  };

  const getSuboptionsList = () => {
    switch (category) {
      case 'transportation':
        return [
          { value: 'petrol_car', label: '⛽ Private Petrol/Diesel Car' },
          { value: 'electric_car', label: '⚡ Electric Vehicle (EV)' },
          { value: 'bus', label: '🚌 Public Commuting Bus' },
          { value: 'metro', label: '🚇 Metro Transit or Subway' },
          { value: 'walk_or_cycle', label: '🚲 Cycle, Walk, or Skate (0 Emissions!)' },
        ];
      case 'food':
        return [
          { value: 'beef_lamb', label: '🥩 Beef, Lamb or Heavy Methane Meats' },
          { value: 'poultry_or_pork', label: '🍗 Seafood, Poultry or White Pork' },
          { value: 'vegetarian', label: '🥗 Standard Vegetarian (Cheese/Eggs/Honey)' },
          { value: 'vegan', label: '🌱 Strictly Vegan (100% Plant-Based Foods)' },
        ];
      case 'electricity':
        return [
          { value: 'grid', label: '🏠 Standard National Power Grid Output' },
          { value: 'green_provider', label: '♻️ Wind/Solar Power Plan Option' },
        ];
      case 'water':
        return [
          { value: 'standard_shower', label: '🚿 Typical Shower and Hygiene routines' },
          { value: 'efficient_rinse', label: '💧 Highly Conservative Irrigation' },
        ];
      case 'waste':
        return [
          { value: 'mixed_solid', label: '🗑️ Landfill Unsorted Solid Debris' },
          { value: 'recycled', label: '📦 Sorted Metal, Paper, & Organic Bio' },
        ];
      default:
        return [];
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = parseFloat(inputValue);
    if (isNaN(numericVal) || numericVal <= 0) return;

    // construct descriptive text if empty
    let finalDesc = description.trim();
    if (!finalDesc) {
      const selectedSubOptionLabel = getSuboptionsList().find(o => o.value === suboption)?.label || '';
      finalDesc = `${CARBON_FACTORS[category].fallbackText} via ${selectedSubOptionLabel.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '').trim()}`;
    }

    const outputLog = await addActivity(category, numericVal, finalDesc, suboption);
    
    // show success indicator popups
    setSuccessMsg(`Logged! Added +${outputLog.co2InKg === 0 ? '35' : '10'} Eco points. Emissions: ${outputLog.co2InKg} kg CO2e.`);
    setDescription('');
    setTimeout(() => {
      setSuccessMsg('');
    }, 4500);
  };

  return (
    <div id="tracking-root" className="max-w-4xl mx-auto space-y-6 text-left">
      
      {/* Intro Headings */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Measure Carbon Footprint</h2>
        <p className="text-sm text-slate-500">Record individual commutes, meals, or home utilities to construct your real-time carbon metric indexes.</p>
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3"
        >
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{successMsg}</span>
        </motion.div>
      )}

      {/* Categories Horizontal Tabs Choice Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(['transportation', 'electricity', 'water', 'food', 'waste'] as ActivityCategory[]).map((cat) => {
          const isActive = category === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`p-4 rounded-2xl border text-center transition duration-150 cursor-pointer flex flex-col items-center justify-center space-y-2 ${
                isActive 
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold shadow-sm' 
                  : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200 hover:bg-slate-50/50'
              }`}
            >
              {cat === 'transportation' && <Car className="w-5 h-5" />}
              {cat === 'electricity' && <Zap className="w-5 h-5" />}
              {cat === 'water' && <Droplet className="w-5 h-5" />}
              {cat === 'food' && <UtensilsCrossed className="w-5 h-5" />}
              {cat === 'waste' && <Trash2 className="w-5 h-5" />}
              <span className="text-xs capitalize">{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Interactive Form split layout */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
        
        {/* Form fields: taking 3 columns */}
        <form onSubmit={handleSubmit} className="md:col-span-3 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-5">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-700" /> Log {category.charAt(0).toUpperCase() + category.slice(1)} Metric
          </h3>

          {/* Suboptions dropdown list */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest">Select Mode / Sub-category</label>
            <div className="grid grid-cols-1 gap-2 pt-1">
              {getSuboptionsList().map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSuboption(opt.value)}
                  className={`px-4 py-3 rounded-xl text-xs font-semibold text-left border transition ${
                    suboption === opt.value
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900'
                      : 'border-slate-100 bg-white text-slate-700 hover:bg-slate-50/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input field quantity */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest capitalize">
              Measure Value ({CARBON_FACTORS[category].unit})
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0.1"
                step="any"
                required
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:outline text-sm"
                placeholder={`Number of ${CARBON_FACTORS[category].unit}`}
              />
              <span className="px-5 py-3 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center font-mono">
                {CARBON_FACTORS[category].unit}
              </span>
            </div>
          </div>

          {/* Optional custom descriptive label comments */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest">
              Description label (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-700 focus:outline text-sm"
              placeholder="e.g. Weekly laundry rinse cycle, local carpools..."
            />
          </div>

          {/* Core Submit action button */}
          <button
            type="submit"
            className="w-full py-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition duration-150 cursor-pointer text-center text-xs sm:text-sm uppercase tracking-wider"
          >
            Submit Log Entry
          </button>
        </form>

        {/* Live Calculation preview: taking 2 columns */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Dynamic Scorecard metric visualizer */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 text-white p-6 rounded-3xl shadow-sm border border-slate-800 flex flex-col justify-between h-auto min-h-[220px]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-emerald-400 text-[10px] font-bold uppercase tracking-widest font-mono">
                <Sparkles className="w-3.5 h-3.5" /> Instant calculation
              </div>
              <h4 className="text-xs font-semibold text-slate-400 mt-4 uppercase tracking-wider">Dynamic Carbon Estimate</h4>
              <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300 mt-2">
                {calculateLiveCarbon()} <span className="text-xs font-bold text-slate-400 text-white">kg CO₂e</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              Based on the standard multiplier of <span className="font-semibold text-white">{CARBON_FACTORS[category].factor}</span> CO₂ factor of this sector category.
            </div>
          </div>

          {/* Dynamic ecological help tips info card */}
          <div className="p-5 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-700 shrink-0" />
              Did you know?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Meat production accounts for roughly <span className="font-semibold text-slate-800">14.5% of global greenhouse emissions</span>. By choosing vegan or vegetarian dishes, you skip up to 85% of livestock carbon equivalents.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
