import { Layers } from "lucide-react";
import { HomePage } from "@/pages/home";

export function App() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center gap-2 px-4">
          <Layers className="size-5 text-primary" aria-hidden="true" />
          <span className="font-semibold">Security Operations Stack Explorer</span>
        </div>
      </header>
      <main>
        <HomePage />
      </main>
    </div>
  );
}
