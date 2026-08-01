/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { TimelineDataPoint } from '../types';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Calendar, AlertCircle, Compass, ChevronRight, Activity, Award } from 'lucide-react';

interface Props {
  timelineData: TimelineDataPoint[];
  onGenerateTimeline: () => Promise<void>;
  isPending: boolean;
}

export default function LifeTimelineChart({ timelineData, onGenerateTimeline, isPending }: Props) {
  const [selectedPoint, setSelectedPoint] = useState<TimelineDataPoint | null>(null);

  const displayPoint = selectedPoint || timelineData[0];

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-violet-400" />
            AI Predictive Life Timeline (2026 - 2036)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized progression curves showing life sector scores based on Mahadasha cycles
          </p>
        </div>

        {timelineData.length === 0 && (
          <button
            onClick={onGenerateTimeline}
            disabled={isPending}
            className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-semibold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-violet-950/20"
          >
            {isPending ? 'Calculating Timelines...' : 'Generate Prediction Curve'}
          </button>
        )}
      </div>

      {timelineData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Activity className="w-12 h-12 text-slate-600 animate-pulse mb-3" />
          <p className="text-sm text-slate-300 font-medium">No timeline curve generated yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Click 'Generate Prediction Curve' to run collaborative agent forecasting models over your chart.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-8 space-y-4">
            <div className="h-72 w-full bg-[#0a0a0c]/80 border border-white/5 rounded-2xl p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={timelineData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  onMouseMove={(state: any) => {
                    if (state && state.activePayload) {
                      setSelectedPoint(state.activePayload[0].payload as TimelineDataPoint);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                  <XAxis dataKey="period" stroke="#475569" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#475569" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0a0c', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                    labelClassName="text-slate-200 font-bold text-xs"
                    itemStyle={{ fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="career" stroke="#8b5cf6" strokeWidth={2.5} name="Career Strengths" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="finance" stroke="#f59e0b" strokeWidth={2.5} name="Financial Wealth" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="relationship" stroke="#f43f5e" strokeWidth={2.5} name="Partnership Harmony" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="wellness" stroke="#10b981" strokeWidth={2.5} name="Vitality & Mind" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-500 text-center">
              *Hover over the timeline node to view active predictions, major milestones, and astrological basis.
            </p>
          </div>

          {/* Details / Predictions Panel */}
          {displayPoint && (
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-[#0a0a0c]/80 border border-white/5 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider block">Active Period</span>
                  <span className="text-sm font-bold text-slate-100">{displayPoint.period}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Predicted Age</span>
                  <span className="text-xs text-slate-200 font-semibold">{displayPoint.age} years old</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Milestone / Life Event</span>
                  <div className="p-3 bg-[#121216]/50 border border-white/5 rounded-xl text-xs text-slate-200 leading-relaxed font-medium">
                    {displayPoint.keyEvent}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Planetary / Dasha Basis</span>
                  <div className="p-3 bg-[#121216]/50 border border-white/5 rounded-xl text-xs text-violet-400 leading-relaxed font-semibold">
                    {displayPoint.astrologicalBasis}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
