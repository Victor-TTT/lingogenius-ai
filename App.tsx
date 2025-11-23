
import React, { useState, useRef, useEffect } from 'react';
import { generateWordStudyData, generateSpeechForText } from './services/geminiService';
import { decodeBase64, decodeAudioData, getAudioContext } from './services/audioUtils';
import { WordEntry, WordDetails } from './types';

// --- Icons ---
const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
  </svg>
);

const StopIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
  </svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
     <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const BookOpenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
  </svg>
);

// --- Components ---

const AudioButton = ({ text, size = 'normal', label }: { text: string, size?: 'small' | 'normal', label?: string }) => {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
      }
    };
  }, []);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current = null;
      }
      setPlaying(false);
      return;
    }

    setLoading(true);
    try {
      const ctx = getAudioContext();
      const base64 = await generateSpeechForText(text);
      const bytes = decodeBase64(base64);
      const audioBuffer = await decodeAudioData(bytes, ctx);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => {
        setPlaying(false);
        audioSourceRef.current = null;
      };

      source.start();
      audioSourceRef.current = source;
      setPlaying(true);
    } catch (err) {
      console.error("Audio playback failed", err);
    } finally {
      setLoading(false);
    }
  };

  const btnSize = size === 'small' ? 'w-8 h-8' : 'w-10 h-10';
  const iconSize = size === 'small' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <button
      onClick={handlePlay}
      disabled={loading}
      className={`flex items-center justify-center rounded-full transition-all duration-300 flex-shrink-0 ${btnSize} ${
        playing 
          ? 'bg-red-100 text-red-600 border border-red-200 animate-pulse' 
          : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200'
      } ${loading ? 'opacity-70 cursor-wait' : ''}`}
      title="Play Audio"
    >
      {loading ? (
        <div className={`${iconSize} border-2 border-indigo-600 border-t-transparent rounded-full animate-spin`} />
      ) : playing ? (
        <div className={iconSize}><StopIcon /></div>
      ) : (
        <div className={iconSize}><PlayIcon /></div>
      )}
      {label && <span className="ml-2 text-sm font-medium">{label}</span>}
    </button>
  );
};

// --- Main App ---

export default function App() {
  const [inputMode, setInputMode] = useState(true);
  const [rawInput, setRawInput] = useState('');
  const [words, setWords] = useState<WordEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Automatically fetch data for current word if not present
  useEffect(() => {
    if (!inputMode && words.length > 0) {
      const currentWord = words[currentIndex];
      if (!currentWord.data && !currentWord.loading && !currentWord.error) {
        fetchWordData(currentWord.id, currentWord.rawWord);
      }
    }
  }, [currentIndex, inputMode, words]);

  const handleStartLearning = () => {
    const splitWords = rawInput
      .split(/[\n,;]+/)
      .map(w => w.trim())
      .filter(w => w.length > 0);

    if (splitWords.length === 0) return;

    const entries: WordEntry[] = splitWords.map(w => ({
      id: crypto.randomUUID(),
      rawWord: w,
      loading: false,
    }));

    setWords(entries);
    setCurrentIndex(0);
    setInputMode(false);
  };

  const fetchWordData = async (id: string, rawWord: string) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, loading: true } : w));
    try {
      const data = await generateWordStudyData(rawWord);
      setWords(prev => prev.map(w => w.id === id ? { ...w, loading: false, data } : w));
    } catch (err) {
      setWords(prev => prev.map(w => w.id === id ? { ...w, loading: false, error: "Failed to load." } : w));
    }
  };

  const handleReset = () => {
    setInputMode(true);
    setWords([]);
    setRawInput('');
    setCurrentIndex(0);
  };

  const goNext = () => {
    if (currentIndex < words.length - 1) setCurrentIndex(c => c + 1);
  };

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex(c => c - 1);
  };

  // --- View: Input Mode ---
  if (inputMode) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
             <div className="bg-primary p-2 rounded-lg text-white">
                <BookOpenIcon />
             </div>
             <h1 className="text-3xl font-bold text-slate-900">LingoGenius Setup</h1>
          </div>
          
          <p className="text-slate-600 mb-4">
            Enter the words you want to master today. Separate them with commas or new lines.
          </p>

          <textarea 
            className="w-full h-64 p-4 rounded-xl border-2 border-slate-200 focus:border-primary focus:ring-0 transition-all text-lg resize-none mb-6"
            placeholder={`ambitious\nresilient\npragmatic\n...`}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
          />

          <button 
            onClick={handleStartLearning}
            disabled={!rawInput.trim()}
            className="w-full py-4 bg-primary hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-lg font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.01] active:scale-[0.99]"
          >
            Start Learning Session
          </button>
        </div>
      </div>
    );
  }

  // --- View: Learning Mode ---
  const currentEntry = words[currentIndex];
  const progressPercentage = ((currentIndex + 1) / words.length) * 100;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col h-screen overflow-hidden">
      
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 flex-shrink-0 z-10">
        <div className="flex items-center gap-2 font-bold text-slate-700">
           <BookOpenIcon />
           <span>Session Progress</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-500">
             Word {currentIndex + 1} of {words.length}
          </span>
          <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <button onClick={handleReset} className="text-sm text-red-500 hover:text-red-600 font-medium ml-4">
            End Session
          </button>
        </div>
      </header>

      {/* Main Content Scrollable */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-8 pb-20">

          {/* Navigation Controls (Mobile Top) */}
          <div className="flex justify-between items-center md:hidden">
             <button onClick={goPrev} disabled={currentIndex === 0} className="p-2 bg-white rounded-full shadow disabled:opacity-30">
               <ChevronLeftIcon />
             </button>
             <span className="font-bold text-slate-700">{currentEntry.rawWord}</span>
             <button onClick={goNext} disabled={currentIndex === words.length - 1} className="p-2 bg-white rounded-full shadow disabled:opacity-30">
               <ChevronRightIcon />
             </button>
          </div>

          {currentEntry.loading ? (
            <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[400px] animate-pulse">
               <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500 mb-6 animate-bounce">
                 <SparklesIcon />
               </div>
               <h3 className="text-xl font-medium text-slate-400">Consulting AI Teacher...</h3>
               <p className="text-slate-400 text-sm mt-2">Analyzing "{currentEntry.rawWord}"</p>
            </div>
          ) : currentEntry.error ? (
            <div className="bg-white rounded-3xl p-12 shadow-sm border border-red-100 text-center">
              <p className="text-red-500 mb-4">Failed to load word data.</p>
              <button 
                onClick={() => fetchWordData(currentEntry.id, currentEntry.rawWord)}
                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          ) : currentEntry.data ? (
            <>
              {/* Word Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Word Header */}
                <div className="bg-gradient-to-br from-indigo-50 to-white p-8 border-b border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-3">
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900">{currentEntry.data.word}</h1>
                        <span className="text-lg text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded">{currentEntry.data.phonetic}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold uppercase tracking-wide">
                          {currentEntry.data.partOfSpeech}
                        </span>
                        <h2 className="text-xl text-slate-700 font-medium">{currentEntry.data.chineseDefinition}</h2>
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0">
                       {/* Plays: Word + Definition + Mnemonic */}
                       <div className="flex flex-col items-center gap-1">
                          <AudioButton 
                            text={`${currentEntry.data.word}. ${currentEntry.data.partOfSpeech}. ${currentEntry.data.chineseDefinition}. Memory aid: ${currentEntry.data.mnemonic}`} 
                          />
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wide">Read All</span>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Deep Dive Info */}
                <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                  <div className="p-6">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Etymology / Roots</h3>
                    <p className="text-slate-700 leading-relaxed">{currentEntry.data.etymology}</p>
                  </div>
                  <div className="p-6 bg-amber-50/30">
                    <h3 className="text-xs font-bold text-amber-600/70 uppercase tracking-wider mb-2">Memory Aid</h3>
                    <p className="text-slate-800 font-medium italic">"{currentEntry.data.mnemonic}"</p>
                  </div>
                </div>
              </div>

              {/* Sentences */}
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-secondary rounded-full"></span>
                  10 Example Sentences
                </h3>
                <div className="space-y-3">
                  {currentEntry.data.sentences.map((sentence, idx) => (
                    <div key={idx} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all flex gap-4 items-start group">
                      <div className="pt-1">
                        <AudioButton text={sentence.english} size="small" />
                      </div>
                      <div className="flex-1">
                        <p className="text-lg text-slate-800 leading-snug font-medium group-hover:text-indigo-900 transition-colors">
                          {sentence.english}
                        </p>
                        <p className="text-slate-500 text-sm mt-1">
                          {sentence.chinese}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-100">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </main>

      {/* Bottom Navigation Bar (Desktop Fixed) */}
      <footer className="bg-white border-t border-slate-200 p-4 flex justify-center items-center gap-8 flex-shrink-0">
        <button 
          onClick={goPrev} 
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeftIcon />
          Previous Word
        </button>

        <span className="text-slate-300 font-light">|</span>

        <button 
          onClick={goNext} 
          disabled={currentIndex === words.length - 1}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-primary hover:bg-indigo-600 shadow-lg shadow-indigo-200 disabled:opacity-30 disabled:shadow-none transition-all transform active:scale-95"
        >
          Next Word
          <ChevronRightIcon />
        </button>
      </footer>

    </div>
  );
}
