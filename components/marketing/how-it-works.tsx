const STEPS = [
  {
    title: "Paste a link",
    body: "Drop in a public link from YouTube, Instagram, TikTok, X, and more.",
  },
  {
    title: "Preview & pick a format",
    body: "Inspect the media and choose MP4, MP3, GIF, or individual carousel slides.",
  },
  {
    title: "Download directly",
    body: "Save the file straight to your device with no sign-up or watermarks.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-line/60 px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
          How it works
        </h2>

        <div className="mt-9 grid gap-8 sm:grid-cols-3 sm:gap-10">
          {STEPS.map((step, index) => (
            <div key={step.title} className="border-t border-line pt-4">
              <p className="text-sm text-ink-muted">Step {index + 1}</p>
              <h3 className="mt-3 font-display text-lg font-medium">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
