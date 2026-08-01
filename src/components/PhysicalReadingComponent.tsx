/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, DragEvent, ChangeEvent, useEffect } from 'react';
import { PhysicalReadingResult, UserProfile } from '../types';
import { Sparkles, Upload, FileImage, ShieldAlert, Check, HelpCircle, AlertCircle } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

// Low-resolution sample placeholder base64 images so users can try it immediately without uploading a file
const SAMPLE_PALM_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAACXBIWXMAAAsTAAALEwEAmpwYAAABy0lEQVR4nO2dP0vDQBiH373SStXatbUIdbCDOujmH+gX8BPp4CCoIE7+AH6FgoP7XF1ExEEcREEd7OAg6CAOLpIIDrZpbWub5Iq8OqSGaUia/M4f770Nl0De3OQ993pJAoFAIBByRFFVdf10LUnSTP/4PQAAnu77I8fxdP8EACCZTFoAsF9VVSfN930vHwAI08LhsC6bYh6vH69b/OExHwDAWnscbZ7G68freXl/vN/6NfB038pEoxGqqqf7+yD4+D78f8v7Uf8pQghCCNPMK0YIIQghBCGEIIQQQghCCCGEME0QQghBCKEMIYQghBCMEMA0QAghCCGEIIQQghBCmH783jA6yHscXgZ53g97p16P2Y/ZjZkt6mF5f+b7fT6An86bQZ8X5C06yEIIYboZgBBCmGYWIIQQghBCMEMA0wAhhCCEEIIQQghBCNE0IYRpwT9TzOP9vG7xx8N9M98DABCHvEInmYf7g2v69/M1BwDgnW7pIAsAACZpXqGTuM7r+fA+L8jzfV5eM08GfU4IIYQQphVCCKEMIYQghBCmEUMIQQghBCGEIIQQQgghhBCmEUIIMww8m8/j+34fAEDfTidpXuP7vhfkeT+Y9/gAh6Z6f/47DVkAAAAASUVORK5CYII=";
const SAMPLE_FACE_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAACXBIWXMAAAsTAAALEwEAmpwYAAACvElEQVR4nO2dsU7DMBCGPxVShh6YoGBmD8HGA3gXvAsPwS6YgZkhWHiAxcZAsDEwQYFpT1XqVFFbV+fYLsc56X0SIsXJn/N9vovjpAIAAAAALbOq6uXzsU7T9OfZ630WfD60+2t9W1XVo/v2IeE9Y96gZ7b6/7+7+zFv0NvebO6pquqfPv8S2g+OOWK69+t69+N+63tMv4X3jP3Z+f0P07pA79Uf3uSjT/vF9C6YMeL2434p+Cid/wMAuEnzYF7GPHD/GvNmv2VzjwAArGZ5MC80j9vPmH8Z6gEAeLpP7RvmK8zPzv+A+dD8y3Xp0/f4/G/Xf0pIn/aP+uM+Zf71zvsAAKyT+qM++Ue7X9Qf9fkf33+MeULf8Wj3p9f7+pW/9/757pW/N3sFAPCG9v0v0X4x3Xp8/9Xuz7O+mBf7z87b8f0VAMAq1K69mB+mz1nv2/X49/U+8xO9bX9uPr/vvevv03vMv9g799X0Kfv50f/7Yv/M7D5F3T7Vrf9+7f9S6f4X07ZAn9Uf09916+/T+T9h/gMAgM6g9mPewfyXznvC/K+e1ePPrp99Vp/Y92Zp/+N99lndM/sc++Z069n64pjsv6B3Wv8p0e9bL+rUu6g36P2gT/uD/gG9N9P9O9p/Qd/y9vN2vI92/Y3pPZp+v71XNHeY1+hn6t/Rzz/pD6fXj9Y+Zbeedp4S0fN/2uR2Y96g3u9gT9E8R/ve9P5I/89+Mff77X73pPeu7xH2VvF5T0VvHfcBAFhG/0Lp8/D9bV6g/bX7BfO4fSndP/qenT8AAMA66I/V6pbeo90vWb/Wbexb+m9X+9y/UOn7pUT6Xv3b/q37Uupf6LveP5n/p8wX0/4LAAD+N38AmP0Y3tT+3/MAAAAASUVORK5CYII=";

export default function PhysicalReadingComponent({ userProfile }: Props) {
  const [readingType, setReadingType] = useState<'palm' | 'face'>('palm');
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<PhysicalReadingResult | null>(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [historyEntries, setHistoryEntries] = useState<any[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsHistoryLoading(true);
    try {
      const response = await fetch('/api/reading-history');
      const data = await response.json();
      setHistoryEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Unable to load reading history.', err);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const serializeEntry = (entry: any) => ({
    ...entry,
    exportedAt: new Date().toISOString()
  });

  const downloadPayload = (payload: any, fileName: string) => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload = (payload: any, title: string) => {
    downloadPayload(payload, `${title.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`);
    setSuccessMsg('Reading report downloaded successfully.');
  };

  const handleShare = async (payload: any, title: string) => {
    const summary = payload?.summary || payload?.overallInsight || 'My astrology reading summary';
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: summary
        });
        setSuccessMsg('Reading shared successfully.');
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
        setSuccessMsg('Reading summary copied to clipboard.');
      } else {
        setError('Sharing is not supported in this browser.');
      }
    } catch {
      setError('Sharing was cancelled or unavailable.');
    }
  };

  // Parse file helper
  const handleFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    setError('');
    setSuccessMsg('Image loaded successfully.');

    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      setImagePreview(resultStr);
      // Strip base64 metadata headers
      const base64Data = resultStr.split(',')[1];
      setImageBase64(base64Data);
    };
    reader.readAsDataURL(file);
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
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const selectSample = (type: 'palm' | 'face') => {
    setReadingType(type);
    setError('');
    if (type === 'palm') {
      setImagePreview(`data:image/png;base64,${SAMPLE_PALM_BASE64}`);
      setImageBase64(SAMPLE_PALM_BASE64);
      setMimeType('image/png');
      setSuccessMsg('Loaded high-fidelity palm study sample.');
    } else {
      setImagePreview(`data:image/png;base64,${SAMPLE_FACE_BASE64}`);
      setImageBase64(SAMPLE_FACE_BASE64);
      setMimeType('image/png');
      setSuccessMsg('Loaded high-fidelity physiognomy study sample.');
    }
  };

  const triggerReading = async () => {
    if (!imageBase64) {
      setError('Please upload an image or load a study sample first.');
      return;
    }
    setError('');
    setIsPending(true);
    setResult(null);

    try {
      const response = await fetch('/api/analyze-reading', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    imageBase64,
    mimeType,
    readingType,
    userProfile,
  }),
});

console.log("Status:", response.status);

const data = await response.json();

console.log("Status:", response.status);
console.log("Response:", data);

if (!response.ok) {
  setError(data.error || JSON.stringify(data));
  return;
}

console.log("Response:", data);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
        try {
          const saveResponse = await fetch('/api/reading-history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              readingType,
              result: data,
              userProfile
            })
          });

          if (saveResponse.ok) {
            const savedEntry = await saveResponse.json();
            setHistoryEntries((prev) => [savedEntry, ...prev].slice(0, 8));
            setSuccessMsg('Reading completed and saved to your history.');
          }
        } catch (storeErr) {
          console.error('Could not save reading to history.', storeErr);
        }
      }
    } catch (err) {
      setError('Error communicating with the biometric analysis backend.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div id="biometric-reading-section" className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Vedic Hastarekha & Samudrika Shastra
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Multimodal AI analysis of palm mounts (Hastarekha) and facial topography (Samudrika Shastra) combined with your personal birth placements.
          </p>
        </div>

        {/* Type Selector */}
        <div className="flex bg-[#0a0a0c] p-1 rounded-xl border border-white/5 self-start md:self-auto">
          <button
            onClick={() => { setReadingType('palm'); if (imagePreview?.includes(SAMPLE_FACE_BASE64)) selectSample('palm'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              readingType === 'palm'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Palmistry (Hastarekha)
          </button>
          <button
            onClick={() => { setReadingType('face'); if (imagePreview?.includes(SAMPLE_PALM_BASE64)) selectSample('face'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              readingType === 'face'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Face Reading (Samudrika)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Control Column: Upload, Preview and Action */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
              Biometric Visual Input
            </h3>

            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[180px] relative overflow-hidden ${
                dragActive
                  ? 'border-violet-500 bg-violet-950/10'
                  : imagePreview
                  ? 'border-emerald-500/30 bg-[#121216]'
                  : 'border-white/10 hover:border-white/20 bg-[#121216]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleChange}
              />

              {imagePreview ? (
                <div className="w-full flex flex-col items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Uploaded preview"
                    className="max-h-[150px] object-contain rounded-lg border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Loaded (Click to replace)
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-white/5 rounded-full text-slate-400">
                    <Upload className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-300">
                      Drag & drop your {readingType === 'palm' ? 'palm' : 'face'} photo here
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      or click to browse local files (JPG, PNG, WEBP)
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Sample Selector */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Don't have an image? Try our high-quality study samples:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => selectSample('palm')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border text-[10px] font-medium transition-all cursor-pointer ${
                    readingType === 'palm' && imageBase64 === SAMPLE_PALM_BASE64
                      ? 'bg-violet-950/30 border-violet-500/50 text-violet-300'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  Palmistry Sample
                </button>
                <button
                  type="button"
                  onClick={() => selectSample('face')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border text-[10px] font-medium transition-all cursor-pointer ${
                    readingType === 'face' && imageBase64 === SAMPLE_FACE_BASE64
                      ? 'bg-violet-950/30 border-violet-500/50 text-violet-300'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  Face Sample
                </button>
              </div>
            </div>

            {/* Status alerts */}
            {successMsg && !error && (
              <p className="text-[10px] text-emerald-400 bg-emerald-950/10 border border-emerald-900/30 p-2 rounded-lg flex items-center gap-1.5">
                <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" /> {successMsg}
              </p>
            )}

            {error && (
              <p className="text-[10px] text-rose-400 bg-rose-950/20 border border-rose-900/30 p-2 rounded-lg flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3 text-rose-400 flex-shrink-0" /> {error}
              </p>
            )}

            {/* Action Trigger button */}
            <button
              onClick={triggerReading}
              disabled={isPending || !imageBase64}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                isPending
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : imageBase64
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white shadow-violet-950/30'
                  : 'bg-slate-800/50 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                  Synthesizing Physical Markings...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Initiate {readingType === 'palm' ? 'Palm' : 'Face'} Reading
                </>
              )}
            </button>
          </div>

          {/* Privacy note */}
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Privacy & Integrity Note</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                Images are analyzed in-memory on our secure servers using official Google Gemini API channels and are never saved or sold.
              </p>
            </div>
          </div>
        </div>

        {/* Right Output Column: Results */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          {result ? (
            <div className="space-y-6 animate-fade-in">
              {/* Overall Insight */}
              <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                    Overall Metaphysical Analysis
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                    {result.readingType === 'palm' ? 'Hastarekha Shastra' : 'Samudrika Shastra'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(serializeEntry({
                      readingType: result.readingType,
                      summary: result.overallInsight,
                      astrologicalResonance: result.astrologicalResonance,
                      remedies: result.remedies,
                      landmarks: result.landmarks,
                      planetaryAlignments: result.planetaryAlignments
                    }), 'Reading Report')}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    Download report
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(serializeEntry({
                      readingType: result.readingType,
                      summary: result.overallInsight,
                      astrologicalResonance: result.astrologicalResonance
                    }), 'Astrology Reading')}
                    className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-[10px] font-semibold text-violet-200 transition hover:bg-violet-500/20"
                  >
                    Share summary
                  </button>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.overallInsight}
                </p>
              </div>

              {/* Planetary Alignment ratings */}
              <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl space-y-4">
                <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest border-b border-white/5 pb-2">
                  Planetary Energy Levels (Mounts / Zones)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.planetaryAlignments?.map((alignment, i) => (
                    <div key={i} className="bg-[#121216]/50 p-3 rounded-xl border border-white/5 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-300">{alignment.planet}</span>
                        <span className="text-[10px] font-bold text-indigo-400">{alignment.rating}%</span>
                      </div>
                      <div className="w-full bg-[#0a0a0c] h-1.5 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full transition-all duration-1000"
                          style={{ width: `${alignment.rating}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        {alignment.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Landmarks list */}
              <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl space-y-4">
                <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest border-b border-white/5 pb-2">
                  Structural Landscaping Detected
                </h4>
                <div className="space-y-3">
                  {result.landmarks?.map((landmark, i) => (
                    <div key={i} className="p-3.5 bg-[#121216]/50 border border-white/5 rounded-xl space-y-1.5 hover:border-violet-500/20 transition-all">
                      <span className="text-xs font-bold text-indigo-300 block">{landmark.name}</span>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-[10px] mt-1 leading-normal">
                        <div className="md:col-span-5 text-slate-400">
                          <strong className="text-slate-300">Observation:</strong> {landmark.observation}
                        </div>
                        <div className="md:col-span-7 text-slate-300 border-l border-white/5 md:pl-3">
                          <strong className="text-slate-300">Interpretation:</strong> {landmark.interpretation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                    Saved Palm / Face History
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {isHistoryLoading ? 'Loading…' : `${historyEntries.length} saved`}
                  </span>
                </div>

                {historyEntries.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Your personal reading history will appear here after each analysis so you can revisit or share it later.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {historyEntries.map((entry) => (
                      <div key={entry.id} className="rounded-xl border border-white/10 bg-[#121216]/70 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-slate-200">
                              {entry.readingType === 'palm' ? 'Palm Reading' : 'Face Reading'}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-1">
                              {new Date(entry.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleDownload(serializeEntry(entry), 'Reading History')}
                              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-slate-200"
                            >
                              Download
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShare(serializeEntry(entry), 'Astrology Reading')}
                              className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-[10px] font-medium text-violet-200"
                            >
                              Share
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                          {entry.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Astrological Resonance with birth chart if applicable */}
              {result.astrologicalResonance && (
                <div className="bg-[#0a0a0c] border border-violet-500/20 p-5 rounded-2xl space-y-2 shadow-md shadow-violet-950/10">
                  <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Astro-Chart Integration
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {result.astrologicalResonance}
                  </p>
                </div>
              )}

              {/* Remedial protocols */}
              <div className="bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl space-y-3">
                <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest border-b border-white/5 pb-2">
                  Satvic Remedial Protocols
                </h4>
                <ul className="space-y-2">
                  {result.remedies?.map((remedy, i) => (
  <li
    key={i}
    className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed"
  >
    <span className="text-indigo-400 font-bold mt-0.5">•</span>
    <span>{remedy}</span>
  </li>
))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[300px] text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl p-8">
              <FileImage className="w-12 h-12 text-slate-700 animate-pulse mb-3" />
              <h4 className="text-sm font-semibold text-slate-400">Awaiting Visual Input</h4>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed mt-2">
                Provide an image of your palm or face, or load one of our expert study samples to analyze markings and integrate your natal chart placements.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
