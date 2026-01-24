import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle, Clock } from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import type { GeneratedQuestion } from "@/hooks/use-questions";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timerSettings, setTimerSettings] = useState<{ useTimer: boolean; duration: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const storedQuestions = sessionStorage.getItem("quiz_questions");
    const storedTimer = sessionStorage.getItem("quiz_timer_settings");
    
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
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <h1 className="font-display font-bold text-slate-900 text-lg hidden sm:block">Aptitude Quiz</h1>
            <div className="h-6 w-px bg-slate-200 hidden sm:block" />
            <ProgressBar current={currentIdx + 1} total={questions.length} className="max-w-[200px]" />
          </div>
          
          {timerSettings?.useTimer && timeLeft !== null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-bold border transition-colors ${
              timeLeft < 10 ? "bg-red-50 text-red-600 border-red-200 animate-pulse" : "bg-slate-50 text-slate-700 border-slate-200"
            }`}>
              <Clock className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl flex flex-col justify-center min-h-[calc(100vh-80px)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full"
          >
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-10">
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
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4">
        <div className="mx-auto max-w-4xl flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            Previous
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/25 hover:bg-blue-600 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed transition-all"
          >
            {currentIdx === questions.length - 1 ? "Submit Quiz" : "Next Question"}
            {currentIdx === questions.length - 1 ? <CheckCircle className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
          </button>
        </div>
      </footer>
    </div>
  );
}
