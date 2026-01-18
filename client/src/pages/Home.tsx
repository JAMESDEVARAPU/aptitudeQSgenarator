import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Sparkles, BookOpen, Trophy } from "lucide-react";
import { TopicCard } from "@/components/TopicCard";
import { useGenerateQuestions } from "@/hooks/use-questions";
import { useToast } from "@/hooks/use-toast";
import type { GenerateQuestionsInput } from "@/hooks/use-questions";

const TOPICS = [
  { id: "Quantitative Aptitude", title: "Quantitative Aptitude", description: "Arithmetic, algebra, and geometry problems to test numerical ability." },
  { id: "Logical Reasoning", title: "Logical Reasoning", description: "Puzzles, patterns, and sequences to evaluate critical thinking." },
  { id: "Verbal Ability", title: "Verbal Ability", description: "Grammar, vocabulary, and comprehension exercises." },
  { id: "Data Interpretation", title: "Data Interpretation", description: "Analysis of charts, graphs, and tables." },
  { id: "General Knowledge", title: "General Knowledge", description: "Current affairs and general awareness questions." },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<GenerateQuestionsInput["difficulty"]>("Medium");
  const [count, setCount] = useState(5);

  const generateMutation = useGenerateQuestions();

  const handleTopicToggle = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleStartQuiz = async () => {
    if (selectedTopics.length === 0) {
      toast({
        title: "No topics selected",
        description: "Please select at least one topic to start the quiz.",
        variant: "destructive",
      });
      return;
    }

    try {
      const questions = await generateMutation.mutateAsync({
        topics: selectedTopics,
        difficulty,
        count,
      });

      // Store in session storage to pass to quiz page without URL bloat
      sessionStorage.setItem("quiz_questions", JSON.stringify(questions));
      setLocation("/quiz");
    } catch (error) {
      toast({
        title: "Error generating quiz",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white pb-16 pt-20 shadow-sm border-b border-slate-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200">
                <Sparkles className="h-8 w-8" />
              </div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Master Your Aptitude
              </h1>
              <p className="mt-6 text-lg leading-8 text-slate-600">
                Generate personalized practice quizzes powered by AI. Select your topics, 
                choose your difficulty, and sharpen your skills.
              </p>
            </motion.div>
          </div>
        </div>
        
        {/* Abstract shapes background */}
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 opacity-10 blur-3xl">
          <div className="h-96 w-96 rounded-full bg-blue-600"></div>
        </div>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 opacity-10 blur-3xl">
          <div className="h-96 w-96 rounded-full bg-purple-600"></div>
        </div>
      </div>

      <div className="container mx-auto mt-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Configuration Panel */}
          <div className="mb-10 grid gap-8 md:grid-cols-[1fr,300px]">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="text-primary h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-slate-900">Select Topics</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
                {TOPICS.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    {...topic}
                    selected={selectedTopics.includes(topic.id)}
                    onToggle={() => handleTopicToggle(topic.id)}
                  />
                ))}
              </div>
            </div>

            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm border border-slate-100 sticky top-4">
              <div className="flex items-center gap-2 mb-6">
                <Trophy className="text-primary h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-slate-900">Settings</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Easy", "Medium", "Hard"].map((level) => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level as any)}
                        className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                          difficulty === level
                            ? "bg-slate-900 text-white shadow-md"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((num) => (
                      <button
                        key={num}
                        onClick={() => setCount(num)}
                        className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                          count === num
                            ? "bg-primary text-white shadow-md shadow-primary/25"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={handleStartQuiz}
                    disabled={generateMutation.isPending || selectedTopics.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {generateMutation.isPending ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Start Quiz
                        <Sparkles className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  <p className="mt-3 text-center text-xs text-slate-400">
                    Powered by Claude AI
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
