"use client";

import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { FormError } from "./form-error";
import { press } from "./motion-presets";

const ERRORS: Record<string, string> = {
  google_unavailable: "Вход через Google на этом сервере не настроен",
  google_link:
    "Этот Google-аккаунт нельзя привязать к существующему. Войдите по паролю",
  google_failed: "Не удалось войти через Google. Попробуйте ещё раз",
};

export function GoogleSignIn() {
  const reason = useSearchParams().get("error");
  const message = reason ? ERRORS[reason] : undefined;

  return (
    <div className="flex flex-col gap-3">
      {/* Обычная ссылка: нужен полный переход браузера, а не роутинг Next.js. */}
      <motion.a {...press} href="/auth/google" className="btn btn-ghost w-full">
        Войти через Google
      </motion.a>
      {message && <FormError role="alert">{message}</FormError>}
    </div>
  );
}
