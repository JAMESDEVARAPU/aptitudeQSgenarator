import { motion } from "framer-motion";
import { Check, BookOpen, Brain, Calculator, FileText, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopicCardProps {
  id: string;
  title: string;
  description: string;
  selected: boolean;
  onToggle: () => void;
}

const icons: Record<string, any> = {
  "Quantitative Aptitude": Calculator,
  "Logical Reasoning": Brain,
  "Verbal Ability": FileText,
  "Data Interpretation": BookOpen,
  "General Knowledge": Globe,
};

export function TopicCard({ id, title, description, selected, onToggle }: TopicCardProps) {
  const Icon = icons[title] || Brain;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      className={cn(
        "relative cursor-pointer overflow-hidden rounded-2xl border-2 p-6 transition-colors duration-200",
        selected
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-white hover:border-primary/50 hover:bg-slate-50"
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "rounded-xl p-3 transition-colors",
            selected ? "bg-primary text-primary-foreground" : "bg-slate-100 text-slate-500"
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
        </div>
        <div
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-slate-200 bg-transparent"
          )}
        >
          {selected && <Check className="h-3.5 w-3.5" />}
        </div>
      </div>
    </motion.div>
  );
}
