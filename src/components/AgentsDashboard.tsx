/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Message, UserProfile } from '../types';
import { 
  Send, Sparkles, BookOpen, Brain, Heart, Compass, Briefcase, DollarSign, 
  Smile, Mic, MicOff, Volume2, HelpCircle
} from 'lucide-react';

interface Props {
  userProfile: UserProfile;
  onSendMessage: (text: string, agentName: string) => Promise<Message>;
  chatHistory: Message[];
  isPending: boolean;
  onToggleSpeech?: () => void;
  voiceInputActive?: boolean;
  onSpeakText?: (text: string) => void;
  voiceOutputActive?: boolean;
}

const AGENTS = [
  { name: 'Astrology Agent', display: 'Lagna & Planetary Chart', icon: Compass, color: 'text-amber-400', desc: 'Vedic chart placements, Lagna traits, and planetary balances' },
  { name: 'Career Agent', display: 'Career & Professional Yogas', icon: Briefcase, color: 'text-blue-400', desc: '10th house analysis, business strength, and career timings' },
  { name: 'Finance Agent', display: 'Wealth & Dhana Indicators', icon: DollarSign, color: 'text-emerald-400', desc: 'Dhana yogas, investment trends, and wealth expansion' },
  { name: 'Relationship Agent', display: 'Love & Nakshatra Bond', icon: Heart, color: 'text-rose-400', desc: 'Vedic compatibility, 7th house aspects, and remedies' },
  { name: 'Wellness Agent', display: 'Ayurveda & Energy Balance', icon: Brain, color: 'text-teal-400', desc: 'Satvic lifestyle routines and physical stamina transits' }
];
const AI_NAME = "Astrolix";

const SUGGESTIONS: Record<string, string[]> = {
  'Astrology Agent': [
    'What are the strongest planet placements in my chart?',
    'Explain the influence of my Ascendant (Lagna) sign.',
    'Do I have any powerful planetary combinations (Yogas)?'
  ],
  'Career Agent': [
    'What fields of career are most aligned with my 10th house?',
    'When is a favorable timing to seek a promotion or switch jobs?',
    'Which planets govern my professional communication style?'
  ],
  'Finance Agent': [
    'Does my chart indicate rich business success or corporate wealth?',
    'How should I approach long-term investments based on Saturn?',
    'Are there any periods of major financial breakthroughs?'
  ],
  'Relationship Agent': [
    'What qualities will my ideal life partner possess according to my 7th house?',
    'How can I handle emotional friction during difficult transits?',
    'What aspects rule my expression of affection?'
  ],
  'Wellness Agent': [
    'What lifestyle routines should I follow according to my Sun placement?',
    'How can I calm emotional overthinking and anxiety naturally?',
    'What Saturn-related disciplines will strengthen my overall stamina?'
  ]
};

// Simple inline helper to parse bold text **like this** and newlines into elegant paragraphs
const formatBold = (str: string) => {
  const parts = str.split(/(\*\*.*?\*\*)/);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-violet-300">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const renderFormattedText = (text: string) => {
  if (!text) return null;
  const paragraphs = text.split('\n\n');
  return paragraphs.map((para, pIdx) => {
    const isBulletList = para.trim().startsWith('- ') || para.trim().startsWith('* ');
    if (isBulletList) {
      const items = para.split(/\n[-*]\s+/).filter(item => item.trim());
      return (
        <ul key={pIdx} className="list-disc pl-5 space-y-1.5 my-2.5">
          {items.map((item, iIdx) => (
            <li key={iIdx} className="text-slate-300 text-[13px] leading-relaxed">
              {formatBold(item.replace(/^[-*]\s+/, ''))}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={pIdx} className="mb-2.5 last:mb-0 leading-relaxed text-slate-200 text-[13px]">
        {formatBold(para)}
      </p>
    );
  });
};

// Chat message bubble sub-component with collapsible astrology details
function ChatMessage({ msg, userProfile, onSpeakText }: { msg: Message; userProfile: UserProfile; onSpeakText?: (text: string) => void; key?: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const userInitial = userProfile.name ? userProfile.name[0].toUpperCase() : 'U';
  const isUser = msg.sender === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} w-full group`}>
      {/* Agent Avatar on Left */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600/25 to-indigo-600/25 border border-violet-500/30 flex items-center justify-center text-violet-400 relative shadow-inner shrink-0 mt-0.5">
          <Compass className="w-4 h-4 animate-spin-slow text-violet-400" />
          <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 border border-[#121216] animate-pulse" />
        </div>
      )}

      <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 leading-relaxed relative transition-all duration-300 ${
            isUser
              ? 'bg-gradient-to-br from-violet-600/15 via-indigo-600/15 to-purple-600/10 border border-violet-500/20 text-slate-100 rounded-tr-none shadow-md shadow-violet-950/5'
              : 'bg-[#0f0f13] border border-white/5 text-slate-200 rounded-tl-none shadow-xl'
          }`}
        >
          {/* Action buttons on hover for agent responses */}
          {!isUser && onSpeakText && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onSpeakText(msg.text)}
                className="p-1 rounded-md bg-[#07070a]/95 hover:bg-violet-600/20 border border-white/5 hover:border-violet-500/30 text-slate-400 hover:text-violet-300 cursor-pointer flex items-center gap-1 text-[9px] font-bold transition-all"
                title="Speak response aloud"
              >
                <Volume2 className="w-3 h-3 text-violet-400" />
                <span>Listen</span>
              </button>
            </div>
          )}

          <div className={`${!isUser && onSpeakText ? 'pr-12' : ''}`}>
            {renderFormattedText(msg.text)}
          </div>

          {/* Collapsible Celestial Alignments & Vedic Details */}
          {!isUser && msg.agentDetails && (
            <div className="mt-3 pt-2.5 border-t border-white/5">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[10px] font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1.5 transition-colors cursor-pointer outline-none select-none uppercase tracking-wider"
              >
                <Sparkles className={`w-3 h-3 transition-transform duration-300 ${isExpanded ? 'rotate-45 text-amber-400' : ''}`} />
                <span>{isExpanded ? 'Hide Chart Diagnostics' : 'View Chart Diagnostics & Remedies'}</span>
              </button>

              <>
                {isExpanded && (
                  <div className="overflow-hidden space-y-3.5 mt-3 pt-2.5 border-t border-white/5">
                    {/* Emotion detection feedback */}
                    {msg.agentDetails.emotionDetected && (
                      <div className="flex items-start gap-2 text-[11px] bg-violet-950/20 border border-violet-500/10 p-2.5 rounded-xl text-violet-300">
                        <Smile className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-200">Compassionate Mirror</p>
                          <p className="text-slate-400 mt-0.5 leading-normal text-[10.5px]">
                            Detected <strong className="text-violet-300">{msg.agentDetails.emotionDetected.mood}</strong> ({msg.agentDetails.emotionDetected.intensity}). Tone adjusted to be {msg.agentDetails.emotionDetected.tonalAdjustment}.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Confidence score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400 font-medium uppercase tracking-wider">Planetary Alignment Match</span>
                        <span className="text-violet-300 font-bold">{msg.agentDetails.confidenceScore}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#07070a] rounded-full overflow-hidden border border-white/5">
                        <div
                          style={{ width: `${msg.agentDetails.confidenceScore}%` }}
                          className="h-full bg-gradient-to-r from-violet-500 via-indigo-500 to-amber-400 rounded-full"
                        />
                      </div>
                    </div>

                    {/* Custom Remedies / Recs */}
                    {msg.agentDetails.recommendations && msg.agentDetails.recommendations.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-violet-400 uppercase tracking-wider block">Astrological Remedial Action:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {msg.agentDetails.recommendations.map((rec, idx) => (
                            <div key={idx} className="text-[11px] text-slate-300 p-2 bg-[#07070a] border border-white/5 rounded-xl flex items-start gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                              <span className="leading-relaxed">{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Explainable AI Citations */}
                    {msg.agentDetails.citations && msg.agentDetails.citations.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> Classical Vedic Sutras Found
                        </span>
                        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                          {msg.agentDetails.citations.map((cit, idx) => (
                            <div key={idx} className="p-2.5 bg-[#07070a] border border-white/5 rounded-xl">
                              <div className="flex items-center justify-between">
                                <p className="text-[11px] font-semibold text-amber-400">{cit.source}</p>
                                {cit.relevance && (
                                  <span className="text-[9px] bg-amber-400/10 text-amber-400 border border-amber-400/20 px-1 py-0.2 rounded font-mono">
                                    {cit.relevance}% relevance
                                  </span>
                                )}
                              </div>
                              <p className="text-[10.5px] text-slate-400 mt-1 italic leading-relaxed">"{cit.text}"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <span className="text-[9px] text-slate-500 mt-1 px-1">
          {msg.timestamp}
        </span>
      </div>

      {/* User Avatar on Right */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 border border-violet-500/20 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-md">
          <span className="text-xs font-bold font-mono">{userInitial}</span>
        </div>
      )}
    </div>
  );
}

export default function AgentsDashboard({ userProfile, onSendMessage, chatHistory, isPending, onToggleSpeech, voiceInputActive, onSpeakText, voiceOutputActive }: Props) {
  const [activeAgent, setActiveAgent] = useState('Astrology Agent');
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleSend = async (text: string) => {
    if (!text.trim() || isPending) return;
    setInput('');
    await onSendMessage(text, activeAgent);
  };

  const currentHistory = chatHistory;

  // Auto scroll to bottom when history or pending state updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentHistory, isPending]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-stretch">
      
      

      {/* 2. Primary Astrological Chat Workspace */}
      <div className="lg:col-span-8 flex flex-col h-[600px] bg-[#121216]/80 border border-white/5 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md relative">
        
        {/* Chat Status Bar Header */}
        <div className="bg-[#0d0d10] px-5 py-3.5 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <span className="w-2 h-2 rounded-full bg-emerald-500 block animate-pulse" />
              <span className="absolute inset-0 rounded-full bg-emerald-500/50 block scale-150 animate-ping" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-violet-400 uppercase tracking-widest block leading-none">AAstrolix AI
Your personal astrology guide</span>
              <h4 className="text-xs font-bold text-slate-200 mt-1">
                {AGENTS.find(a => a.name === activeAgent)?.display || activeAgent}
              </h4>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#07070a] px-2.5 py-1 rounded-lg border border-white/5 font-mono text-[9px] text-slate-500">
            <Sparkles className="w-3 h-3 text-violet-400 animate-pulse" />
            <span>Vedic Engine Active</span>
          </div>
        </div>

        {/* Mobile-Friendly Top Selection Bar (Horizontal Scrolling Selector, Hidden on Desktop) */}
        <div className="lg:hidden border-b border-white/5 bg-[#0d0d10] px-4 py-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none shrink-0">
          {AGENTS.map((agent) => {
            const Icon = agent.icon;
            const isSelected = activeAgent === agent.name;
            return (
              <button
                key={agent.name}
                onClick={() => setActiveAgent(agent.name)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-violet-600/10 text-violet-400 border-violet-500/30 shadow-sm'
                    : 'bg-[#121216]/40 text-slate-400 border-white/5 hover:border-white/10'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${agent.color}`} />
                <span>{agent.display.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Active Conversation Message Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {currentHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto p-4">
              <div className="p-4 bg-gradient-to-br from-violet-600/10 to-indigo-600/10 rounded-full border border-violet-500/20 mb-3.5 animate-pulse">
                <Compass className="w-7 h-7 text-violet-400" />
              </div>
              <p className="text-xs font-bold text-slate-200 uppercase tracking-widest">Connect with celestial guide</p>
              <p className="text-[11.5px] text-slate-400 mt-1.5 leading-relaxed">
                Consult this specialized planetary advisor. Tap one of the predictive prompts below or type a custom question to analyze your Vedic chart coordinates.
              </p>
            </div>
          ) : (
            currentHistory.map((msg) => (
              <ChatMessage 
                key={msg.id} 
                msg={msg} 
                userProfile={userProfile} 
                onSpeakText={onSpeakText} 
              />
            ))
          )}

          {/* Pending Response Loading Indicator */}
          {isPending && (
            <div className="flex gap-3 justify-start w-full animate-pulse">
              <div className="w-8 h-8 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0 mt-0.5">
                <Compass className="w-3.5 h-3.5 animate-spin text-violet-400" />
              </div>
              <div className="bg-[#0f0f13] border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 text-slate-400 text-xs shadow-md">
                <div className="flex items-center gap-1.5">
                  <span>Synthesizing Vedic chart and transits</span>
                  <div className="flex gap-1 items-center ml-0.5">
                    <span className="w-1 h-1 rounded-full bg-violet-500 animate-bounce duration-1000" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce duration-1000" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 h-1 rounded-full bg-indigo-500 animate-bounce duration-1000" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Prompts Slider Bar */}
        <div className="px-5 py-2.5 bg-[#0d0d10]/95 border-t border-white/5 overflow-x-auto whitespace-nowrap flex gap-2 shrink-0 scrollbar-none">
          SUGGESTIONS[activeAgent]
  
        </div>

        {/* Message Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3.5 bg-[#0d0d10]/95 border-t border-white/5 flex items-center gap-2.5 shrink-0"
        >
          {onToggleSpeech && (
            <button
              type="button"
              onClick={onToggleSpeech}
              className={`p-2.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer shrink-0 ${
                voiceInputActive
                  ? 'bg-rose-500/20 border-rose-500/30 text-rose-400 animate-pulse'
                  : 'bg-[#0a0a0c] border-white/10 text-white/40 hover:text-white/70 hover:border-white/20'
              }`}
              title="Speak to AI"
            >
              {voiceInputActive ? <Mic className="w-4 h-4 animate-bounce" /> : <MicOff className="w-4 h-4" />}
            </button>
          )}

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about your celestial alignments...`}
            className="flex-1 bg-[#0a0a0c] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500/50 transition-colors placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isPending}
            className="p-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white rounded-xl transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer shadow-md shadow-violet-950/20 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
