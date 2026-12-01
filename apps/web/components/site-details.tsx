"use client";

import { useQuery } from "@apollo/client/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getErrorMessage } from "@/lib/error-message";
import { SITE_PAGE } from "@/lib/operations";
import { ChecksTable } from "./checks-table";
import { FormError } from "./form-error";
import { fadeUp, riseItem, staggerList } from "./motion-presets";
import { StatusDot } from "./status-dot";
import { UptimeRing } from "./uptime-ring";

export function SiteDetails() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useQuery(SITE_PAGE, {
    variables: { id },
    pollInterval: 30_000,
  });

  const lastCheck = data?.siteChecks[0];
  const tone = !lastCheck ? "wait" : lastCheck.ok ? "up" : "down";

  return (
    <motion.main
      {...fadeUp}
      className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-12"
    >
      <Link href="/" className="btn btn-ghost self-start">
        ← Все сайты
      </Link>

      {loading && !data && <p className="text-muted">Загрузка…</p>}
      {error && <FormError role="alert">{getErrorMessage(error)}</FormError>}

      {data && (
        <motion.div
          // Другой сайт — другой key: анимации начинаются заново.
          key={data.site.id}
          variants={staggerList}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-5"
        >
          <motion.div
            variants={riseItem}
            className="surface flex flex-wrap items-center gap-7 p-6"
          >
            <UptimeRing value={data.siteUptime} />
            <div className="min-w-0 flex-1 basis-60">
              <div className="flex items-center gap-4">
                <StatusDot tone={tone} />
                <h1 className="min-w-0 text-3xl font-extrabold wrap-break-word">
                  {data.site.name}
                </h1>
              </div>
              <a
                href={data.site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block font-mono text-sm break-all text-muted underline"
              >
                {data.site.url}
              </a>
            </div>
          </motion.div>

          <motion.h2 variants={riseItem} className="text-xl font-extrabold">
            Последние проверки
          </motion.h2>
          <motion.div variants={riseItem}>
            <ChecksTable checks={data.siteChecks} />
          </motion.div>
        </motion.div>
      )}
    </motion.main>
  );
}
