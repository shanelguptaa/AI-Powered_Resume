import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';

const LandingPage = () => (
  <>
    <HeroSection />
    <FeaturesSection />
    <section className="py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#2F9F8F] to-[#5FBFB2] rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">Ready to Land More Interviews?</h2>
            <Link to="/signup" className="inline-flex bg-white text-[#2F9F8F] hover:bg-gray-50 hover:scale-105 px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl items-center gap-2 mx-auto">
              Get Started Now <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default LandingPage;