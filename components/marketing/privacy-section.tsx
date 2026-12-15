import Link from "next/link";

export function PrivacySection() {
  return (
    <section className="border-t border-line/60 px-6 py-20 sm:py-28">
      <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
          What happens to your file
        </h2>
        <div className="space-y-3 leading-relaxed text-ink-muted">
          <p>
            Reel prepares the file on its server, then sends it to your device. The temporary file
            is removed after it is downloaded or expires.
          </p>
          <p className="text-sm">
            Reel doesn&apos;t provide a library of past downloads. See the{" "}
            <Link href="/privacy" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
              privacy policy
            </Link>{" "}
            for details.
          </p>
        </div>
      </div>
    </section>
  );
}
