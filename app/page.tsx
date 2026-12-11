import { Hero } from "@/components/home/hero";
import { WhatWeDo } from "@/components/home/what-we-do";
import { FeaturedServices } from "@/components/home/featured-services";
import { WhyKarma } from "@/components/home/why-karma";
import { Ecosystem } from "@/components/home/ecosystem";
import { Process } from "@/components/home/process";
import { FinalCTA } from "@/components/home/final-cta";

export default function HomePage() {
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
