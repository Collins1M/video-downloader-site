"use client";

import { useRef } from "react";
import { Link2, X, Loader2 } from "lucide-react";

export function UrlInputForm({
  url,
  onUrlChange,
  onSubmit,
  disabled,
  themePrimary,
}: {
  url: string;
  onUrlChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  themePrimary?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onUrlChange(text.trim());
      inputRef.current?.focus();
    } catch {
      inputRef.current?.focus();
    }
  }

  return (
    <form
      className="w-full"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && url.trim()) onSubmit();
      }}
    >
      <div className="glass-card flex items-center gap-3 rounded-2xl px-4 py-4 transition-all focus-within:border-amber/60 focus-within:ring-2 focus-within:ring-amber/20 sm:px-6 sm:py-5">
        <Link2 className="hidden h-5 w-5 flex-none text-ink-muted sm:block" strokeWidth={1.5} />

        <input
          ref={inputRef}
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Video URL"
          placeholder="Paste a video link"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          disabled={disabled}
          className="min-w-0 flex-1 bg-transparent font-mono text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none disabled:opacity-50 sm:text-base"
        />

        {url ? (
          <button
            type="button"
            onClick={() => onUrlChange("")}
            aria-label="Clear URL"
            className="flex-none rounded-lg p-2 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePaste}
            className="flex-none rounded-lg px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
          >
            Paste
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={disabled || !url.trim()}
        style={themePrimary ? { background: themePrimary } : undefined}
        className="group mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber py-4 font-display text-base font-semibold tracking-tight text-void shadow-lg transition-all hover:opacity-95 hover:shadow-amber/25 disabled:cursor-not-allowed disabled:bg-surface-raised disabled:text-ink-muted sm:mx-auto sm:w-auto sm:px-12"
      >
        {disabled && <Loader2 className="h-5 w-5 animate-spin" />}
        {disabled ? "Checking link…" : "Check link"}
      </button>
    </form>
  );
}
