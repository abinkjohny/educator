import { HeroSection } from "@/components/marketing/hero-section";
import { LabShowcaseSection } from "@/components/marketing/lab-showcase-section";
import { ModeComparisonSection } from "@/components/marketing/mode-comparison-section";
import { PrepAndOssSection } from "@/components/marketing/prep-and-oss-section";
import { TracksSection } from "@/components/marketing/tracks-section";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/");

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TracksSection />
      <ModeComparisonSection />
      <LabShowcaseSection />
      <PrepAndOssSection />
    </>
  );
}
