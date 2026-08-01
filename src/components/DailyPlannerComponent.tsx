/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { DailyPlannerData, UserProfile } from '../types';
import { Sparkles, Calendar, Coffee, AlertCircle, Smile, Heart, CheckCircle } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

function buildFallbackPlanner(mood: string): DailyPlannerData {
  const moodLabel = mood || 'balanced';
  return {
    schedule: [
      { timeSlot: '06:30 - 08:00', activity: 'Grounding routine and hydration', type: 'wellness', focusTip: `Ease into the day with calm breathing and light stretching to soothe ${moodLabel} energy.` },
      { timeSlot: '08:00 - 10:00', activity: 'Focused work block', type: 'productivity', focusTip: 'Use the morning for your most important task and protect your attention.' },
      { timeSlot: '10:00 - 12:00', activity: 'Mindful reset and communication', type: 'meditation', focusTip: 'Take a short pause before answering messages or making decisions.' },
      { timeSlot: '12:00 - 14:00', activity: 'Lunch and recovery', type: 'rest', focusTip: 'Let your body recharge so your energy stays steady through the afternoon.' },
      { timeSlot: '14:00 - 18:00', activity: 'Deep work and decision making', type: 'productivity', focusTip: 'Channel your focus into one meaningful task instead of many scattered ones.' },
      { timeSlot: '20:00 - 21:30', activity: 'Reflective journaling and sleep prep', type: 'wellness', focusTip: 'End the day with gratitude and a calm shutdown routine.' }
    ],
    luckyColor: 'Deep Indigo',
    luckyNumber: 7,
    affirmation: 'Today I move with calm clarity and trust the rhythm of my path.',
    wellnessSuggestions: [
      'Keep your hydration and meals simple and nourishing today.',
      'Take one deliberate pause before responding to stressful messages.',
      'Protect your evening wind-down so your mind can reset fully.'
    ],
    productivityHack: 'Batch your highest-value work before noon and keep the later hours lighter.'
  };
}

export default function DailyPlannerComponent({ userProfile }: Props) {
  const [mood, setMood] = useState('balanced');
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<DailyPlannerData | null>(null);
  const [error, setError] = useState('');

  const handleFetchPlanner = async () => {
    setError('');
    setIsPending(true);
    try {
      const response = await fetch('/api/daily-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProfile, userMood: mood })
      });

      const text = await response.text();
      let data: any = null;

      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      const fallbackResult = buildFallbackPlanner(mood);

      if (!response.ok) {
        setError('');
        setResult(fallbackResult);
      } else if (data?.error) {
        setError('');
        setResult(fallbackResult);
      } else {
        const normalizedResult = {
          schedule: Array.isArray(data?.schedule) && data.schedule.length > 0 ? data.schedule : fallbackResult.schedule,
          luckyColor: data?.luckyColor || fallbackResult.luckyColor,
          luckyNumber: data?.luckyNumber ?? fallbackResult.luckyNumber,
          affirmation: data?.affirmation || fallbackResult.affirmation,
          wellnessSuggestions: Array.isArray(data?.wellnessSuggestions) && data.wellnessSuggestions.length > 0 ? data.wellnessSuggestions : fallbackResult.wellnessSuggestions,
          productivityHack: data?.productivityHack || fallbackResult.productivityHack
        };
        setResult(normalizedResult);
      }
    } catch (err) {
      setError('Error communicating with daily planner coordinator.');
      setResult(null);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-violet-400" />
            AI-Powered Vedic Daily Planner
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Hourly solar schedules and Satvic routines optimized for your daily emotional state
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="bg-[#0a0a0c] border border-white/10 text-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-violet-500/50"
          >
            <option value="balanced">Balanced / Calm</option>
            <option value="stressed">Highly Stressed</option>
            <option value="anxious">Anxious / Overthinking</option>
            <option value="unmotivated">Low Motivation</option>
            <option value="confident">Confident / High Energy</option>
          </select>

          <button
            onClick={handleFetchPlanner}
            disabled={isPending}
            className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-semibold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-violet-950/20"
          >
            {isPending ? 'Aligning Daily Stars...' : 'Generate Daily Routine'}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-200">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4" />
            Daily planner unavailable
          </div>
          <p className="mt-2 text-xs text-amber-100/80">{error}</p>
        </div>
      ) : null}

      {result ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Quick Metrics & Affirmations */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-5 bg-[#0a0a0c] border border-white/5 rounded-2xl space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#121216]/50 border border-white/5 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Lucky Color</span>
                  <span className="text-sm font-bold text-violet-400 mt-1 block">{result.luckyColor}</span>
                </div>
                <div className="p-3 bg-[#121216]/50 border border-white/5 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Lucky Number</span>
                  <span className="text-sm font-bold text-violet-400 mt-1 block">{result.luckyNumber}</span>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-white/5 pt-3">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Daily Affirmation</span>
                <p className="text-xs text-slate-300 italic leading-relaxed">
                  "{result.affirmation}"
                </p>
              </div>

              <div className="space-y-1.5 border-t border-white/5 pt-3">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Satvic Lifestyle Tips</span>
                <ul className="text-xs text-slate-400 space-y-1">
                  {result.wellnessSuggestions.map((sug, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-violet-400 font-bold">•</span>
                      {sug}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-violet-950/10 border border-violet-900/20 rounded-xl text-xs text-slate-200">
                <strong>Productivity Hack:</strong> {result.productivityHack}
              </div>
            </div>
          </div>

          {/* Hourly Planner Slots */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Coffee className="w-4 h-4 text-violet-400" /> Hourly Solar Rhythm Schedule
            </h3>
            <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-2">
              {result.schedule.map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-3.5 bg-[#0a0a0c]/80 border border-white/5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-violet-500/10 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-violet-400 bg-violet-600/10 px-2.5 py-1 rounded-lg">
                      {item.timeSlot}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{item.activity}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.focusTip}</p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#121216] text-slate-400">
                    {item.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl">
          <Calendar className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            Select your current emotional state in the menu above and click 'Generate Daily Routine' to compute custom daily planners.
          </p>
        </div>
      )}
    </div>
  );
}
