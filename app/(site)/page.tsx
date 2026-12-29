import { Hero } from "@/components/hero/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Features } from "@/components/marketing/features";
import { PrivacySection } from "@/components/marketing/privacy-section";
import { FAQ } from "@/components/marketing/faq";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Reel",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  description:
    "Preview and download high-resolution videos, audio streams, and photo carousels from supported online sources.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <HowItWorks />
      <Features />
      <PrivacySection />
      <FAQ />
    </>
  );
}
