import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import GallerySection from "@/components/GallerySection";
import ServicesSection from "@/components/ServicesSection";
import PricingSection from "@/components/PricingSection";
import MenuSection from "@/components/MenuSection";
import BookingSection from "@/components/BookingSection";
import FAQSection from "@/components/FAQSection";
import ContactSection from "@/components/ContactSection";
import StickyBookingBar from "@/components/StickyBookingBar";
import Footer from "@/components/Footer";

const Index = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main>
      <HeroSection />
      <AboutSection />
      <GallerySection />
      <ServicesSection />
      <PricingSection />
      <MenuSection />
      <BookingSection />
      <FAQSection />
      <ContactSection />
    </main>
    <Footer />
    <StickyBookingBar />
  </div>
);

export default Index;
