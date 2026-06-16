import { BrainCircuit, LayoutDashboard, Plus, Search, Sparkles, Tags } from "lucide-react";
import type { PropsWithChildren } from "react";
import type { ViewKey } from "../types";

interface AppShellProps extends PropsWithChildren {
  activeView: ViewKey;
  onNavigate: (view: ViewKey) => void;
  onCreateNote: () => void;
}

const navItems: Array<{ key: ViewKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "notes", label: "Notes", icon: Search },
  { key: "categories", label: "Categories", icon: Tags }
];

export function AppShell({ activeView, onNavigate, onCreateNote, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background/90 text-text">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-background/80 px-4 py-5 backdrop-blur-xl lg:block">
        <button
          type="button"
          onClick={() => onNavigate("dashboard")}
          className="focus-ring flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/25">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-semibold">Nexus Notes AI</p>
            <p className="text-xs text-muted">Intelligent organization system</p>
          </div>
        </button>

        <nav className="mt-8 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-white/10 text-text shadow-inner"
                    : "text-muted hover:bg-white/5 hover:text-text"
                }`}
              >
                <Icon className={active ? "h-4 w-4 text-accent" : "h-4 w-4"} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onCreateNote}
          className="focus-ring mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create Note
        </button>

        <div className="surface-border mt-8 rounded-lg bg-surface/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-text">
            <Sparkles className="h-4 w-4 text-accent" />
            AI Organization
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">
            User categories stay intact while AI handles divisions, references, and duplicate detection.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-white/10 bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="focus-ring flex min-w-0 items-center gap-2 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <span className="truncate text-sm font-semibold">Nexus Notes AI</span>
          </button>
          <button
            type="button"
            onClick={onCreateNote}
            aria-label="Create note"
            title="Create note"
            className="focus-ring rounded-lg bg-primary p-2 text-white"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-3 grid grid-cols-3 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-label={item.label}
                title={item.label}
                className={`focus-ring flex items-center justify-center rounded-lg px-2 py-2 transition ${
                  active ? "bg-white/10 text-accent" : "text-muted hover:bg-white/5 hover:text-text"
                }`}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </nav>
      </header>

      <main className="lg:pl-72">
        <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
