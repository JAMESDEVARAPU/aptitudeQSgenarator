import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
  isActive: boolean;
  onTick?: (seconds: number) => void;
}

export function Timer({ isActive, onTick }: TimerProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((s) => {
          const newTime = s + 1;
          onTick?.(newTime);
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, onTick]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 font-mono text-sm font-medium text-slate-700 shadow-sm border border-slate-200">
      <Clock className="h-4 w-4 text-primary" />
      <span>{formatTime(seconds)}</span>
    </div>
  );
}
