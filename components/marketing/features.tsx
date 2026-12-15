import { Clock3, Layers, LockKeyhole } from "lucide-react";

const FEATURES = [
  {
    icon: Layers,
    title: "Choose from available formats",
    body: "The options depend on what the source provides. Pick a video, audio, or image format when it's available.",
  },
  {
    icon: Clock3,
    title: "Files are kept temporarily",
    body: "A file is prepared on our server so it can be delivered to your device, then removed after transfer or expiry.",
  },
  {
    icon: LockKeyhole,
    title: "Site restrictions still apply",
    body: "Reel can't access private links or content that requires signing in to its source.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-line/60 px-6 py-20 sm:py-28">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
            Before you download
          </h2>
          <p className="mt-3 max-w-sm leading-relaxed text-ink-muted">
            A few details about how Reel handles links and files.
          </p>
        </div>

        <div className="divide-y divide-line/70">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
              <Icon className="mt-0.5 h-5 w-5 flex-none text-ink-muted" strokeWidth={1.6} />
              <div>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
