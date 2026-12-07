
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FeatureSection from "../components/FeatureSection";
import HowItWorksSection from "../components/HowItWorksSection";
import CTASection from "../components/CTASection";
import Footer from "../components/Footer";

function LandingPage() {
  return (
    <main
      id="top"
      className="min-h-screen overflow-hidden bg-[#f8f4e6] text-[#252a35]"
    >
      <Navbar />
      <HeroSection />
      <FeatureSection />
      <HowItWorksSection />
      <CTASection />
      <Footer />
    </main>
  );
}

export default LandingPage;
