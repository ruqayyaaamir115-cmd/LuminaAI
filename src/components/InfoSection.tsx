import { motion } from "motion/react";
import { X, Search, Info, Settings, ShieldCheck } from "lucide-react";

interface InfoSectionProps {
  onClose: () => void;
}

export default function InfoSection({ onClose }: InfoSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
      onClick={onClose}
    >
      <div 
        className="glass w-full max-w-2xl p-8 rounded-3xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors">
          <X size={20} />
        </button>

        <h2 className="text-3xl font-display font-bold mb-6 flex items-center gap-3">
          <Info className="text-primary" />
          Inside Lumina AI
        </h2>

        <div className="space-y-6">
          <section className="flex gap-4">
            <div className="p-3 rounded-2xl bg-primary/20 text-primary h-fit">
              <Search size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Advanced Intelligence</h3>
              <p className="opacity-70 text-sm leading-relaxed">
                Lumina is powered by Gemini, one of the world's most advanced language models. 
                It processes information in real-time to provide human-like responses across 
                thousands of topics.
              </p>
            </div>
          </section>

          <section className="flex gap-4">
            <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-500 h-fit">
              <Settings size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Multilingual Support</h3>
              <p className="opacity-70 text-sm leading-relaxed">
                Talk to Lumina in over 100 languages. Whether you're learning a new language 
                 or need a quick translation, Lumina adapts to your needs instantly.
              </p>
            </div>
          </section>

          <section className="flex gap-4">
            <div className="p-3 rounded-2xl bg-green-500/20 text-green-500 h-fit">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Safe & Ethical</h3>
              <p className="opacity-70 text-sm leading-relaxed">
                Designed for users aged 16+, Lumina follows strict safety guidelines 
                to ensure responses are helpful, harmless, and unbiased.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center text-xs opacity-40">
          <span>Version 1.0.0 "Aurora"</span>
          <span>Powered by Google Gemini</span>
        </div>
      </div>
    </motion.div>
  );
}
