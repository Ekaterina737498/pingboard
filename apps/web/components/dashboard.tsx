"use client";

import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { motion } from "motion/react";
import { sessionEnded } from "@/lib/auth-slice";
import { LOGOUT, ME, RESEND_VERIFICATION } from "@/lib/operations";
import { withAuthLock } from "@/lib/refresh";
import { useAppDispatch } from "@/lib/store";
import { EmailVerificationBanner } from "./email-verification-banner";
import { FormError } from "./form-error";
import { fadeUp, press } from "./motion-presets";
import { SitesSection } from "./sites-section";

export function Dashboard() {
  const dispatch = useAppDispatch();
  const client = useApolloClient();
  const { data, loading, error } = useQuery(ME);
  const [logout, logoutState] = useMutation(LOGOUT);
  const [resendVerification] = useMutation(RESEND_VERIFICATION);

  const onLogout = async () => {
    try {
      await withAuthLock(() => logout());
    } catch {
      return; // Ошибка показана через logoutState.error.
    }
    dispatch(sessionEnded());
    await client.clearStore();
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-12">
      <motion.div
        {...fadeUp}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <p className="min-w-0 text-sm break-all text-muted">
          {loading && "Загрузка…"}
          {data && (
            <>
              Вы вошли как{" "}
              <strong className="text-foreground">{data.me.email}</strong> (
              {data.me.role})
            </>
          )}
        </p>
        <motion.button
          {...press}
          type="button"
          onClick={onLogout}
          disabled={logoutState.loading}
          className="btn btn-ghost"
        >
          Выйти
        </motion.button>
      </motion.div>

      {logoutState.error && (
        <FormError role="alert">Не удалось выйти. Попробуйте ещё раз</FormError>
      )}
      {error && (
        <FormError role="alert">Не удалось загрузить профиль</FormError>
      )}

      {data && !data.me.emailVerifiedAt && (
        <EmailVerificationBanner
          onResend={async () => {
            await resendVerification();
          }}
        />
      )}

      <SitesSection />
    </main>
  );
}
