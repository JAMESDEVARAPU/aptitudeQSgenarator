import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Sparkles, BookOpen, Trophy } from "lucide-react";
import { TopicCard } from "@/components/TopicCard";
import { useGenerateQuestions } from "@/hooks/use-questions";
import { useToast } from "@/hooks/use-toast";
import type { GenerateQuestionsInput } from "@/hooks/use-questions";

const TOPICS = [
  { id: "Quantitative Aptitude", title: "Quantitative Aptitude", description: "Problems on Trains, Time and Distance, Work, Interest, Profit/Loss, etc." },
  { id: "Logical Reasoning", title: "Logical Reasoning", description: "Puzzles, Blood Relations, Syllogism, Seating Arrangement, etc." },
  { id: "Verbal Ability", title: "Verbal Ability", description: "Synonyms, Antonyms, Sentence Correction, Idioms, Change of Voice, etc." },
  { id: "Data Interpretation", title: "Data Interpretation", description: "Table Charts, Bar Charts, Pie Charts, Line Charts, etc." },
  { id: "Verbal Reasoning", title: "Verbal Reasoning", description: "Statement and Assumption, Cause and Effect, Logical Deduction, etc." },
  { id: "Non-Verbal Reasoning", title: "Non-Verbal Reasoning", description: "Mirror Images, Paper Folding, Pattern Completion, Cubes and Dice, etc." },
];

const DETAILED_TOPICS = [
  "Problems on Trains", "Time and Distance", "Height and Distance", "Time and Work", "Simple Interest", "Compound Interest", "Profit and Loss", "Partnership", "Percentage", "Problems on Ages", "Calendar", "Clock", "Average", "Area", "Volume and Surface Area", "Permutation and Combination", "Numbers", "Problems on Numbers", "Problems on H.C.F and L.C.M", "Decimal Fraction", "Simplification", "Square Root and Cube Root", "Surds and Indices", "Ratio and Proportion", "Chain Rule", "Pipes and Cistern", "Boats and Streams", "Alligation or Mixture", "Logarithm", "Races and Games", "Stocks and Shares", "Probability", "True Discount", "Banker's Discount", "Odd Man Out and Series", "Table Charts", "Bar Charts", "Pie Charts", "Line Charts", "Spotting Errors", "Synonyms", "Antonyms", "Selecting Words", "Spellings", "Sentence Formation", "Ordering of Words", "Sentence Correction", "Sentence Improvement", "Completing Statements", "Ordering of Sentences", "Paragraph Formation", "Closet Test", "Comprehension", "One Word Substitutes", "Idioms and Phrases", "Change of Voice", "Change of Speech", "Verbal Analogies", "Number Series", "Letter and Symbol Series", "Verbal Classification", "Essential Part", "Analogies", "Artificial Language", "Matching Definitions", "Making Judgments", "Verbal Reasoning", "Logical Problems", "Logical Games", "Analyzing Arguments", "Statement and Assumption", "Course of Action", "Statement and Conclusion", "Theme Detection", "Cause and Effect", "Statement and Argument", "Logical Deduction", "Logical Sequence of Words", "Blood Relation Test", "Syllogism", "Series Completion", "Dice", "Venn Diagrams", "Cube and Cuboid", "Seating Arrangement", "Character Puzzles", "Direction Sense Test", "Classification", "Data Sufficiency", "Arithmetic Reasoning", "Verification of Truth", "Analytical Reasoning", "Mirror Images", "Water Images", "Embedded Images", "Pattern Completion", "Figure Matrix", "Paper Folding", "Paper Cutting", "Rule Detection", "Grouping of Images", "Dot Situation", "Shape Construction", "Image Analysis", "Cubes and Dice"
];

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<GenerateQuestionsInput["difficulty"]>("Medium");
  const [count, setCount] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");
  const [useTimer, setUseTimer] = useState(false);
  const [timerDuration, setTimerDuration] = useState(30);

  const generateMutation = useGenerateQuestions();

  const filteredTopics = DETAILED_TOPICS.filter(topic =>
    topic.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      sessionStorage.setItem("quiz_timer_settings", JSON.stringify({ useTimer, duration: timerDuration }));
      // Store selected topics for background generation
      sessionStorage.setItem("quiz_selected_topics", JSON.stringify(selectedTopics));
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="text-primary h-5 w-5" />
                  <h2 className="font-display text-xl font-bold text-slate-900">Choose Specific Topic</h2>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm w-full sm:w-64"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-h-[600px] overflow-y-auto p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                {filteredTopics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => handleTopicToggle(topic)}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-all border ${
                      selectedTopics.includes(topic)
                        ? "bg-primary/10 border-primary text-primary font-semibold shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {topic}
                  </button>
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
                    Timer Setting
                  </label>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-slate-600">Enable Timer</span>
                    <button
                      onClick={() => setUseTimer(!useTimer)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        useTimer ? "bg-primary" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          useTimer ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                  {useTimer && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                      <div className="flex justify-between text-xs text-slate-500 font-medium">
                        <span>Duration per question</span>
                        <span>{timerDuration} seconds</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="120"
                        step="5"
                        value={timerDuration}
                        onChange={(e) => setTimerDuration(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 20, 30, 40, 50, 60, 80].map((num) => (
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
