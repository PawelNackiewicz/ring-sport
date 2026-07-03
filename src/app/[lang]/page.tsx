import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { IntentCards } from "@/components/sections/intent-cards";
import { ProductHighlights } from "@/components/sections/product-highlights";
import { FacilitySection } from "@/components/sections/facility-section";
import { RingsAndCages } from "@/components/sections/rings-and-cages";
import { ProcessSection } from "@/components/sections/process-section";
import { TrustSection } from "@/components/sections/trust-section";
import { GuideSection } from "@/components/sections/guide-section";
import { ContactSection } from "@/components/sections/contact-section";
import { Footer } from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <IntentCards />
        <ProductHighlights />
        <FacilitySection />
        <RingsAndCages />
        <ProcessSection />
        <TrustSection />
        <GuideSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
