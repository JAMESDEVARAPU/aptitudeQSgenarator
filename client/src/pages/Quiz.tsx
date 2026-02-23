import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle, Clock } from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import type { GeneratedQuestion } from "@/hooks/use-questions";
import generalBg from "@/assets/videos/quiz-bg.mp4";
import mathBg from "@/assets/videos/math-bg.mp4";
import logicBg from "@/assets/videos/logic-bg.mp4";
import verbalBg from "@/assets/videos/verbal-bg.mp4";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timerSettings, setTimerSettings] = useState<{ useTimer: boolean; duration: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [bgType, setBgType] = useState<string>("general");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const getBgVideo = () => {
    switch (bgType) {
      case "math": return mathBg;
      case "logic": return logicBg;
      case "verbal": return verbalBg;
      default: return generalBg;
    }
  };

  useEffect(() => {
    const storedQuestions = sessionStorage.getItem("quiz_questions");
    const storedTimer = sessionStorage.getItem("quiz_timer_settings");
    const storedTopics = sessionStorage.getItem("quiz_selected_topics");
    
    if (!storedQuestions) {
      setLocation("/");
      return;
    }

    try {
      const parsedQuestions = JSON.parse(storedQuestions);
      if (Array.isArray(parsedQuestions) && parsedQuestions.length > 0) {
        setQuestions(parsedQuestions);
      } else {
        setLocation("/");
        return;
      }

      if (storedTopics) {
        const topics = JSON.parse(storedTopics);
        if (topics.some((t: string) => t.toLowerCase().includes("math") || t.toLowerCase().includes("number") || t.toLowerCase().includes("arithmetic"))) {
          setBgType("math");
        } else if (topics.some((t: string) => t.toLowerCase().includes("reasoning") || t.toLowerCase().includes("logic"))) {
          setBgType("logic");
        } else if (topics.some((t: string) => t.toLowerCase().includes("verbal") || t.toLowerCase().includes("english"))) {
          setBgType("verbal");
        }
      }

      if (storedTimer) {
        const parsedTimer = JSON.parse(storedTimer);
        setTimerSettings(parsedTimer);
        if (parsedTimer.useTimer) {
          setTimeLeft(parsedTimer.duration);
        }
      }
    } catch {
      setLocation("/");
    }
  }, [setLocation]);

  useEffect(() => {
    if (timerSettings?.useTimer && timeLeft !== null && timeLeft > 0 && !isSubmitted) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isSubmitted) {
      handleNext();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft, timerSettings, isSubmitted, currentIdx]);

  const handleSelectOption = (option: string) => {
    setAnswers((prev) => ({ ...prev, [currentIdx]: option }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      if (timerSettings?.useTimer) {
        setTimeLeft(timerSettings.duration);
      }
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
      // We don't reset timer on previous for fairness
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.content.correctAnswer) {
        score++;
      }
    });

    const results = {
      score,
      total: questions.length,
      answers,
      questions,
    };
    
    sessionStorage.setItem("quiz_results", JSON.stringify(results));
    setLocation("/results");
  };

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentIdx];

  return (
    <div className="relative min-h-screen bg-slate-900 flex flex-col overflow-hidden">
      {/* Motion Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        key={bgType}
        className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
      >
        <source src={getBgVideo()} type="video/mp4" />
      </video>

      {/* Header */}
      <header className="relative z-10 sticky top-0 bg-white/10 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <h1 className="font-display font-bold text-white text-lg hidden sm:block">TCS NQT Prep</h1>
            <div className="h-6 w-px bg-white/20 hidden sm:block" />
            <ProgressBar current={currentIdx + 1} total={questions.length} className="max-w-[200px]" />
          </div>
          
          {timerSettings?.useTimer && timeLeft !== null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-bold border transition-colors ${
              timeLeft < 10 ? "bg-red-500/20 text-red-400 border-red-500/50 animate-pulse" : "bg-white/10 text-white border-white/20"
            }`}>
              <Clock className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 container mx-auto px-4 py-8 max-w-4xl flex flex-col justify-center min-h-[calc(100vh-80px)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full"
          >
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-6 md:p-10">
              <QuestionCard
                question={currentQuestion}
                selectedOption={answers[currentIdx] || null}
                onSelectOption={handleSelectOption}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Controls */}
      <footer className="relative z-10 sticky bottom-0 bg-white/10 backdrop-blur-xl border-t border-white/10 p-4">
        <div className="mx-auto max-w-4xl flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            Previous
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 hover:scale-[1.05] active:scale-[0.95] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed transition-all"
          >
            {currentIdx === questions.length - 1 ? "Submit Quiz" : "Next Question"}
            {currentIdx === questions.length - 1 ? <CheckCircle className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
          </button>
        </div>
      </footer>
    </div>
  );
}
