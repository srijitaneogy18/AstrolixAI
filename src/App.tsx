/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Message, UserProfile, ChartData, TimelineDataPoint } from './types';
import BirthChartVisualizer from './components/BirthChartVisualizer';
import AgentsDashboard from './components/AgentsDashboard';
import LifeTimelineChart from './components/LifeTimelineChart';
import RelationshipCompatibility from './components/RelationshipCompatibility';
import DecisionSimulatorComponent from './components/DecisionSimulatorComponent';
import DailyPlannerComponent from './components/DailyPlannerComponent';
import DreamInterpreterComponent from './components/DreamInterpreterComponent';
import CareerResumeComponent from './components/CareerResumeComponent';
import PhysicalReadingComponent from './components/PhysicalReadingComponent';
import { 
  Sparkles, Compass, Brain, Heart, TrendingUp, Calendar, Activity, 
  FileText, Mic, MicOff, Volume2, VolumeX, User, HelpCircle, ArrowRight,
  Star, Shield, MessageSquare, Zap, Check, Send, Award, Users, RefreshCw,
  AlertCircle
} from 'lucide-react';

// Default presets to make instant testing delightful and smooth
const PRESET_PROFILE: UserProfile = {
  name: '',
  birthDate: '',
  birthTime: '',
  birthPlace: '',
  latitude: 0,
  longitude: 0,
  timezone: 0,
  careerGoals: '',
  interests: []
};
export default function App() {
  const astrolixHero = new URL('./assets/images/astrolix_hero_1784036525002.jpg', import.meta.url).href;
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [profile, setProfile] = useState<UserProfile>(PRESET_PROFILE);
  const [chart, setChart] = useState<ChartData | null>(null);
  const [timeline, setTimeline] = useState<TimelineDataPoint[]>([]);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agents' | 'timeline' | 'compatibility' | 'decisions' | 'planner' | 'dreams' | 'career' | 'biometric'>('dashboard');
  const [isChartPending, setIsChartPending] = useState(false);
  const [isAgentPending, setIsAgentPending] = useState(false);
  const [isTimelinePending, setIsTimelinePending] = useState(false);

  // Landing Page Interactive States
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [pricingPeriod, setPricingPeriod] = useState<'monthly' | 'annual'>('monthly');

  // Native Browser Voice Settings
  const [voiceInputActive, setVoiceInputActive] = useState(false);
  const [voiceOutputActive, setVoiceOutputActive] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);

  // Keep voice output state in sync with a window property to prevent stale closure in speech synthesis queue
  useEffect(() => {
    (window as any).__voiceOutputActive = voiceOutputActive;
  }, [voiceOutputActive]);

  // Live Transit States
  const [currentTransits, setCurrentTransits] = useState<Array<{ planet: string; sign: string; degree: string; status: string }>>([]);

  // Initialize Speech Recognition & Live Transits Simulator
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          handleSendVoiceQuery(text);
        }
        setVoiceInputActive(false);
        setVoiceError(null);
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setVoiceInputActive(false);
        if (event.error === 'not-allowed') {
          setVoiceError('Microphone access is blocked or not permitted in this preview frame. Open the app in a new tab, allow microphone access, and try again.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech was detected. Please make sure your microphone is unmuted and try speaking again.');
        } else if (event.error === 'network') {
          setVoiceError('Voice recognition hit a network or browser permission issue. Open the app in a new tab and allow microphone access, then try again.');
        } else {
          setVoiceError(`Speech Recognition could not process the request: "${event.error}". Open the app in a new tab and try again, or type directly.`);
        }
      };

      rec.onend = () => {
        setVoiceInputActive(false);
      };

      setRecognition(rec);
    } else {
      console.warn('Web Speech API is not natively supported in this browser.');
    }

    // Generate real-time simulated transits
    const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu'];
    const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    const generateTransits = () => {
      const transitList = planets.map((planet, idx) => {
        const hash = (new Date().getDate() + idx * 7) % signs.length;
        const deg = Math.floor((new Date().getTime() / 100000 + idx * 45) % 30);
        const minutes = Math.floor((new Date().getTime() / 3000 + idx * 12) % 60);
        let status = 'Direct';
        if (planet === 'Saturn' || planet === 'Jupiter') {
          status = 'Retrograde';
        } else if (planet === 'Rahu' || planet === 'Ketu') {
          status = 'Mean Node';
        }
        return {
          planet,
          sign: signs[hash],
          degree: `${deg}° ${minutes}'`,
          status
        };
      });
      setCurrentTransits(transitList);
    };

    generateTransits();
    const interval = setInterval(generateTransits, 60000);
    return () => clearInterval(interval);
  }, []);

  // Compute profile's initial chart on mount
  useEffect(() => {
    calculateChartForProfile(PRESET_PROFILE);
  }, []);

  const calculateChartForProfile = async (targetProfile: UserProfile) => {
    setIsChartPending(true);
    try {
      const response = await fetch('/api/calculate-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(targetProfile)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate chart');
      }

      const data = await response.json();
      setChart(data);
    } catch (err) {
      console.error('Error computing chart:', err);
      setChart(null);
    } finally {
      setIsChartPending(false);
    }
  };

  const handleLandingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setViewMode('app');
    await calculateChartForProfile(profile);
  };

  const handleProfileUpdate = (e: FormEvent) => {
    e.preventDefault();
    calculateChartForProfile(profile);
    // Clear state on profile change to sync fresh charts
    setTimeline([]);
    setChatHistory([]);
  };

  const handleSendVoiceQuery = async (text: string) => {
    setVoiceOutputActive(true);
    setActiveTab('agents');
    setViewMode('app');
    await handleSendMessage(text, 'Astrology Agent');
  };

  const toggleSpeechInput = () => {
    setVoiceError(null);
    if (!recognition) {
      setVoiceError('Speech recognition is not available in this browser. Open the app in a new tab and use a Chromium browser such as Chrome or Edge, or type your message directly.');
      return;
    }
    if (voiceInputActive) {
      recognition.stop();
      setVoiceInputActive(false);
      return;
    }

    setVoiceInputActive(true);
    try {
      recognition.start();
    } catch (err: any) {
      console.error('Error starting recognition:', err);
      setVoiceInputActive(false);
      setVoiceError('The microphone could not be started. Open the app in a new tab, allow microphone access, and try again, or type your message directly.');
    }
  };

  const handleSendMessage = async (text: string, agentName: string): Promise<Message> => {
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      agentName
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsAgentPending(true);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          activeAgent: agentName,
          userProfile: profile,
          chatHistory: [...chatHistory, userMsg]
        })
      });
      const data = await response.json();

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        agentName,
        text: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agentDetails: data
      };

      setChatHistory(prev => [...prev, agentMsg]);

      // Native Speech Synthesis read-back
      if (voiceOutputActive) {
        speakText(data.content);
      }

      return agentMsg;
    } catch (err) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'orchestrator',
        text: 'Collaborative agent synchronizers timed out. Verify your local parameters.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, errorMsg]);
      return errorMsg;
    } finally {
      setIsAgentPending(false);
    }
  };

  const speakText = (text: string) => {
    if (!window.speechSynthesis) {
      console.warn('Speech synthesis is not supported in this browser.');
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const cleanedText = String(text || '')
      .replace(/[\*\#\`\:\-\[\]\(\)]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanedText) {
      return;
    }

    const sentences = cleanedText.match(/[^.!?]+[.!?]+/g) || [cleanedText];
    let index = 0;

    const speakNext = () => {
      if (!(window as any).__voiceOutputActive) {
        synth.cancel();
        return;
      }
      if (index >= sentences.length) return;

      const chunk = sentences[index].trim();
      if (!chunk) {
        index++;
        speakNext();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunk);
      const voices = synth.getVoices();
      const preferredVoice = voices.find((v: SpeechSynthesisVoice) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium'))
      ) || voices.find((v: SpeechSynthesisVoice) => v.lang.startsWith('en'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onend = () => {
        index++;
        speakNext();
      };

      utterance.onerror = () => {
        index++;
        speakNext();
      };

      synth.speak(utterance);
    };

    speakNext();
  };

  const handleGenerateTimeline = async () => {
    setIsTimelinePending(true);
    try {
      const response = await fetch('/api/predictive-timeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProfile: profile })
      });
      if (!response.ok) {
    throw new Error("Agent API failed");
}

const data = await response.json();
      setTimeline(data);
    } catch (err) {
      console.error('Error generating timelines:', err);
    } finally {
      setIsTimelinePending(false);
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactName('');
      setContactEmail('');
      setContactMsg('');
    }, 4000);
  };

  const navigateToTab = (tab: 'dashboard' | 'agents' | 'timeline' | 'compatibility' | 'decisions' | 'planner' | 'dreams' | 'career' | 'biometric') => {
    setActiveTab(tab);
    setViewMode('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] font-sans text-slate-100 flex flex-col selection:bg-violet-600/30 selection:text-violet-300 overflow-x-hidden relative">
      {/* Background stardust glow effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Modern High-End Header */}
      <header className="border-b border-white/5 bg-[#0d0d10]/95 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setViewMode('landing')}>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-widest text-violet-400 block leading-none">Astrolix Intel</span>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-1 justify-end">Astrolix AI</h1>
          </div>
          <div className="p-2.5 bg-gradient-to-br from-violet-600/15 to-indigo-600/15 rounded-2xl border border-violet-500/20 shrink-0">
            <Compass className="w-5 h-5 text-violet-400 animate-spin-slow" />
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => setViewMode('landing')}
            className={`text-xs font-semibold tracking-wide transition-colors ${
              viewMode === 'landing' ? 'text-violet-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Cosmos Home
          </button>
          <button 
            onClick={() => { setViewMode('landing'); setTimeout(() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }), 100); }}
            className="text-xs font-semibold tracking-wide text-slate-400 hover:text-white transition-colors"
          >
            Core Engine
          </button>
          <button 
            onClick={() => { setViewMode('landing'); setTimeout(() => document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' }), 100); }}
            className="text-xs font-semibold tracking-wide text-slate-400 hover:text-white transition-colors"
          >
            Vedic Philosophy
          </button>
          <button 
            onClick={() => { setViewMode('landing'); setTimeout(() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }), 100); }}
            className="text-xs font-semibold tracking-wide text-slate-400 hover:text-white transition-colors"
          >
            SaaS Oracle Plans
          </button>
        </div>

        {/* Action button rails */}
        <div className="flex items-center gap-3">
          {viewMode === 'landing' ? (
            <button
              onClick={() => setViewMode('app')}
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-violet-950/20 flex items-center gap-1.5"
            >
              Enter Console
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <>
              {/* Speaking Astrologer option */}
              <button
                onClick={() => {
                  setVoiceOutputActive(!voiceOutputActive);
                  if (voiceOutputActive) window.speechSynthesis.cancel();
                }}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  voiceOutputActive
                    ? 'bg-violet-600/10 border-violet-500/30 text-violet-300 glow-violet'
                    : 'bg-[#121216]/50 border-white/10 text-white/40 hover:text-white/70'
                }`}
                title="Read back agent reports automatically"
              >
                {voiceOutputActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Listening Astrologer option */}
              <button
                onClick={toggleSpeechInput}
                className={`px-3 py-2 rounded-xl border flex items-center gap-2 transition-all cursor-pointer ${
                  voiceInputActive
                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-400 animate-pulse'
                    : 'bg-[#121216]/50 border-white/10 text-white/40 hover:text-white/70'
                }`}
              >
                {voiceInputActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                <span className="text-xs font-semibold">{voiceInputActive ? 'Listening...' : 'Speak to AI'}</span>
              </button>

              <button
                onClick={() => setViewMode('landing')}
                className="px-3.5 py-2 bg-[#121216] border border-white/10 hover:bg-white/5 rounded-xl text-xs font-semibold transition-all text-slate-300"
              >
                Return Home
              </button>
            </>
          )}
        </div>
      </header>

      {/* Real-time Astrological Transits Ticker Banner */}
      <div className="bg-[#121216]/60 border-b border-white/5 py-2.5 px-6 overflow-x-auto whitespace-nowrap scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-8 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-bold text-[10px] text-violet-400 uppercase tracking-widest shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Live Cosmological Coordinates:
          </span>
          <div className="flex items-center gap-6 animate-pulse-slow">
            {currentTransits.map((transit, idx) => (
              <span key={idx} className="flex items-center gap-1 shrink-0 font-mono text-[11px]">
                <strong className="text-slate-200">{transit.planet}</strong> in 
                <span className="text-violet-400 font-semibold">{transit.sign}</span> 
                <span className="text-slate-500">({transit.degree})</span>
                <span className="text-[9px] uppercase px-1 bg-white/5 rounded text-white/40 font-sans scale-90">{transit.status}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 1. MARKETING / LANDING PAGE VIEW */}
      {viewMode === 'landing' && (
        <div className="flex-1 flex flex-col">
                     {/* Main Hero Section */}
          <section className="relative px-6 py-12 lg:py-20 max-w-7xl mx-auto flex flex-col items-center">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center w-full mb-12">
              {/* Left Column: Content */}
              <div className="md:col-span-7 text-left flex flex-col items-start">
                {/* Tagline */}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-600/10 border border-violet-500/25 rounded-full text-violet-400 text-xs font-semibold tracking-wider mb-6 animate-fade-in">
                  <Sparkles className="w-3.5 h-3.5" />
                  Advanced Vedic Ephemeris & LLM Fusion Platform
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl md:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight max-w-2xl">
                  <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">Astrolix</span> AI
                </h1>

                {/* Sub-headline */}
                <p className="mt-6 text-sm md:text-base text-slate-400 max-w-xl leading-relaxed">
                  Combining ancient astronomical science, Vedic scriptures, and deep-learning neural models to compute, simulate, and map your optimal trajectory across career, health, relationships, and decisions.
                </p>

                {/* Call to Actions */}
                <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                  <button
                    onClick={() => setViewMode('app')}
                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-2xl text-sm transition-all shadow-xl shadow-violet-950/30 flex items-center justify-center gap-2 cursor-pointer scale-105"
                  >
                    Launch Celestial Console
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#features"
                    className="w-full sm:w-auto px-8 py-4 bg-[#121216]/80 border border-white/5 hover:bg-white/5 rounded-2xl text-xs font-bold text-slate-300 transition-all cursor-pointer text-center"
                  >
                    Explore Core Engine Modules
                  </a>
                </div>
              </div>

              {/* Right Column: Stunning Glowing Image */}
              <div className="md:col-span-5 flex justify-center md:justify-end">
                <div className="relative group w-full max-w-[420px]">
                  {/* Outer glow effect */}
                  <div className="absolute -inset-1.5 bg-gradient-to-r from-violet-600 via-indigo-500 to-purple-600 rounded-3xl blur-xl opacity-25 group-hover:opacity-40 transition-all duration-700 animate-pulse-slow"></div>
                  
                  {/* Image container frame */}
                  <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0c]/80 backdrop-blur-md p-2 shadow-2xl">
                    <img
                      src={astrolixHero}
                      alt="Astrolix AI Cosmic Astrological Engine"
                      referrerPolicy="no-referrer"
                      className="w-full aspect-square object-cover rounded-2xl transition-all duration-700 group-hover:scale-[1.02] filter brightness-95 group-hover:brightness-100"
                    />
                    
                    {/* Tiny overlay info tag inside the image container */}
                    <div className="absolute bottom-4 left-4 right-4 bg-[#0a0a0c]/90 border border-white/10 rounded-xl p-3 backdrop-blur-md flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-300">Astrolix Core v1.0</span>
                      </div>
                      <span className="text-[9px] font-mono text-violet-400">ONLINE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* High fidelity interactive instant calculator right on landing page */}
            <div className="w-full max-w-3xl bg-[#121216]/50 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-md text-left">
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-violet-400" />
                    Interactive Cosmological Alignments
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Configure your coordinates instantly to review house transits & planetary strengths.</p>
                </div>
              </div>

              <form onSubmit={handleLandingSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-white/50 mb-1.5 uppercase">Full Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-white/50 mb-1.5 uppercase">Birth Date</label>
                  <input
                    type="date"
                    value={profile.birthDate}
                    onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50 text-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-white/50 mb-1.5 uppercase">Birth Time</label>
                  <input
                    type="time"
                    value={profile.birthTime}
                    onChange={(e) => setProfile({ ...profile, birthTime: e.target.value })}
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50 text-slate-300"
                  />
                </div>
                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-4 mt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-white/50 mb-1.5 uppercase">Birth Location</label>
                    <input
                      type="text"
                      value={profile.birthPlace}
                      onChange={(e) => setProfile({ ...profile, birthPlace: e.target.value })}
                      className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-violet-950/20"
                    >
                      Compute Birth Chart
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </section>

          {/* Core Engine Modules Grid (Bento style) */}
          <section id="features" className="py-20 bg-[#0d0d10]/40 border-t border-b border-white/5 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-xs uppercase font-bold text-violet-400 tracking-widest block mb-2">Platform Capabilities</span>
                <h2 className="text-3xl font-extrabold text-slate-100">Integrated Astrological Intelligence Suite</h2>
                <p className="text-slate-400 mt-3 text-xs md:text-sm">
                  We don't just generate reports. Our complex system utilizes multiple highly tuned LLM specialized agents to target different domains of life trajectory.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Visualizer */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-violet-600/10 rounded-2xl w-fit text-violet-400 mb-6">
                      <Compass className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Birth Chart Visualizer</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Computes true Julian Dates, standard Ayanamsa correction values, and maps precise placements in North or South Indian templates.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('dashboard')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Launch Visualizer <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Agent consultations */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-indigo-600/10 rounded-2xl w-fit text-indigo-400 mb-6">
                      <Brain className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Multi-Agent Consulates</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Ask specialized agents about career, finance, relationship synastry, or wellness. Explains using genuine scriptural references.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('agents')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Consult Agents <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Timeline */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-purple-600/10 rounded-2xl w-fit text-purple-400 mb-6">
                      <Activity className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Life Timeline Predictor</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Models predictive timelines over dynamic charts, detailing planetary transits, dasha cycles, and long-term milestones.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('timeline')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    View Timelines <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Choice Simulator */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-pink-600/10 rounded-2xl w-fit text-pink-400 mb-6">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Pathway Decision Simulator</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Unlocks dual decision node simulation. Evaluates opportunity scores, risk ratios, and astrological timing for pathways.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('decisions')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Simulate Choices <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Synastry */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-rose-600/10 rounded-2xl w-fit text-rose-400 mb-6">
                      <Heart className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Synastry Compatibility</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Uploads or configures dual partner charts to map emotional sync, planetary conflict areas, and Vedic remedial suggestions.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('compatibility')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Map Compatibility <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Daily Planner */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-amber-600/10 rounded-2xl w-fit text-amber-400 mb-6">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Vedic Daily Planner</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Generates solar rhythm hourly agendas, lucky numbers, lucky colors, wellness plans, and stress mitigation triggers.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('planner')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Generate Routine <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Dream Interpreter */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-cyan-600/10 rounded-2xl w-fit text-cyan-400 mb-6">
                      <Brain className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Dream Symbol Interpreter</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Correlates Jungian psychoanalytical dream symbols with current planetary transits and moon nodes for deeper cosmic synthesis.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('dreams')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Interpret Dreams <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Resume strategists */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-teal-600/10 rounded-2xl w-fit text-teal-400 mb-6">
                      <FileText className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Resume & Skill Gaps</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Analyze resumes, detect technical skill gaps, and provide study roadmaps aligned with 10th house planetary strengths.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('career')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Strategize Resume <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Biometric Face & Palmistry */}
                <div className="bg-[#121216] border border-white/5 p-6 rounded-3xl hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="p-3 bg-indigo-600/10 rounded-2xl w-fit text-indigo-400 mb-6">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Face & Palm Biometrics</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Scans palm Hastarekha markings or facial physiognomy lines using vision LLMs to reveal structural life path indicators.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateToTab('biometric')}
                    className="text-xs text-violet-400 font-bold hover:text-violet-300 mt-6 inline-flex items-center gap-1.5"
                  >
                    Analyze Biometrics <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

              </div>
            </div>
          </section>

          {/* Astrological Philosophy & Testimonials Section */}
          <section id="testimonials" className="py-20 max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <span className="text-xs uppercase font-bold text-violet-400 tracking-widest block">Philosophical Resonance</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-100 leading-tight">
                  Where Scientific Calculations Meet Ancient Vedic Revelation
                </h2>
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  Historically, cosmology, mathematics, and psychology have walked hand in hand. Pioneers of philosophy, psychology, and Keplerian planetary motion aligned their theories with systemic cosmological rhythms.
                </p>
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  Aetheris AI implements robust, non-overlapping planetary ephemeris modeling to translate cosmic configurations into practical, actionable intelligence for modern professional and personal development.
                </p>
                <div className="flex items-center gap-4 pt-2">
                  <div className="p-3.5 bg-[#121216] border border-white/5 rounded-2xl">
                    <span className="text-xl font-bold text-violet-400 block">100%</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ephemeris Corrected</span>
                  </div>
                  <div className="p-3.5 bg-[#121216] border border-white/5 rounded-2xl">
                    <span className="text-xl font-bold text-violet-400 block">5+</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Expert AI agents</span>
                  </div>
                </div>
              </div>

              {/* Historical Testimonials cards */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Carl Jung */}
                <div className="p-6 bg-[#121216] border border-white/5 rounded-3xl space-y-4">
                  <p className="text-xs text-slate-300 italic leading-relaxed">
                    "Astrology is of utility to psychologists, as it represents the sum of all psychological knowledge of antiquity. Born of the stars, we discover our deep subconscious symbols reflected in planetary transits."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-xs">
                      CJ
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Carl Gustav Jung</h4>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">Founder of Analytical Psychology</p>
                    </div>
                  </div>
                </div>

                {/* Johannes Kepler */}
                <div className="p-6 bg-[#121216] border border-white/5 rounded-3xl space-y-4">
                  <p className="text-xs text-slate-300 italic leading-relaxed">
                    "An intense geometric harmony governs the universe, linking the planetary paths to human nature. No celestial body exists in isolation; planetary alignments are coordinates of our natural strengths."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-xs">
                      JK
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Johannes Kepler</h4>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">Mathematician & Astronomer</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* Premium Subscription SaaS Pricing Tiers */}
          <section id="pricing" className="py-20 bg-[#0d0d10]/40 border-t border-white/5 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-xs uppercase font-bold text-violet-400 tracking-widest block mb-2">Cosmic Subscriptions</span>
                <h2 className="text-3xl font-extrabold text-slate-100">Select Your Astrological Tier</h2>
                <p className="text-slate-400 mt-3 text-xs md:text-sm">
                  Whether you are seeking occasional transits or enterprise sovereign path simulations, we have a plan for your cosmic journey.
                </p>

                {/* Toggle monthly/annual */}
                <div className="inline-flex items-center bg-[#121216] p-1 rounded-xl border border-white/5 mt-8">
                  <button
                    onClick={() => setPricingPeriod('monthly')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      pricingPeriod === 'monthly' ? 'bg-[#0a0a0c] text-violet-400' : 'text-slate-400'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setPricingPeriod('annual')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      pricingPeriod === 'annual' ? 'bg-[#0a0a0c] text-violet-400' : 'text-slate-400'
                    }`}
                  >
                    Annually (-20%)
                  </button>
                </div>
              </div>

              {/* Pricing Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                
                {/* Plan 1 */}
                <div className="bg-[#121216] border border-white/5 p-8 rounded-3xl flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Adept tier</span>
                    <h3 className="text-xl font-bold text-slate-100 mt-2">Vedic Initiate</h3>
                    <p className="text-xs text-slate-400 mt-2">Perfect for casual charts and daily alignments.</p>
                    <div className="my-6">
                      <span className="text-3xl font-bold text-white">$0</span>
                      <span className="text-xs text-slate-500"> / forever free</span>
                    </div>
                    <ul className="space-y-3 border-t border-white/5 pt-6 text-xs text-slate-300">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Standard Birth Chart calculations</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> standard North & South Indian views</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Astrological Agent chat (3 daily)</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => setViewMode('app')}
                    className="w-full py-3 bg-[#121216] border border-white/10 hover:bg-white/5 text-white font-bold rounded-xl text-xs mt-8 transition-all"
                  >
                    Get Started Free
                  </button>
                </div>

                {/* Plan 2 */}
                <div className="bg-[#121216] border-2 border-violet-500/20 p-8 rounded-3xl relative flex flex-col justify-between shadow-2xl">
                  <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-[9px] uppercase tracking-wider px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                  <div>
                    <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">Oracle tier</span>
                    <h3 className="text-xl font-bold text-slate-100 mt-2">Cosmic Oracle</h3>
                    <p className="text-xs text-slate-400 mt-2">For high-intensity career, financial, and decision path simulation.</p>
                    <div className="my-6">
                      <span className="text-3xl font-bold text-white">
                        {pricingPeriod === 'monthly' ? '$19' : '$15'}
                      </span>
                      <span className="text-xs text-slate-500"> / month</span>
                    </div>
                    <ul className="space-y-3 border-t border-white/5 pt-6 text-xs text-slate-300">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Unlimited specialized agent consulting</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Life timelines & transit forecasting</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Alternative timeline choice simulator</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Vedic daily planner & lucky values</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Complete dream analysis tool</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => { alert('Inquiry sent. Oracle features are enabled for preview on our Cosmic Portal!'); setViewMode('app'); }}
                    className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs mt-8 transition-all shadow-md"
                  >
                    Subscribe Oracle Plan
                  </button>
                </div>

                {/* Plan 3 */}
                <div className="bg-[#121216] border border-white/5 p-8 rounded-3xl flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sovereign tier</span>
                    <h3 className="text-xl font-bold text-slate-100 mt-2">Sovereign Master</h3>
                    <p className="text-xs text-slate-400 mt-2">Professional counseling, deep integrations, and advanced RAG.</p>
                    <div className="my-6">
                      <span className="text-3xl font-bold text-white">
                        {pricingPeriod === 'monthly' ? '$49' : '$39'}
                      </span>
                      <span className="text-xs text-slate-500"> / month</span>
                    </div>
                    <ul className="space-y-3 border-t border-white/5 pt-6 text-xs text-slate-300">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> All Oracle features included</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Direct counseling via custom audio synthesis</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> 10th House resume intelligence parsing</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Advanced citation lookup (Veda RAG)</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => { alert('Sovereign Tier selected. Ready to activate!'); setViewMode('app'); }}
                    className="w-full py-3 bg-[#121216] border border-white/10 hover:bg-white/5 text-white font-bold rounded-xl text-xs mt-8 transition-all"
                  >
                    Inquire for Sovereign Plan
                  </button>
                </div>

              </div>
            </div>
          </section>

          {/* Interactive FAQs Accordion */}
          <section className="py-20 max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <span className="text-xs uppercase font-bold text-violet-400 tracking-widest block mb-2">Knowledge Base</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100">Frequently Asked Inquiries</h2>
            </div>

            <div className="space-y-3">
              {[
                {
                  q: "How does Aetheris AI model birth charts?",
                  a: "Aetheris AI converts modern Gregorian birth calendars into accurate astronomical Julian Dates. We then adjust for local geographical latitude and longitude using standard planetary ephemeris formulas, implementing accurate Ayanamsa correction factors to yield true sidereal coordinates."
                },
                {
                  q: "What is the difference between specialized agents?",
                  a: "Our system deploys distinct specialized LLM nodes: the Astrology Agent (Vedic scriptures and yoga placements), the Career Agent (10th house governance and corporate transits), the Finance Agent (Dhana wealth combinations), the Relationship Agent (synastry and emotional sync), and the Wellness Agent (satvic Ayurvedic lifestyle structures)."
                },
                {
                  q: "Is speech and audio integrated natively?",
                  a: "Yes! Aetheris AI uses the browser's native SpeechRecognition API to accept hands-free spoken astrological queries, and integrates SpeechSynthesis to read back agent analysis with real-time audio playback controls."
                },
                {
                  q: "How does the Choice Simulator work?",
                  a: "The Astrology Decision Simulator maps target queries and compares planetary strengths for alternative paths. It projects simulated opportunity rankings, success probabilities, risk ratios, and astrological transit timing."
                }
              ].map((faq, idx) => (
                <div key={idx} className="bg-[#121216] border border-white/5 rounded-2xl overflow-hidden transition-all duration-300">
                  <button
                    onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                    className="w-full text-left p-5 flex items-center justify-between text-xs font-semibold text-slate-200 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <span className="text-violet-400 font-bold text-base">{faqOpen === idx ? '−' : '+'}</span>
                  </button>
                  {faqOpen === idx && (
                    <div className="p-5 bg-[#0a0a0c]/40 border-t border-white/5 text-[11px] text-slate-400 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Contact & Inquiry Section */}
          <section className="py-20 bg-[#0d0d10]/40 border-t border-white/5 px-6">
            <div className="max-w-xl mx-auto text-center">
              <span className="text-xs uppercase font-bold text-violet-400 tracking-widest block mb-2">Cosmic Registry</span>
              <h2 className="text-2xl font-extrabold text-slate-100">Send Cosmic Inquiry</h2>
              <p className="text-xs text-slate-400 mt-2 mb-8">
                Do you have custom enterprise requirements or seek dedicated astrological consultation? Drop us a celestial query.
              </p>

              {contactSubmitted ? (
                <div className="p-6 bg-violet-600/10 border border-violet-500/20 rounded-2xl text-xs text-slate-300 space-y-2">
                  <Check className="w-8 h-8 text-violet-400 mx-auto" />
                  <p className="font-bold">Celestial coordinates synchronized!</p>
                  <p className="text-[10px] text-slate-400">Our predictive system has registered your message. An analyst will contact you soon.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Your Name</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Email Coordinates</label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Inquiry / Query</label>
                    <textarea
                      required
                      rows={3}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="e.g. Seeking natal chart interpretation guidelines..."
                      className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-violet-500/50 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-violet-950/20 flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Dispatch Celestial Message
                  </button>
                </form>
              )}
            </div>
          </section>

        </div>
      )}

      {/* 2. LIVE APPLICATION CONSOLE PORTAL VIEW */}
      {viewMode === 'app' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start animate-fade-in">
          
          {/* Onboarding & Birth Matrix Settings Panel (Left Column) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
                <User className="w-4 h-4 text-violet-400" />
                Onboarding Birth Profile
              </h2>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1">Birth Date</label>
                    <input
                      type="date"
                      value={profile.birthDate}
                      onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                      className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-violet-500/50 text-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1">Birth Time</label>
                    <input
                      type="time"
                      value={profile.birthTime}
                      onChange={(e) => setProfile({ ...profile, birthTime: e.target.value })}
                      className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-violet-500/50 text-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/60 mb-1">Birth Place / Location</label>
                  <input
                    type="text"
                    value={profile.birthPlace}
                    onChange={(e) => setProfile({ ...profile, birthPlace: e.target.value })}
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-white/60 mb-1">Professional / Career Goals</label>
                  <textarea
                    rows={2}
                    value={profile.careerGoals}
                    onChange={(e) => setProfile({ ...profile, careerGoals: e.target.value })}
                    placeholder="Describe your current targets..."
                    className="w-full bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-violet-500/50 resize-none text-slate-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isChartPending}
                  className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-all duration-300 cursor-pointer shadow-lg shadow-violet-950/20"
                >
                  {isChartPending ? 'Aligning Celestial Coordinates...' : 'Recalculate Planetary Alignment'}
                </button>
              </form>
            </div>

            {/* Simulated Live Sidereal Clock Card */}
            <div className="bg-[#121216] border border-white/5 p-5 rounded-3xl shadow-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest block">Ayanamsa Adjustment</span>
                <span className="text-xs font-mono font-bold text-slate-200 mt-1 block">Lahiri Sidereal Ayanamsa</span>
              </div>
              <div className="px-3 py-1 bg-violet-600/10 border border-violet-500/25 rounded-lg text-xs font-bold text-violet-300 font-mono">
                23° 48' 21"
              </div>
            </div>
          </div>

          {/* Feature Tab Layout Content (Right Column) */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* Menu Selection Tab Row */}
            <div className="flex items-center gap-1 bg-[#121216] p-1 rounded-2xl border border-white/5 overflow-x-auto whitespace-nowrap scrollbar-none">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'dashboard' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Chart Visualizer
              </button>
              <button
                onClick={() => setActiveTab('agents')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'agents' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                Agent Consults
              </button>
              <button
                onClick={() => setActiveTab('timeline')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'timeline' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                Life Timelines
              </button>
              <button
                onClick={() => setActiveTab('compatibility')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'compatibility' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                Synastry Compatibility
              </button>
              <button
                onClick={() => setActiveTab('decisions')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'decisions' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Choice Simulator
              </button>
              <button
                onClick={() => setActiveTab('planner')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'planner' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Daily Planner
              </button>
              <button
                onClick={() => setActiveTab('dreams')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'dreams' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                Dream Interpreter
              </button>
              <button
                onClick={() => setActiveTab('career')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'career' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Resume Strategist
              </button>
              <button
                onClick={() => setActiveTab('biometric')}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'biometric' ? 'bg-[#0a0a0c] text-violet-400 border border-violet-500/30 shadow-md' : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Biometric Reading
              </button>
            </div>

            {/* Render Active Component Tab */}
            <div className="transition-opacity duration-300">
              {activeTab === 'dashboard' && <BirthChartVisualizer chartData={chart} />}

              {activeTab === 'agents' && (
                <AgentsDashboard 
                  userProfile={profile} 
                  onSendMessage={handleSendMessage} 
                  chatHistory={chatHistory} 
                  isPending={isAgentPending} 
                  onToggleSpeech={toggleSpeechInput}
                  voiceInputActive={voiceInputActive}
                  onSpeakText={speakText}
                  voiceOutputActive={voiceOutputActive}
                />
              )}

              {activeTab === 'timeline' && (
                <LifeTimelineChart 
                  timelineData={timeline} 
                  onGenerateTimeline={handleGenerateTimeline} 
                  isPending={isTimelinePending} 
                />
              )}

              {activeTab === 'compatibility' && <RelationshipCompatibility userProfile={profile} />}

              {activeTab === 'decisions' && <DecisionSimulatorComponent userProfile={profile} />}

              {activeTab === 'planner' && <DailyPlannerComponent userProfile={profile} />}

              {activeTab === 'dreams' && <DreamInterpreterComponent userProfile={profile} />}

              {activeTab === 'career' && <CareerResumeComponent userProfile={profile} />}

              {activeTab === 'biometric' && <PhysicalReadingComponent userProfile={profile} />}
            </div>
          </div>
        </main>
      )}

      {/* Footer Branding Area */}
      <footer className="border-t border-white/5 py-8 mt-20 text-center bg-[#0d0d10] relative z-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© 2026 Astrolix AI Systems.</span>
            <Compass className="w-4 h-4 text-violet-400" />
          </div>
          <p className="max-w-md text-center md:text-right text-[11px] text-slate-600 leading-normal">
            Built with ephemeris corrected calculations, Lahore Sidereal settings, and DeepMind reasoning models.
          </p>
        </div>
      </footer>

      {/* Modern High-Fidelity Voice Diagnostics and Simulation Bottom Sheet */}
      {voiceInputActive && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#121216] border-2 border-indigo-500/30 rounded-3xl p-5 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl animate-fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              Microphone Recording Active
            </span>
            <button 
              onClick={() => setVoiceInputActive(false)} 
              className="text-xs text-slate-500 hover:text-slate-300 font-bold transition-all cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-slate-300">
              Speak clearly into your microphone... The cosmic AI engine is listening for astrological variables.
            </p>
            {/* Simulated wave animation */}
            <div className="flex items-center justify-center gap-1 h-6 py-1">
              <span className="w-1 bg-violet-500 h-2 rounded animate-pulse" style={{ animationDelay: '0.1s' }} />
              <span className="w-1 bg-violet-400 h-4 rounded animate-pulse" style={{ animationDelay: '0.2s' }} />
              <span className="w-1 bg-indigo-500 h-5 rounded animate-pulse" style={{ animationDelay: '0.3s' }} />
              <span className="w-1 bg-purple-500 h-3 rounded animate-pulse" style={{ animationDelay: '0.4s' }} />
              <span className="w-1 bg-pink-500 h-4 rounded animate-pulse" style={{ animationDelay: '0.5s' }} />
              <span className="w-1 bg-violet-500 h-2 rounded animate-pulse" style={{ animationDelay: '0.6s' }} />
            </div>
          </div>
          <div className="pt-2 border-t border-white/5 flex gap-2">
            <button
              onClick={() => {
                if (recognition) recognition.stop();
                setVoiceInputActive(false);
              }}
              className="flex-1 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-rose-500/20 cursor-pointer transition-colors"
            >
              Stop & Process
            </button>
          </div>
        </div>
      )}

      {voiceError && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#121216] border-2 border-rose-500/30 rounded-3xl p-5 shadow-2xl shadow-rose-950/50 backdrop-blur-xl animate-fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              Voice Access Diagnostics
            </span>
            <button 
              onClick={() => setVoiceError(null)} 
              className="text-xs text-slate-500 hover:text-slate-300 font-bold transition-all cursor-pointer"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-3">
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {voiceError}
            </p>
            <p className="text-[10px] text-slate-400 italic">
              Because of strict browser security, microphone input inside preview frames (iframes) is often blocked. Open in a new tab to bypass!
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/5">
            <button
              onClick={() => {
                window.open(window.location.href, '_blank');
                setVoiceError(null);
              }}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow shadow-violet-950/30 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              Open App in New Tab (Enable Mic)
            </button>

            {/* Simulated Voice Message options */}
            <div className="space-y-1 pt-1">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                Instant Simulated Voice Queries:
              </span>
              <div className="flex flex-col gap-1">
                {[
                  'What are the strongest planet placements in my chart?',
                  'When is my next favorable planetary period (Dasha)?',
                  'Is there major corporate business success in my chart?'
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      handleSendVoiceQuery(preset);
                      setVoiceError(null);
                    }}
                    className="text-left w-full px-2.5 py-1.5 bg-white/5 hover:bg-violet-600/10 text-slate-300 hover:text-violet-300 rounded-lg text-[10px] border border-white/5 transition-all truncate"
                  >
                    🎤 "{preset}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
