import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { GeneratedQuestion } from "@/hooks/use-questions";

interface QuestionCardProps {
  question: GeneratedQuestion;
  selectedOption: string | null;
  onSelectOption: (option: string) => void;
  showResult?: boolean;
}

export function QuestionCard({
  question,
  selectedOption,
  onSelectOption,
  showResult = false,
}: QuestionCardProps) {
  const { content } = question;
  const isCorrect = selectedOption === content.correctAnswer;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 uppercase tracking-wider">
          {question.topic}
        </span>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider",
            question.difficulty === "Easy" && "bg-green-100 text-green-700",
            question.difficulty === "Medium" && "bg-yellow-100 text-yellow-700",
            question.difficulty === "Hard" && "bg-red-100 text-red-700"
          )}
        >
          {question.difficulty}
        </span>
      </div>

      <h3 className="mb-8 font-display text-2xl font-semibold leading-tight text-slate-900">
        {content.question}
      </h3>

      <div className="space-y-3">
        {content.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isCorrectAnswer = option === content.correctAnswer;
          
          let stateStyles = "border-slate-200 hover:border-primary/50 hover:bg-slate-50";
          
          if (showResult) {
             if (isCorrectAnswer) {
               stateStyles = "border-green-500 bg-green-50 ring-1 ring-green-500";
             } else if (isSelected && !isCorrectAnswer) {
               stateStyles = "border-red-500 bg-red-50 ring-1 ring-red-500";
             } else {
               stateStyles = "border-slate-200 opacity-50";
             }
          } else if (isSelected) {
            stateStyles = "border-primary bg-primary/5 ring-1 ring-primary";
          }

          return (
            <motion.button
              key={idx}
              whileTap={!showResult ? { scale: 0.995 } : undefined}
              onClick={() => !showResult && onSelectOption(option)}
              disabled={showResult}
              className={cn(
                "relative flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all duration-200",
                stateStyles
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold transition-colors",
                  showResult && isCorrectAnswer
                    ? "border-green-500 bg-green-500 text-white"
                    : showResult && isSelected && !isCorrectAnswer
                    ? "border-red-500 bg-red-500 text-white"
                    : isSelected
                    ? "border-primary bg-primary text-white"
                    : "border-slate-300 text-slate-500"
                )}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <span className={cn(
                "font-medium",
                showResult && isCorrectAnswer ? "text-green-900" : 
                showResult && isSelected && !isCorrectAnswer ? "text-red-900" : 
                "text-slate-700"
              )}>
                {option}
              </span>
            </motion.button>
          );
        })}
      </div>

      {showResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "mt-6 rounded-xl border p-4",
            isCorrect ? "border-green-200 bg-green-50" : "border-slate-200 bg-slate-50"
          )}
        >
          <h4 className={cn("mb-1 font-bold", isCorrect ? "text-green-800" : "text-slate-800")}>
            Explanation
          </h4>
          <p className={cn("text-sm", isCorrect ? "text-green-700" : "text-slate-600")}>
            {content.explanation}
          </p>
        </motion.div>
      )}
    </div>
  );
}
