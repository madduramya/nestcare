import Providers from "./Providers";
export default function AccessibleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Uses <Providers> so all pages share dark mode & speech settings.
    <Providers>
      {/* The dark/light theme will be applied by Providers */}
      <div className="min-h-[100svh] flex items-center justify-center p-6">
        <div className="w-full max-w-3xl rounded-2xl shadow-lg ring-1 ring-black/5">
          {children}
        </div>
      </div>
    </Providers>
  );
}

// layout.tsx wrapping all /accessible/* pages with <Providers>.
// Providers.tsx exposing UIContext (darkMode, speechOn, rate) + actions and persisting to localStorage.
// Shared components (StepHeader, ProgressBar, SpeechControls, StepNav) reading state via useUI().
// The step pages: /accessible → /accessible/email → /accessible/password → /accessible/confirm.
