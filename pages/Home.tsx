import React from 'react';
import HeroSection from '../components/landingPage/hero.Section';
import WhoWeAreSection from '@/components/landingPage/whoWeAre.Section';
import DesignPhilosophySection from '@/components/landingPage/DesignPhilosophy.Section';
import OurPromiseSection from '@/components/landingPage/OurPromise.Section';
import BrandsSection from '@/components/landingPage/Brands.Section';
import FAQSection from '@/components/landingPage/FAQ.section';
import CTASection from '@/components/landingPage/CTA.Section';

export const Home = () => {
  return (
    <div className="relative flex flex-col min-h-screen">

      {/* Hero Section */}
      <HeroSection />

      {/* Who We Are */}
      <WhoWeAreSection />

      {/* Design Philosophy */}
      <DesignPhilosophySection />

      {/* Our Promise */}
      <OurPromiseSection />

      {/* Brands */}
      <BrandsSection />

      {/* FAQ */}
      <FAQSection />

      {/* CTA */}
      <CTASection />

    </div>
  );
};