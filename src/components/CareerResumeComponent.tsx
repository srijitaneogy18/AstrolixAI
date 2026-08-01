/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { CareerResumeResult, UserProfile } from '../types';
import { Sparkles, Upload, FileText, CheckCircle, AlertTriangle, BookOpen, Compass } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

export default function CareerResumeComponent({ userProfile }: Props) {
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<CareerResumeResult | null>(null);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async (textToSubmit: string, nameToSubmit: string) => {
    if (!textToSubmit.trim()) {
      setError('Please provide or paste resume text content.');
      return;
    }
    setError('');
    setIsPending(true);

    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: textToSubmit, userProfile })
      });

      const text = await response.text();
      let data: any = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { error: text || 'The resume strategist returned an invalid response.' };
      }

      if (!response.ok || data.error) {
        setError(data.error || 'The resume strategist could not complete the analysis.');
        return;
      }

      setResult({
        fileName: nameToSubmit || 'Pasted_Resume_Profile',
        skillsExtracted: Array.isArray(data.skillsExtracted) ? data.skillsExtracted : [],
        identifiedGaps: Array.isArray(data.identifiedGaps) ? data.identifiedGaps : [],
        learningRoadmap: Array.isArray(data.learningRoadmap) ? data.learningRoadmap : [],
        astrologicalCareerStrategy: data.astrologicalCareerStrategy || 'No strategy returned by the analysis engine.'
      });
    } catch (err) {
      setError('Error communicating with resume analyst.');
    } finally {
      setIsPending(false);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setResumeText(text);
      handleAnalyze(text, file.name);
    };
    reader.onerror = () => {
      setError('Error reading file. Please paste your resume text instead.');
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <FileText className="w-5 h-5 text-violet-400" />
          AI Resume & Career Skill-Gap Synthesizer
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Aligning professional experience metrics, skill gap maps, and developmental learning roadmaps with 10th house placements
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* File Drag / Drop or Paste box */}
        <div className="lg:col-span-5 space-y-4">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
              dragActive
                ? 'border-violet-500 bg-violet-500/5'
                : 'border-white/10 hover:border-white/20 bg-[#0a0a0c]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".txt,.json,.md"
              className="hidden"
            />
            <div className="p-3 bg-[#121216] border border-white/10 rounded-xl text-violet-400">
              <Upload className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">Drag & Drop Resume File</p>
              <p className="text-[10px] text-slate-500 mt-1">Accepts raw .txt, .json, or .md (or paste details below)</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Or Paste Resume/Skills Text</span>
            <textarea
              rows={4}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume summary, current stack, roles, or career goals here..."
              className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
            />
          </div>

          {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/30">{error}</p>}

          <button
            onClick={() => handleAnalyze(resumeText, 'pasted_skills')}
            disabled={isPending || !resumeText.trim()}
            className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-all cursor-pointer disabled:opacity-50 shadow-md shadow-violet-950/20"
          >
            {isPending ? 'Synthesizing Professional Matrix...' : 'Analyze pasted resume'}
          </button>
        </div>

        {/* Synthesis Results Dashboard */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2 bg-violet-500/5 border border-violet-500/10 p-3.5 rounded-2xl">
                <FileText className="w-4 h-4 text-violet-400" />
                <span className="text-xs text-slate-300">Successfully parsed file: <strong className="text-violet-400">{result.fileName}</strong></span>
              </div>

              {/* Skills Extracted */}
              <div className="space-y-2 bg-[#0a0a0c] p-4 border border-white/5 rounded-2xl">
                <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Extracted Skills Map
                </span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {result.skillsExtracted.map((skill, idx) => (
                    <span key={idx} className="text-[10px] bg-[#121216] text-slate-300 border border-white/5 px-2 py-1 rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Identified Gaps */}
              <div className="space-y-2 bg-[#0a0a0c] p-4 border border-white/5 rounded-2xl">
                <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Skill Gaps Identified
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {result.identifiedGaps.map((gap, idx) => (
                    <li key={idx} className="text-xs text-slate-400 flex items-center gap-1.5 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500/40" />
                      {gap}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Learning Roadmap */}
              <div className="space-y-2 bg-[#0a0a0c] p-4 border border-white/5 rounded-2xl">
                <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> Astro-Guided Learning Roadmap
                </span>
                <div className="space-y-2 pt-1">
                  {result.learningRoadmap.map((step, idx) => (
                    <div key={idx} className="p-2.5 bg-[#121216]/50 border border-white/5 rounded-xl flex items-start gap-2.5">
                      <span className="text-xs font-bold text-violet-400 bg-violet-600/10 w-5 h-5 rounded-lg flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Astrological career strategy report */}
              <div className="p-5 bg-[#0a0a0c] border border-violet-500/20 rounded-2xl space-y-1.5 shadow-md">
                <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-violet-400" /> Executive Astro-Professional Strategy
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.astrologicalCareerStrategy}
                </p>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl">
              <FileText className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Provide or drag your resume or pasted skills text to align your career strengths, gaps, and astro-strategic goals.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
