import { useEffect, useRef, useState } from 'react';
import { parseVoiceEntry, type VoiceEntry } from '../piscool/voice';
import { MicIcon } from './icons';

// إدخال بالصوت: one tap, say the vehicle number and the weight in
// Egyptian Arabic («عربية 2435 فاضي 3860»), and the caller fills its
// fields from the parsed entry. Uses the browser's own speech
// recognition (ar-EG); where the browser or the app shell has no
// microphone access, the button says so plainly instead of failing
// silently.

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<{
      isFinal: boolean;
      0: { transcript: string };
    }>;
  }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

const recognitionCtor = (): (new () => SpeechRecognitionLike) | null => {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

interface VoiceButtonProps {
  label: string;
  ariaLabel?: string;
  hint: string;
  onEntry: (entry: VoiceEntry, transcript: string) => void;
  compact?: boolean;
}

const VoiceButton = ({ label, ariaLabel, hint, onEntry, compact = false }: VoiceButtonProps) => {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onEntryRef = useRef(onEntry);
  onEntryRef.current = onEntry;

  useEffect(() => () => {
    recognitionRef.current?.abort();
  }, []);

  const start = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setError('الإدخال بالصوت مش متاح على المتصفح ده. جرّب من كروم على الموبايل أو الكمبيوتر، أو اكتب الأرقام يدويًا.');
      return;
    }
    setError('');
    setHeard('');
    const recognition = new Ctor();
    recognition.lang = 'ar-EG';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result) continue;
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      if (interim) setHeard(interim);
      if (finalText.trim()) {
        setHeard(finalText.trim());
        onEntryRef.current(parseVoiceEntry(finalText), finalText.trim());
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('الميكروفون مش مسموح له هنا. اسمح بالميكروفون من إعدادات المتصفح أو التطبيق وجرّب تاني، أو اكتب الأرقام يدويًا.');
      } else if (event.error === 'no-speech') {
        setError('ما سمعتش حاجة. دوس الميكروفون وقول رقم العربية والوزن على طول.');
      } else if (event.error === 'audio-capture') {
        setError('مش لاقي ميكروفون على الجهاز ده.');
      } else if (event.error === 'network') {
        setError('خدمة الصوت محتاجة إنترنت ومش واصلة دلوقتي. جرّب تاني أو اكتب الأرقام يدويًا.');
      } else if (event.error !== 'aborted') {
        setError('حصلت مشكلة في الإدخال بالصوت، جرّب تاني أو اكتب الأرقام يدويًا.');
      }
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError('تعذّر تشغيل الميكروفون، جرّب تاني.');
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={start}
        aria-pressed={listening}
        aria-label={ariaLabel ?? label}
        className={`${compact ? 'min-h-[2.75rem] px-4 text-sm' : 'w-full min-h-[3.5rem] px-4 text-base'} flex items-center justify-center gap-2 font-bold rounded-md border-2 transition-colors ${listening ? 'border-red-600 bg-red-600 text-white' : 'border-green-600 bg-green-600 text-white hover:bg-green-700'}`}
      >
        <MicIcon className="w-6 h-6" />
        <span>{listening ? 'بيسمع… دوس تاني للإيقاف' : label}</span>
      </button>
      {!compact && <p className="text-sm text-slate-600 mt-2">{hint}</p>}
      {listening && (
        <p role="status" className="text-sm font-bold text-red-700 mt-2">
          قول دلوقتي… {heard && <span className="text-slate-700">سمعت: «{heard}»</span>}
        </p>
      )}
      {!listening && heard && !error && (
        <p role="status" className="text-sm text-slate-700 mt-2">سمعت: «{heard}»</p>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3 mt-2">
          {error}
        </p>
      )}
    </div>
  );
};

export default VoiceButton;
