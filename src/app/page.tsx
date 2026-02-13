import { HeroSection, FeaturesSection, CTASection } from "@/components/landing";

export default function LandingPage() {
  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <FeaturesSection />
      <CTASection />
    </div>
  );
}
