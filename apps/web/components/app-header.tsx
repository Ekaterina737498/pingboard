import Link from "next/link";
import { StatusDot } from "./status-dot";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4">
      <Link href="/" className="flex min-h-11 items-center gap-3">
        <StatusDot tone="up" />
        <span className="text-xl font-extrabold">PingBoard</span>
      </Link>
      <ThemeToggle />
    </header>
  );
}
