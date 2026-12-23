import { Hero } from "@/components/home/hero";
import { WhatWeDo } from "@/components/home/what-we-do";
import { FeaturedServices } from "@/components/home/featured-services";
import { WhyKarma } from "@/components/home/why-karma";
import { Ecosystem } from "@/components/home/ecosystem";
import { Process } from "@/components/home/process";
import { FinalCTA } from "@/components/home/final-cta";
import { redirect } from "next/navigation";
import { REDDIT_ONLY } from "@/data/navigation";

export default function HomePage() {
  // While the site is Reddit-only, the home page sends visitors to /reddit.
  if (REDDIT_ONLY) redirect("/reddit");
  return (
    <>
      <Hero />
      <WhatWeDo />
      <FeaturedServices />
      <WhyKarma />
      <Ecosystem />
      <Process />
      <FinalCTA />
    </>
  );
}
