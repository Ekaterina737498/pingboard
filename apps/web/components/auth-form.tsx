"use client";

import { useApolloClient, useMutation } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { sessionStarted } from "@/lib/auth-slice";
import { getErrorMessage } from "@/lib/error-message";
import { LOGIN, REGISTER } from "@/lib/operations";
import { withAuthLock } from "@/lib/refresh";
import {
  loginSchema,
  registerSchema,
  type AuthFormValues,
} from "@/lib/schemas";
import { useAppDispatch } from "@/lib/store";
import { FormError } from "./form-error";
import { GoogleSignIn } from "./google-sign-in";
import { fadeUp, press, riseItem, spring, staggerList } from "./motion-presets";
import { Radar } from "./radar";
import { TextField } from "./text-field";
import { useShake } from "./use-shake";

const TEXT = {
  login: { title: "С возвращением", submit: "Войти" },
  register: { title: "Создайте аккаунт", submit: "Создать аккаунт" },
} as const;

const TABS = [
  { mode: "login", label: "Вход", href: "/login" },
  { mode: "register", label: "Регистрация", href: "/register" },
] as const;

export function AuthForm({ mode }: { mode: keyof typeof TEXT }) {
  const text = TEXT[mode];
  const dispatch = useAppDispatch();
  const client = useApolloClient();
  const [login] = useMutation(LOGIN);
  const [createUser] = useMutation(REGISTER);
  const [serverError, setServerError] = useState<string | null>(null);
  const [shakeRef, shake] = useShake();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(mode === "login" ? loginSchema : registerSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = async (input: AuthFormValues) => {
    setServerError(null);
    try {
      if (mode === "register") {
        await createUser({ variables: { input } });
      }
      const { data } = await withAuthLock(() =>
        login({ variables: { input } }),
      );
      if (!data) throw new Error("Empty response");

      await client.clearStore();
      // Next.js может сохранить страницу в памяти: не оставляем в ней пароль.
      reset();
      dispatch(sessionStarted(data.login.accessToken));
    } catch (error) {
      setServerError(getErrorMessage(error));
      shake();
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-wrap items-center justify-center gap-x-14 gap-y-8 px-4 pb-12">
      <motion.div
        {...fadeUp}
        className="flex max-w-md flex-1 basis-80 flex-col items-center gap-5"
      >
        <div className="w-full max-w-56 sm:max-w-[400px]">
          <Radar />
        </div>
        <p className="text-center leading-relaxed text-muted">
          Проверяем ваши сайты раз в минуту и пишем, когда сайт перестаёт
          отвечать.
        </p>
      </motion.div>

      <div ref={shakeRef} className="w-full max-w-sm">
        <motion.div
          variants={staggerList}
          initial="hidden"
          animate="visible"
          className="surface flex flex-col gap-4 p-6"
        >
          <nav
            aria-label="Вход или регистрация"
            className="grid grid-cols-2 rounded-2xl border border-line p-1"
          >
            {TABS.map((tab) => (
              <Link
                key={tab.mode}
                href={tab.href}
                aria-current={tab.mode === mode ? "page" : undefined}
                className="relative flex min-h-11 items-center justify-center text-sm font-bold text-muted aria-[current=page]:text-on-accent"
              >
                {tab.mode === mode && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-accent"
                    // Подложка приезжает со стороны соседней вкладки.
                    initial={{ x: mode === "login" ? "100%" : "-100%" }}
                    animate={{ x: "0%" }}
                    transition={spring}
                  />
                )}
                <span className="relative">{tab.label}</span>
              </Link>
            ))}
          </nav>

          <motion.h1 variants={riseItem} className="text-2xl font-extrabold">
            {text.title}
          </motion.h1>

          <motion.form
            variants={riseItem}
            onSubmit={(event) => void handleSubmit(submit, shake)(event)}
            noValidate
            className="flex flex-col gap-4"
          >
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <TextField
              label="Пароль"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              error={errors.password?.message}
              {...register("password")}
            />

            {serverError && <FormError role="alert">{serverError}</FormError>}

            <motion.button
              {...press}
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
            >
              {isSubmitting ? "Подождите…" : text.submit}
            </motion.button>
          </motion.form>

          <motion.div variants={riseItem}>
            {/* useSearchParams внутри требует границу Suspense. */}
            <Suspense>
              <GoogleSignIn />
            </Suspense>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
