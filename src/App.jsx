import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FeatureCards from './components/FeatureCards';
import SecondaryCTA from './components/SecondaryCTA';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F7FB] to-white font-sans antialiased">
      <Navbar />
      <main>
        <HeroSection />
        <FeatureCards />
        <SecondaryCTA />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
