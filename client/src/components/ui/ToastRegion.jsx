import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useUiStore } from "../../store/uiStore";

const toneStyles = {
  success: {
    icon: CheckCircle2,
    ring: "ring-zinc-900/20 dark:ring-zinc-100/20",
    iconColor: "text-zinc-900 dark:text-zinc-100",
  },
  info: {
    icon: Info,
    ring: "ring-zinc-700/20 dark:ring-zinc-300/20",
    iconColor: "text-zinc-700 dark:text-zinc-300",
  },
  error: {
    icon: AlertCircle,
    ring: "ring-zinc-500/25 dark:ring-zinc-400/25",
    iconColor: "text-zinc-500 dark:text-zinc-300",
  },
};

export const ToastRegion = () => {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => {
          const tone = toneStyles[toast.tone] || toneStyles.info;
          const Icon = tone.icon;

          return (
            <motion.div
              key={toast.id}
              className={`pointer-events-auto card ring-1 ${tone.ring}`}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
            >
              <div className="flex items-start gap-3 p-4">
                <div className={`mt-0.5 ${tone.iconColor}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-1 text-sm muted">{toast.description}</p>
                  ) : null}
                </div>
                <button
                  className="text-zinc-400 transition hover:text-zinc-900 dark:hover:text-zinc-100"
                  onClick={() => removeToast(toast.id)}
                  type="button"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
