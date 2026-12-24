"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Icon } from "./icons";
import { dangerButton, quietButton } from "./ui";

interface Toast {
  id: number;
  message: string;
  tone: "good" | "bad";
}
interface Question {
  title: string;
  body: string;
  confirmLabel: string;
}
interface Feedback {
  toast: (message: string, tone?: Toast["tone"]) => void;
  confirm: (question: Question) => Promise<boolean>;
}

const Context = createContext<Feedback | null>(null);

export function useFeedback() {
  const feedback = useContext(Context);
  if (!feedback) throw new Error("useFeedback needs a FeedbackProvider above it.");
  return feedback;
}

/** Short messages that stay visible across page changes, and one shared confirmation dialog. */
export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<Question>();
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(ok: boolean) => void>(undefined);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  const toast = useCallback<Feedback["toast"]>((message, tone = "good") => {
    const id = nextId.current++;
    setToasts((all) => [...all.slice(-2), { id, message, tone }]);
    setTimeout(() => dismiss(id), tone === "bad" ? 10000 : 5000);
  }, [dismiss]);

  const confirm = useCallback<Feedback["confirm"]>((next) => new Promise((resolve) => {
    answer.current?.(false);
    answer.current = resolve;
    setQuestion(next);
    if (!dialog.current) return resolve(false);
    dialog.current.returnValue = ""; // Escape closes the dialog without setting a value
    if (!dialog.current.open) dialog.current.showModal();
  }), []);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <Context.Provider value={value}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        onClose={(e) => {
          answer.current?.(e.currentTarget.returnValue === "ok");
          answer.current = undefined;
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-sheet text-ink shadow-xl backdrop:bg-ink/50 open:animate-rise"
      >
        <form method="dialog" className="p-6">
          <h2 id="confirm-title" className="text-lg font-semibold wrap-anywhere">{question?.title}</h2>
          <p id="confirm-body" className="mt-2 text-muted">{question?.body}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button value="" className={quietButton}>Cancel</button>
            <button value="ok" className={dangerButton}>{question?.confirmLabel}</button>
          </div>
        </form>
      </dialog>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-40 flex flex-col items-end gap-2 lg:right-6 lg:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto animate-rise flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-sheet p-4 shadow-lg">
            <Icon name={t.tone === "good" ? "check" : "alert"} className={`mt-0.5 size-5 ${t.tone === "good" ? "text-good" : "text-bad"}`} />
            <p className="min-w-0 flex-1 wrap-anywhere">{t.message}</p>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss message" className="-m-2 rounded-md p-2 text-muted hover:text-ink">
              <Icon name="close" className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}
