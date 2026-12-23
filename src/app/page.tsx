import { About } from "@/components/landing/About";
import { ErasSection } from "@/components/landing/ErasSection";
import { FeaturedLocations } from "@/components/landing/FeaturedLocations";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { pickFeatured } from "@/data";
import { getCatalog } from "@/data/catalog";

export const revalidate = 600;

export default async function HomePage() {
  const catalog = await getCatalog();
  const { locations } = catalog;
  const heroLocation = locations.find((l) => l.slug === "wat-mahathat-sukhothai") ?? locations[0];
  const featured = pickFeatured(locations.filter((l) => l !== heroLocation), 3);
  return (
    <>
      <Hero location={heroLocation} />
      <FeaturedLocations locations={featured} total={locations.length} />
      <ErasSection {...catalog} />
      <About />
      <SiteFooter locations={[...new Set([heroLocation, ...featured])]} />
    </>
  );
}
