import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  message: string;
}

export function LoadingOverlay({ message }: LoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 grid place-items-center bg-background/72 px-4 backdrop-blur-sm"
    >
      <div className="surface-border w-full max-w-sm rounded-lg bg-surface p-6 text-center shadow-soft">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-accent" />
        <p className="mt-4 text-sm font-semibold text-text">{message}</p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ x: "-100%" }}
            animate={{ x: "120%" }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
