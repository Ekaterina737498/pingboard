import { motion } from "motion/react";
import type { Check } from "@/lib/operations";

const COLUMNS = ["Время", "Результат", "Код", "Ответ", "Ошибка"];

export function ChecksTable({ checks }: { checks: Check[] }) {
  if (checks.length === 0) {
    return (
      <p className="text-muted">
        Проверок пока нет. Первая появится примерно через минуту.
      </p>
    );
  }

  return (
    // На узком экране прокручивается только таблица, а не вся страница.
    <div className="surface overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {checks.map((check, index) => (
            <motion.tr
              key={check.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              // Дальше десятой строки задержка не растёт.
              transition={{ delay: Math.min(index, 10) * 0.05 }}
              className="border-b border-line font-mono last:border-0"
            >
              <td className="px-3 py-2 whitespace-nowrap">
                {new Date(check.checkedAt).toLocaleString("ru-RU")}
              </td>
              <td
                className={`px-3 py-2 ${check.ok ? "text-accent" : "text-bad"}`}
              >
                {check.ok ? "Успешно" : "Сбой"}
              </td>
              <td className="px-3 py-2">{check.statusCode ?? "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {check.responseTimeMs === null
                  ? "—"
                  : `${check.responseTimeMs} мс`}
              </td>
              <td className="px-3 py-2">{check.error ?? "—"}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
