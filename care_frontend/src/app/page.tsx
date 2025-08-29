import Image from "next/image";
import Navbar from "@/components/Navbar/navbar";
import HeroSection from "@/components/HomePage/HeroSection/herosection";
import SignInOptions from "@/components/HomePage/SignInOptions/signinoptions";
import SecurityFeatures from "@/components/HomePage/FeatureSection/securityFeatures";
import HelpSection from "@/components/HomePage/helpSection/helpSection";
import Footer from "@/components/Footer/footer";
import ChatWidget from "@/components/Chatbot/ChatWidget";
export default function Home() {
  return (
    <div>
      <Navbar />
      <HeroSection />
      <SignInOptions />
      <SecurityFeatures />
      <ChatWidget/>
      <HelpSection />
      <Footer />
    </div>
  );
}
