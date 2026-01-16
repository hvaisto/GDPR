
import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from './services/geminiService';
import { Message, InterviewState, INTERVIEW_QUESTIONS } from './types';
import { 
  ShieldCheck, 
  Send, 
  Scale, 
  ChevronRight, 
  FileText, 
  Printer, 
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Gavel,
  ArrowLeft,
  Loader2,
  HelpCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<'welcome' | 'interview' | 'generating' | 'preview'>('welcome');
  const [interview, setInterview] = useState<InterviewState>({
    currentQuestionIndex: -1,
    answers: {},
    isComplete: false,
    history: []
  });
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [finalPolicy, setFinalPolicy] = useState('');
  const [error, setError] = useState<string | null>(null);

  const geminiRef = useRef<GeminiService | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      geminiRef.current = new GeminiService();
    } catch (e) {
      setError("API-avainta ei löytynyt. Sovellus vaatii voimassa olevan API_KEY-ympäristömuuttujan.");
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [interview.history]);

  const addMessage = (role: 'user' | 'model', text: string) => {
    setInterview(prev => ({
      ...prev,
      history: [...prev.history, { role, text }]
    }));
  };

  const startInterview = async () => {
    setStep('interview');
    setIsLoading(true);
    try {
      const greeting = "Tervehdys! Olen asiantunteva juristisi. Autan sinua laatimaan lainmukaisen tietosuojaselosteen yrityksellesi. Kysyn tarvittavat tiedot osio kerrallaan.\n\n" +
                       "**Huomio:** Jos jokin kohta tuntuu vaikealta tai et ole varma, mitä siihen tulisi vastata, älä epäröi kysyä minulta apua tai selvennystä. Autan sinua mielelläni ymmärtämään vaatimukset, jotta voimme yhdessä viedä selosteen loppuun asti.\n\n" +
                       "Aloitetaan perusasioista: " + INTERVIEW_QUESTIONS[0];
      addMessage('model', greeting);
      setInterview(prev => ({ ...prev, currentQuestionIndex: 0 }));
    } catch (e) {
      setError("Virhe aloituksessa.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!userInput.trim() || isLoading) return;

    const currentIdx = interview.currentQuestionIndex;
    const input = userInput;
    setUserInput('');
    addMessage('user', input);
    setIsLoading(true);

    try {
      const updatedAnswers = { ...interview.answers, [currentIdx]: input };
      const nextIdx = currentIdx + 1;

      if (nextIdx < INTERVIEW_QUESTIONS.length) {
        const prompt = `Käyttäjä vastasi kysymykseen ${currentIdx + 1} tai esitti siihen liittyvän kysymyksen: "${input}". 
        Jos käyttäjä pyytää apua tai selvennystä, selitä asia asiantuntevasti ja pyydä vastausta uudelleen. 
        Jos vastaus on riittävä, vahvista se ja kysy seuraava kysymys: "${INTERVIEW_QUESTIONS[nextIdx]}"`;
        
        const response = await geminiRef.current?.generateResponse(interview.history, prompt);
        if (response) {
          addMessage('model', response);
          setInterview(prev => ({
            ...prev,
            answers: updatedAnswers,
            currentQuestionIndex: nextIdx
          }));
        }
      } else {
        addMessage('model', "Erinomaista. Kaikki tiedot on nyt kerätty. Muotoilen selosteen valmiiksi...");
        setInterview(prev => ({
          ...prev,
          answers: updatedAnswers,
          isComplete: true
        }));
        setStep('generating');
        
        const finalDoc = await geminiRef.current?.generateFinalDocument(updatedAnswers);
        if (finalDoc) {
          setFinalPolicy(finalDoc);
          setStep('preview');
        }
      }
    } catch (e) {
      setError("Tietoliikennevirhe. Yritä uudelleen.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    if (window.confirm('Haluatko varmasti aloittaa alusta? Kaikki syötetyt tiedot menetetään.')) {
      setStep('welcome');
      setInterview({
        currentQuestionIndex: -1,
        answers: {},
        isComplete: false,
        history: []
      });
      setFinalPolicy('');
      setError(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full max-w-6xl mx-auto px-4 sm:px-6">
      {/* Navbar */}
      <header className="no-print py-6 flex items-center justify-between border-b border-white/10 mb-6 sticky top-0 bg-zinc-950/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <ShieldCheck size={24} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-white tracking-tight">GDPR-Seloste <span className="text-indigo-400">Pro</span></h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">ilmainen lakiavustaja</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {step !== 'welcome' && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-all bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg border border-white/5"
            >
              <RotateCcw size={14} />
              <span className="hidden xs:inline">Nollaa</span>
            </button>
          )}
          <div className="h-8 w-px bg-white/10 hidden sm:block" />
          <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">AI-VEToinen</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col pb-10">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {step === 'welcome' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto space-y-12 py-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
              <div className="relative w-28 h-28 bg-zinc-900 border border-white/10 rounded-3xl flex items-center justify-center shadow-2xl rotate-3">
                <Gavel className="text-indigo-500" size={52} />
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="serif text-4xl sm:text-6xl text-white leading-tight">
                Luo lainmukainen <span className="text-indigo-400 italic">tietosuojaseloste</span> minuuteissa.
              </h2>
              <p className="text-zinc-400 text-base sm:text-xl leading-relaxed max-w-2xl mx-auto">
                Tekoälypohjainen juristiapulainen ohjaa sinut läpi Suomen tietosuojalain ja GDPR:n vaatiman prosessin.
              </p>
            </div>

            <button 
              onClick={startInterview}
              className="group relative bg-white text-zinc-950 px-10 py-5 rounded-2xl font-bold text-lg flex items-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.15)] overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              Aloita haastattelu
              <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full pt-10">
              {[
                { label: 'Lainmukainen', desc: 'GDPR-valmis' },
                { label: 'Nopea', desc: 'Alle 5 min' },
                { label: 'Ilmainen', desc: 'Avoimen lähdekoodin' },
                { label: 'PDF', desc: 'Heti tulostettava' }
              ].map((item, i) => (
                <div key={i} className="glass p-4 rounded-2xl text-left hover:border-white/20 transition-colors">
                  <CheckCircle2 size={16} className="text-indigo-400 mb-2" />
                  <h4 className="font-bold text-white text-sm">{item.label}</h4>
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'interview' && (
          <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full glass rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-500">
            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-white/5">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500 ease-out"
                style={{ width: `${((interview.currentQuestionIndex + 1) / INTERVIEW_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Haastattelu käynnissä</span>
              </div>
              <div className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">
                KYSYMYS {interview.currentQuestionIndex + 1} / {INTERVIEW_QUESTIONS.length}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 scrollbar-hide">
              {interview.history.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 fade-in duration-500`}
                >
                  <div className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-5 py-4 ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10 ml-8' 
                      : 'bg-zinc-800/50 text-zinc-100 border border-white/5 mr-8'
                  }`}>
                    <p className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800/50 border border-white/5 rounded-2xl px-5 py-4 flex gap-1.5 items-center">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 sm:p-6 bg-zinc-900/50 border-t border-white/10">
              <div className="mb-3 flex items-start gap-2 bg-indigo-500/5 p-3 rounded-xl border border-indigo-500/10">
                <HelpCircle size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-zinc-400 leading-tight">
                  <span className="text-indigo-400 font-bold uppercase mr-1">Vinkki:</span> 
                  Jos et tiedä mitä vastata tai jokin kohta on epäselvä, kysy minulta apua – autan mielelläni selventämään asioita.
                </p>
              </div>
              <div className="relative group">
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Kirjoita vastauksesi tai kysy apua..."
                  className="w-full bg-zinc-950 border border-white/10 rounded-2xl p-4 sm:p-5 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 text-zinc-100 text-sm sm:text-base placeholder:text-zinc-600 transition-all resize-none shadow-inner"
                  rows={2}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !userInput.trim()}
                  className="absolute right-3 bottom-3 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-800 text-white p-2.5 rounded-xl transition-all shadow-lg active:scale-95 group-hover:shadow-indigo-500/20"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                </button>
              </div>
              <p className="text-[10px] text-zinc-600 mt-3 text-center uppercase tracking-widest font-bold hidden sm:block">
                Lähetä painamalla Enter • Rivinvaihto Shift + Enter
              </p>
            </div>
          </div>
        )}

        {step === 'generating' && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-24 h-24 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <FileText className="text-indigo-400 animate-pulse" size={32} />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-white">Viimeistellään asiakirjaa</h3>
              <p className="text-zinc-500">Tekoälyjuristi muotoilee selostetta antamiesi tietojen perusteella...</p>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="no-print mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 glass p-8 rounded-[2rem] border-indigo-500/20">
              <div className="flex gap-4">
                <div className="bg-green-500/10 p-3 rounded-2xl h-fit">
                  <CheckCircle2 className="text-green-400" size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Seloste on valmis</h3>
                  <p className="text-zinc-400">Voit nyt tulostaa selosteen tai tallentaa sen PDF-muodossa.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                 <button 
                  onClick={() => setStep('interview')}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-white/10 transition-all"
                >
                  <ArrowLeft size={18} />
                  Muokkaa
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-indigo-500 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20"
                >
                  <Printer size={18} />
                  Tulosta / PDF
                </button>
              </div>
            </div>

            <div className="bg-white text-zinc-900 shadow-2xl rounded-sm p-8 sm:p-12 md:p-20 max-w-4xl mx-auto print-padding overflow-hidden">
              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap leading-relaxed font-normal text-sm sm:text-base">
                  {finalPolicy.split('\n').map((line, idx) => {
                    if (line.startsWith('# ')) return <h1 key={idx} className="serif text-3xl sm:text-4xl font-bold mb-8 border-b border-zinc-200 pb-6 mt-8">{line.replace('# ', '')}</h1>;
                    if (line.startsWith('## ')) return <h2 key={idx} className="text-xl sm:text-2xl font-bold mb-4 mt-10 text-zinc-900">{line.replace('## ', '')}</h2>;
                    if (line.trim() === '---') return <hr key={idx} className="my-10 border-zinc-200" />;
                    if (line.startsWith('**')) {
                      const boldMatch = line.match(/^\*\*(.*?)\*\*(.*)/);
                      if (boldMatch) {
                        return <p key={idx} className="mb-4"><span className="font-bold">{boldMatch[1]}</span>{boldMatch[2]}</p>;
                      }
                    }
                    if (line.startsWith('- ')) return <li key={idx} className="ml-4 mb-2">{line.replace('- ', '')}</li>;
                    return <p key={idx} className="mb-4">{line}</p>;
                  })}
                </div>
              </div>
            </div>

            <div className="no-print mt-16 text-center space-y-4 pb-10">
              <p className="text-zinc-500 italic text-sm">
                Vinkki: Jos haluat tehdä muutoksia, voit palata takaisin muokkaamaan vastauksiasi.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="no-print py-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 opacity-30 grayscale">
          <ShieldCheck size={18} />
          <span className="text-[10px] font-bold uppercase tracking-widest">Tietosuoja-alusta</span>
        </div>
        <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">
          &copy; {new Date().getFullYear()} • Luotu asiantuntijatyökalulla
        </div>
        <div className="flex gap-6">
          <a href="#" className="text-xs text-zinc-600 hover:text-indigo-400 transition-colors">Käyttöehdot</a>
          <a href="#" className="text-xs text-zinc-600 hover:text-indigo-400 transition-colors">Ohjeet</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
