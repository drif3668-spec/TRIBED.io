import { HomeExperience } from "@/components/home/HomeExperience";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { getPlans, getStrategies, getTestimonials } from "@/lib/db";

export default async function HomePage() {
  const [strategies, testimonials, plans] = await Promise.all([
    getStrategies(),
    getTestimonials(),
    getPlans()
  ]);

  return (
    <>
      <SiteHeader />
      <HomeExperience strategies={strategies} testimonials={testimonials} plans={plans} />
      <SiteFooter />
    </>
  );
}
