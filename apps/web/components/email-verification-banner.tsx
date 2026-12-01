"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { getErrorMessage } from "@/lib/error-message";
import { FormError } from "./form-error";
import { fadeUp, press } from "./motion-presets";

export function EmailVerificationBanner({
  onResend,
}: {
  onResend: () => Promise<void>;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const resend = async () => {
    setStatus("sending");
    setError(null);
    try {
      await onResend();
      setStatus("sent");
    } catch (reason) {
      setError(getErrorMessage(reason));
      setStatus("idle");
    }
  };

  return (
    <motion.section
      {...fadeUp}
      className="surface flex flex-col items-start gap-3 border-warn p-5"
    >
      <p className="text-sm">
        <strong className="text-warn">Подтвердите email.</strong> Пока он не
        подтверждён, письма о падении сайтов не отправляются. Проверьте почту и
        папку «Спам». Если вы уже подтвердили адрес, обновите страницу.
      </p>
      <motion.button
        {...press}
        type="button"
        onClick={resend}
        disabled={status !== "idle"}
        className="btn btn-ghost"
      >
        {status === "sending" ? "Отправляем…" : "Отправить письмо ещё раз"}
      </motion.button>
      {status === "sent" && (
        <p role="status" className="text-sm text-accent">
          Письмо поставлено в очередь на отправку
        </p>
      )}
      {error && <FormError role="alert">{error}</FormError>}
    </motion.section>
  );
}
