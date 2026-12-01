"use client";

import { motion } from "motion/react";
import type { Site } from "@/lib/operations";
import { AnimatedNumber } from "./animated-number";
import { riseItem, staggerList } from "./motion-presets";

export function SiteStats({ sites }: { sites: Site[] }) {
  const stats = [
    { label: "всего", value: sites.length, color: "" },
    {
      label: "работают",
      value: sites.filter((site) => site.lastCheck?.ok).length,
      color: "text-accent",
    },
    {
      label: "недоступны",
      value: sites.filter((site) => site.lastCheck?.ok === false).length,
      color: "text-bad",
    },
  ];

  return (
    <motion.dl
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-3 gap-3"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={riseItem}
          whileHover={{ y: -3 }}
          className="surface surface-hover flex flex-col-reverse p-3 sm:p-4"
        >
          <dt className="text-xs text-muted sm:text-sm">{stat.label}</dt>
          <dd className={`font-mono text-3xl font-semibold ${stat.color}`}>
            <AnimatedNumber value={stat.value} />
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}

export function SitesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Загрузка списка"
      className="flex flex-col gap-3"
    >
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className="surface h-24"
          animate={{ opacity: [0.35, 0.85, 0.35] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.2 }}
        />
      ))}
    </div>
  );
}
