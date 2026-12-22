import { About } from "@/components/landing/About";
import { ErasSection } from "@/components/landing/ErasSection";
import { FeaturedLocations } from "@/components/landing/FeaturedLocations";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getLocation, locations } from "@/data";

export default function HomePage() {
  const heroLocation = getLocation("wat-mahathat-sukhothai") ?? locations[0];
  return (
    <>
      <Hero location={heroLocation} />
      <FeaturedLocations locations={locations} />
      <ErasSection />
      <About />
      <SiteFooter />
    </>
  );
}
