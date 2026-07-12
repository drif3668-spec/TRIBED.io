import { HomeExperience } from "@/components/home/HomeExperience";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { getPlans, getStrategies, getTestimonials } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const [strategies, testimonials, plans, user] = await Promise.all([
    getStrategies(),
    getTestimonials(),
    getPlans(),
    getCurrentUser()
  ]);

  return (
    <>
      <SiteHeader user={user} />
      <HomeExperience strategies={strategies} testimonials={testimonials} plans={plans} />
      <SiteFooter />
    </>
  );
}
