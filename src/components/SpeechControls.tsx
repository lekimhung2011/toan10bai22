import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2, Check, X } from 'lucide-react';
import { UI_STRINGS } from '../data/lessonData';
import {
  evaluatePronunciation,
  getEnglishVoice,
  isSpeechRecognitionSupported,
  richTextToSpeechSegments,
  speakSingle,
  stopSpeaking,
  type PronunciationResult,
} from '../lib/speech';

/* =====================================================================
   Segment-by-segment Audio Player for EN mode (Theory, Textbook, Quiz)
   ===================================================================== */
type ListenBarProps = {
  problemText?: string;
  solutionText?: string;
  problemLabel?: string;
  solutionLabel?: string;
  onActiveSolutionLine?: (idx: number | undefined) => void;
};

export const ListenControls: React.FC<ListenBarProps> = ({
  problemText,
  solutionText,
  problemLabel = 'Listen to problem',
  solutionLabel = 'Listen to solution',
  onActiveSolutionLine,
}) => {
  const [rate, setRate] = useState<0.8 | 1 | 1.2>(1);
  const [playingMode, setPlayingMode] = useState<'idle' | 'problem' | 'solution'>('idle');
  const [segIndex, setSegIndex] = useState(0);
  const [segTotal, setSegTotal] = useState(0);
  const cancelRef = useRef(false);

  useEffect(() => {
    return () => {
      cancelRef.current = true;
      stopSpeaking();
    };
  }, []);

  const stop = () => {
    cancelRef.current = true;
    stopSpeaking();
    setPlayingMode('idle');
    setSegIndex(0);
    setSegTotal(0);
    onActiveSolutionLine?.(undefined);
  };

  const playSegments = (text: string, mode: 'problem' | 'solution') => {
    stop();
    const segments = richTextToSpeechSegments(text);
    if (segments.length === 0) return;
    cancelRef.current = false;
    setPlayingMode(mode);
    setSegTotal(segments.length);

    let idx = 0;
    const next = () => {
      if (cancelRef.current || idx >= segments.length) {
        if (!cancelRef.current) {
          setPlayingMode('idle');
          onActiveSolutionLine?.(undefined);
        }
        return;
      }
      setSegIndex(idx);
      if (mode === 'solution') onActiveSolutionLine?.(idx);
      const utter = new SpeechSynthesisUtterance(segments[idx]);
      utter.lang = 'en-US';
      utter.rate = rate;
      const v = getEnglishVoice();
      if (v) utter.voice = v;
      utter.onend = () => {
        idx += 1;
        next();
      };
      utter.onerror = () => {
        if (!cancelRef.current) {
          setPlayingMode('idle');
          onActiveSolutionLine?.(undefined);
        }
      };
      window.speechSynthesis.speak(utter);
    };
    next();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {problemText && (
        <button
          type="button"
          onClick={() => (playingMode === 'problem' ? stop() : playSegments(problemText, 'problem'))}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
            playingMode === 'problem'
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          {problemLabel}
        </button>
      )}
      {solutionText && (
        <button
          type="button"
          onClick={() => (playingMode === 'solution' ? stop() : playSegments(solutionText, 'solution'))}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
            playingMode === 'solution'
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          {solutionLabel}
        </button>
      )}
      {playingMode !== 'idle' && (
        <button
          type="button"
          onClick={stop}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300 cursor-pointer"
        >
          <Square className="w-3 h-3 fill-current" />
          Stop
        </button>
      )}
      <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
        {([0.8, 1, 1.2] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRate(r)}
            className={`rounded px-2 py-1 text-[11px] font-mono tabular-nums cursor-pointer ${
              rate === r
                ? 'bg-white font-semibold text-sky-700 shadow-sm dark:bg-slate-900 dark:text-sky-300'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            {r}×
          </button>
        ))}
      </div>
      {playingMode !== 'idle' && segTotal > 1 && (
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {segIndex + 1}/{segTotal}
        </span>
      )}
    </div>
  );
};

/* =====================================================================
   Compact Listen + Mic Pronunciation Check (used in Glossary cards)
   ===================================================================== */
type SpeechPracticeRowProps = {
  targetText: string;
  rate?: number;
  listenLabel?: string;
  checkLabel?: string;
};

export const SpeechPracticeRow: React.FC<SpeechPracticeRowProps> = ({
  targetText,
  rate = 1,
  listenLabel = 'Listen',
  checkLabel = 'Read to check',
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const supported = isSpeechRecognitionSupported();

  const toggleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakSingle(targetText, rate, () => setSpeaking(false));
  };

  const toggleRecord = async () => {
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
      return;
    }
    setErrorMsg(null);
    setResult(null);

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((tr) => tr.stop());
      }
    } catch {
      setErrorMsg('Microphone permission denied. Please allow microphone access to check pronunciation.');
      return;
    }

    const w = window as unknown as Record<string, new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      start: () => void;
      stop: () => void;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
    }>;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg(UI_STRINGS.speechUnsupported.en);
      return;
    }

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;
    setRecording(true);

    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript ?? '';
      setResult(evaluatePronunciation(targetText, spoken));
      setRecording(false);
    };
    rec.onerror = (e) => {
      setRecording(false);
      if (e.error === 'not-allowed') {
        setErrorMsg('Microphone permission was denied.');
      } else {
        setErrorMsg('Could not hear clearly. Please try again.');
      }
    };
    rec.onend = () => setRecording(false);

    try {
      rec.start();
    } catch {
      setRecording(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={toggleListen}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
            speaking
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          {speaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
          {speaking ? 'Stop' : listenLabel}
        </button>

        {supported && (
          <button
            type="button"
            onClick={toggleRecord}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              recording
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60'
            }`}
          >
            <Mic className="w-4 h-4" />
            {recording ? 'Listening…' : checkLabel}
          </button>
        )}
      </div>

      {!supported && (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          {UI_STRINGS.speechUnsupported.en}
        </p>
      )}
      {errorMsg && (
        <p className="text-xs text-rose-700 dark:text-rose-300">{errorMsg}</p>
      )}

      {result && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5 dark:border-slate-700 dark:bg-slate-800/70">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {result.score >= 80 ? '✓ Great! ' : ''}
              <span className="font-mono tabular-nums">{result.score}%</span>
            </span>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-sky-700 underline dark:text-sky-300 cursor-pointer"
            >
              Try again
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.words.map((w, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-medium ${
                  w.ok
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200'
                }`}
              >
                {w.ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                {w.word}
              </span>
            ))}
          </div>
          <p className="text-slate-500 dark:text-slate-400 wrap-anywhere">
            You said: “{result.spoken}”
          </p>
        </div>
      )}
    </div>
  );
};
