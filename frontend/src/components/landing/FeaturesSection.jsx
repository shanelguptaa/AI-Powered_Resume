import React from 'react';
import { FileText, Zap, CheckCircle } from 'lucide-react';
import FadeInUp from '../FadeInUp';

const FeaturesSection = () => (
  <section id="features" className="py-24 relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-[#2F9F8F] font-semibold tracking-wide uppercase text-sm mb-3">Core Features</h2>
        <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Everything you need to beat the ATS</h3>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[
          { icon: <FileText size={24} />, title: 'Smart ATS Scoring', desc: 'Get a comprehensive score based on keywords and formatting.' },
          { icon: <Zap size={24} />, title: 'AI Resume Insights', desc: 'Identify strengths and uncover weak points holding you back.' },
          { icon: <CheckCircle size={24} />, title: 'Keyword Matching', desc: 'See exactly which crucial skills you are missing.' }
        ].map((feature, idx) => (
          <FadeInUp key={idx} delay={idx * 100}>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#2F9F8F] to-[#5FBFB2] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
              <div className="w-14 h-14 rounded-xl bg-teal-50 text-[#2F9F8F] flex items-center justify-center mb-6 group-hover:bg-[#2F9F8F] group-hover:text-white transition-colors">{feature.icon}</div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          </FadeInUp>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;