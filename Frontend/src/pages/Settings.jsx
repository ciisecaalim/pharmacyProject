import { useTheme } from "../theme/ThemeProvider";

export default function Settings() {
  const { theme, setTheme, isDark } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/40 to-gray-100 dark:from-slate-950 dark:via-slate-900 dark:to-black md:ml-10 mt-20 sm:mt-0">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <i className="fas fa-cog text-indigo-500/80" /> Settings
          </h1>
          <span className="hidden sm:inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <i className={`fas ${isDark ? "fa-moon" : "fa-sun"}`} />
            Current mode: <strong className="text-gray-700 dark:text-gray-200">{isDark ? "Dark" : "Light"}</strong>
          </span>
        </div>

        {/* Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Appearance card */}
          <section className="lg:col-span-2 rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/70 dark:ring-white/10 shadow-xl p-5">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Appearance</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Choose how the app looks. Your preference is saved on this device.
            </p>

            <div role="radiogroup" className="mt-4 grid gap-3 sm:grid-cols-3">
              <ThemeOption
                value="system"
                label="System"
                desc="Match OS setting"
                icon="fa-desktop"
                selected={theme === "system"}
                onSelect={() => setTheme("system")}
              />
              <ThemeOption
                value="light"
                label="Light"
                desc="Bright & clean"
                icon="fa-sun"
                selected={theme === "light"}
                onSelect={() => setTheme("light")}
              />
              <ThemeOption
                value="dark"
                label="Dark"
                desc="Low light"
                icon="fa-moon"
                selected={theme === "dark"}
                onSelect={() => setTheme("dark")}
              />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div className="text-sm text-gray-600 dark:text-gray-300">
                Active theme:{" "}
                <span className="font-semibold capitalize">{theme}</span>
              </div>
              {theme !== "system" && (
                <button
                  onClick={() => setTheme("system")}
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-gray-700 dark:text-gray-200"
                  title="Reset to System"
                >
                  <i className="fas fa-rotate-left" />
                  Reset to System
                </button>
              )}
            </div>
          </section>

          {/* Live preview */}
          <section className="rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/70 dark:ring-white/10 shadow-xl p-5">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Live Preview</h3>

            <div
              className={`mt-4 rounded-2xl p-4 ring-1 ring-gray-200/70 dark:ring-white/10 ${
                isDark
                  ? "bg-gradient-to-br from-slate-900 to-black"
                  : "bg-gradient-to-br from-white to-gray-50"
              }`}
            >
              {/* Header row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-600/90 text-white grid place-items-center">
                    <i className="fas fa-user" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">You</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">preview@example.com</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 ring-1 ring-indigo-200/70 dark:ring-indigo-800">
                  Sample Badge
                </span>
              </div>

              {/* Body blocks */}
              <div className="mt-4 space-y-2">
                <div className="h-3 rounded bg-gray-200/80 dark:bg-slate-700 w-3/4" />
                <div className="h-3 rounded bg-gray-200/80 dark:bg-slate-700 w-2/3" />
                <div className="h-3 rounded bg-gray-200/80 dark:bg-slate-700 w-1/2" />
              </div>

              {/* Footer chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-2 py-1 text-xs rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200/70 dark:ring-white/10">
                  Chip
                </span>
                <span className="px-2 py-1 text-xs rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200/70 dark:ring-white/10">
                  Another
                </span>
                <span className="px-2 py-1 text-xs rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200/70 dark:ring-white/10">
                  Accent
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              This preview adapts instantly as you switch themes.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ----------------- UI bits ----------------- */

function ThemeOption({ value, label, desc, icon, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`group relative text-left rounded-2xl p-4 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 transition
        ${selected ? "ring-2 ring-indigo-500 shadow-md" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl grid place-items-center bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300">
          <i className={`fas ${icon}`} />
        </div>
        <div className="flex-1">
          <div className="font-medium text-gray-900 dark:text-gray-100">{label}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{desc}</div>
        </div>
        {selected && (
          <i
            className="fas fa-check-circle text-indigo-600 dark:text-indigo-400 text-xl"
            aria-hidden="true"
          />
        )}
      </div>

      {/* tiny mock UI preview */}
      <div className="mt-3 grid grid-cols-3 gap-1 opacity-80">
        <span className="h-6 rounded-md bg-gray-100 dark:bg-slate-700 col-span-2" />
        <span className="h-6 rounded-md bg-gray-200 dark:bg-slate-600" />
        <span className="h-6 rounded-md bg-gray-100 dark:bg-slate-700 col-span-3" />
      </div>

      <span className="sr-only">Select {label} theme</span>
    </button>
  );
}
