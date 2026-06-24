'use client';

import HeroSection from '@/components/sections/HeroSection';
import TrustBadges from '@/components/sections/TrustBadges';
import ProblemSection from '@/components/sections/ProblemSection';
import SolutionSection from '@/components/sections/SolutionSection';
import DemoSection from '@/components/sections/DemoSection';
import EnterpriseSecuritySection from '@/components/sections/EnterpriseSecuritySection';
import ZeroFPSection from '@/components/sections/ZeroFPSection';
import ComparisonSection from '@/components/sections/ComparisonSection';
import PricingSection from '@/components/sections/PricingSection';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './main.css';

export default function Home() {
   return (
      <>
         <Header />
         {/* Hero */}
         <HeroSection />

         {/* Trust Indicators */}
         <TrustBadges />

         {/* Problem Definition */}
         <ProblemSection />

         {/* Solution */}
         <SolutionSection />

         {/* Live Demo */}
         <DemoSection />

         {/* Enterprise Security - 소스 비업로드 모델 */}
         <EnterpriseSecuritySection />

         {/* Zero-FP 품질 관리 체계 */}
         <ZeroFPSection />

         {/* Comparison */}
         <ComparisonSection />

         {/* Pricing */}
         <PricingSection />
         <Footer />
      </>
   );
}
