import { motion } from "motion/react";
import { Sparkles, Code, PenTool, Lightbulb, GraduationCap } from "lucide-react";

const SUGGESTIONS = [
  { icon: GraduationCap, tag: "LEARNING", color: "text-indigo-400", label: "Explain quantum entanglement using a soccer analogy.", text: "Explain quantum entanglement using a soccer analogy." },
  { icon: Code, tag: "CODING", color: "text-emerald-400", label: "Write a React hook for managing user dark-mode preferences.", text: "Write a React hook for managing user dark-mode preferences." },
  { icon: PenTool, tag: "WRITING", color: "text-amber-400", label: "Draft a polite email to a client requesting a deadline extension.", text: "Draft a polite email to a client requesting a deadline extension." },
  { icon: Lightbulb, tag: "CREATIVE", color: "text-rose-400", label: "Brainstorm 5 unique gift ideas for a gardener who has everything.", text: "Brainstorm 5 unique gift ideas for a gardener who has everything." },
];

interface SuggestionsProps {
  onSelect: (text: string) => void;
}

export default function Suggestions({ onSelect }: SuggestionsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      {SUGGESTIONS.map((s, i) => (
        <motion.button
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          onClick={() => onSelect(s.text)}
          className="p-4 rounded-2xl border border-foreground/5 bg-foreground/5 hover:bg-foreground/10 cursor-pointer text-left transition-all group"
        >
          <p className={`text-[10px] font-mono mb-2 font-bold tracking-widest ${s.color}`}>#{s.tag}</p>
          <p className="text-sm text-foreground/80 group-hover:text-foreground transition-colors leading-relaxed">
            {s.label}
          </p>
        </motion.button>
      ))}
    </div>
  );
}
