"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { getErrorMessage } from "@/lib/error-message";
import { FormError } from "./form-error";
import { fadeUp, press } from "./motion-presets";

export function VerifyEmailCard({
  onConfirm,
}: {
  onConfirm: (token: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  // Подтверждаем только по нажатию: почтовые сканеры сами открывают ссылки.
  const confirm = async () => {
    setError(null);
    const token = new URLSearchParams(window.location.hash.slice(1)).get(
      "token",
    );
    if (!token) {
      setError("Откройте эту страницу по ссылке из письма");
      return;
    }
    setStatus("sending");
    try {
      await onConfirm(token);
      setStatus("done");
    } catch (reason) {
      setError(getErrorMessage(reason));
      setStatus("idle");
    }
  };

  return (
    <motion.main
      {...fadeUp}
      className="m-auto w-full max-w-sm px-4 pb-12 text-center"
    >
      <div className="surface flex flex-col items-center gap-4 p-6">
        <h1 className="text-2xl font-extrabold">Подтверждение email</h1>

        {status === "done" ? (
          <div role="status" className="flex flex-col items-center gap-3">
            <SuccessMark />
            <p className="font-bold text-accent">Email подтверждён</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted">
              Нажмите кнопку, только если вы сами регистрировались в PingBoard.
            </p>
            <motion.button
              {...press}
              type="button"
              onClick={confirm}
              disabled={status === "sending"}
              className="btn btn-primary w-full"
            >
              {status === "sending" ? "Подождите…" : "Подтвердить email"}
            </motion.button>
          </>
        )}

        {error && <FormError role="alert">{error}</FormError>}
        <Link href="/" className="text-sm underline">
          Перейти в PingBoard
        </Link>
      </div>
    </motion.main>
  );
}

// Сначала рисуется круг, затем галочка.
function SuccessMark() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="stroke-accent"
    >
      <motion.circle
        cx="36"
        cy="36"
        r="31"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6 }}
      />
      <motion.path
        d="M22 37l10 10 19-21"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.4 }}
      />
    </svg>
  );
}
