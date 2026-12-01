"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ADD_SITE, REMOVE_SITE, SITES, type Site } from "@/lib/operations";
import { AddSiteForm } from "./add-site-form";
import { ConfirmDialog } from "./confirm-dialog";
import { FormError } from "./form-error";
import { fadeUp, spring } from "./motion-presets";
import { SiteCard } from "./site-card";
import { SiteStats, SitesSkeleton } from "./site-stats";

// API проверяет сайты раз в минуту, поэтому чаще спрашивать нет смысла.
const POLL_INTERVAL_MS = 30_000;

export function SitesSection() {
  const { data, loading, error } = useQuery(SITES, {
    pollInterval: POLL_INTERVAL_MS,
  });
  const refetch = { refetchQueries: [SITES], awaitRefetchQueries: true };
  const [addSite] = useMutation(ADD_SITE, refetch);
  const [removeSite, removeState] = useMutation(REMOVE_SITE, refetch);

  const [siteToRemove, setSiteToRemove] = useState<Site | null>(null);

  const openDialog = (site: Site) => {
    removeState.reset(); // Убираем ошибку от прошлой попытки.
    setSiteToRemove(site);
  };

  const confirmRemove = async (site: Site) => {
    try {
      await removeSite({ variables: { id: site.id } });
      setSiteToRemove(null);
    } catch {
      // Окно остаётся открытым и показывает removeState.error.
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold">Мои сайты</h1>

      {data && <SiteStats sites={data.sites} />}

      <AddSiteForm
        onAdd={async (input) => {
          await addSite({ variables: { input } });
        }}
      />

      {loading && !data && <SitesSkeleton />}
      {error && <FormError role="alert">Не удалось обновить список</FormError>}
      {data?.sites.length === 0 && (
        <motion.p {...fadeUp} className="py-8 text-center text-muted">
          Пока нет ни одного сайта. Добавьте первый.
        </motion.p>
      )}

      <ul className="relative flex flex-col gap-3">
        {/* popLayout сразу освобождает место удаляемой карточки. */}
        <AnimatePresence mode="popLayout">
          {data?.sites.map((site, index) => (
            <motion.li
              key={site.id}
              layout
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                transition: { ...spring, delay: Math.min(index, 6) * 0.08 },
              }}
              exit={{
                opacity: 0,
                x: 90,
                scale: 0.9,
                transition: { duration: 0.3, ease: "easeIn" },
              }}
              transition={spring}
            >
              <SiteCard site={site} onRemove={() => openDialog(site)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <AnimatePresence>
        {siteToRemove && (
          <ConfirmDialog
            title={`Удалить «${siteToRemove.name}»?`}
            description="Сайт и история его проверок будут удалены без возможности восстановления."
            confirmLabel="Удалить"
            pending={removeState.loading}
            error={removeState.error ? "Не удалось удалить сайт" : null}
            onConfirm={() => confirmRemove(siteToRemove)}
            onCancel={() => setSiteToRemove(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
