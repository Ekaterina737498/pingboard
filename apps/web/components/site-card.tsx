"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { Site } from "@/lib/operations";
import { press } from "./motion-presets";
import { StatusDot, type Tone } from "./status-dot";

type Props = {
  site: Site;
  onRemove: () => void;
};

function getStatus({ lastCheck }: Site): {
  label: string;
  tone: Tone;
  color: string;
} {
  if (!lastCheck) {
    return { label: "Ожидает проверки", tone: "wait", color: "text-muted" };
  }
  return lastCheck.ok
    ? { label: "Работает", tone: "up", color: "text-accent" }
    : { label: "Недоступен", tone: "down", color: "text-bad" };
}

function getDetails({ lastCheck }: Site) {
  if (!lastCheck) return null;

  return [
    lastCheck.statusCode ? `HTTP ${lastCheck.statusCode}` : lastCheck.error,
    lastCheck.responseTimeMs !== null && `${lastCheck.responseTimeMs} мс`,
    `проверен в ${new Date(lastCheck.checkedAt).toLocaleTimeString("ru-RU")}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function SiteCard({ site, onRemove }: Props) {
  const status = getStatus(site);
  const details = getDetails(site);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="surface surface-hover relative flex flex-wrap items-center gap-4 overflow-hidden px-5 py-4"
    >
      {/* Блик «сканирует» карточку, пока нет первого результата. */}
      {!site.lastCheck && !reduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-glow to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }}
        />
      )}
      <StatusDot tone={status.tone} />
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="truncate text-lg font-extrabold">
          <Link href={`/sites/${site.id}`} className="hover:text-accent">
            {site.name} <span aria-hidden="true">→</span>
          </Link>
        </h2>
        <p className="truncate font-mono text-xs text-muted">{site.url}</p>
        {/* Новый key плавно показывает изменившийся статус. */}
        <motion.p
          key={status.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm"
        >
          <strong className={status.color}>{status.label}</strong>
          {details && <span className="text-muted"> · {details}</span>}
        </motion.p>
      </div>
      <motion.button
        {...press}
        type="button"
        onClick={onRemove}
        aria-label={`Удалить ${site.name}`}
        className="btn btn-danger"
      >
        Удалить
      </motion.button>
    </motion.div>
  );
}
