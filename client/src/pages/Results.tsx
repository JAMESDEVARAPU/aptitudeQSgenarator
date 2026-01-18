import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Share2, RotateCcw, Home, Download, CheckCircle } from "lucide-react";
import { QuestionCard } from "@/components/QuestionCard";
import type { GeneratedQuestion } from "@/hooks/use-questions";

interface QuizResults {
  score: number;
  total: number;
  timeSpent: number;
  answers: Record<number, string>;
  questions: GeneratedQuestion[];
}

export default function Results() {
  const [, setLocation] = useLocation();
  const [results, setResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("quiz_results");
    if (!stored) {
      setLocation("/");
      return;
    }
    setResults(JSON.parse(stored));
  }, [setLocation]);

  if (!results) return null;

  const percentage = Math.round((results.score / results.total) * 100);
  const correct = results.score;
  const incorrect = results.total - results.score;

  const chartData = [
    { name: "Correct", value: correct, color: "hsl(142, 71%, 45%)" },
    { name: "Incorrect", value: incorrect, color: "hsl(0, 84%, 60%)" },
  ];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-10">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block"
          >
            <h1 className="font-display text-4xl font-bold text-slate-900">Quiz Complete!</h1>
            <p className="text-slate-600 text-lg mt-2">Here's how you performed</p>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-8"
          >
            <div className="space-y-4 flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-sm font-medium text-slate-600">
                Performance Summary
              </div>
              <div className="space-y-1">
                <div className="text-6xl font-display font-bold text-slate-900">{percentage}%</div>
                <div className="text-slate-500 font-medium">Accuracy Rate</div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
                  <div className="text-2xl font-bold text-green-700">{correct}</div>
                  <div className="text-xs font-semibold text-green-600 uppercase tracking-wide">Correct</div>
                </div>
                <div className="p-4 rounded-2xl bg-red-50 border border-red-100">
                  <div className="text-2xl font-bold text-red-700">{incorrect}</div>
                  <div className="text-xs font-semibold text-red-600 uppercase tracking-wide">Incorrect</div>
                </div>
              </div>
            </div>
            
            <div className="h-48 w-48 relative shrink-0">
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-slate-900">{results.total}</span>
                <span className="text-xs text-slate-500 font-medium uppercase">Total</span>
              </div>
            </div>
          </motion.div>

          {/* Time & Actions Card */}
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.1 }}
             className="bg-primary text-primary-foreground rounded-3xl p-8 shadow-lg shadow-primary/25 flex flex-col justify-between"
          >
            <div>
              <div className="text-primary-foreground/80 font-medium mb-1">Time Taken</div>
              <div className="text-4xl font-bold font-display">{formatTime(results.timeSpent)}</div>
            </div>

            <div className="space-y-3 mt-8">
              <Link href="/" className="flex w-full items-center justify-center gap-2 rounded-xl bg-white text-primary px-4 py-3 font-bold hover:bg-slate-50 transition-colors">
                <RotateCcw className="h-4 w-4" />
                Try Another Quiz
              </Link>
              <div className="flex gap-3">
                <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary-foreground/10 hover:bg-primary-foreground/20 text-white px-4 py-3 font-semibold transition-colors border border-white/10">
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
                <Link href="/" className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary-foreground/10 hover:bg-primary-foreground/20 text-white px-4 py-3 font-semibold transition-colors border border-white/10">
                  <Home className="h-4 w-4" />
                  Home
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Detailed Review */}
        <div className="space-y-6">
          <h2 className="text-2xl font-display font-bold text-slate-900 px-2">Detailed Review</h2>
          <div className="space-y-6">
            {results.questions.map((q, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600 text-sm">
                    {idx + 1}
                  </span>
                  <div className="h-px bg-slate-100 flex-1" />
                  {results.answers[idx] === q.content.correctAnswer ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-bold uppercase tracking-wider bg-green-50 px-3 py-1 rounded-full">
                      <CheckCircle className="h-4 w-4" /> Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-500 text-sm font-bold uppercase tracking-wider bg-red-50 px-3 py-1 rounded-full">
                      Incorrect
                    </span>
                  )}
                </div>
                
                <QuestionCard 
                  question={q}
                  selectedOption={results.answers[idx] || null}
                  onSelectOption={() => {}}
                  showResult={true}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
