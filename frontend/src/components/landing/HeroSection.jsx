import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle, Zap } from 'lucide-react';
import { useWindowSize } from '../../utils/hooks';
import FadeInUp from '../FadeInUp';
import { useAuth } from '../../context/AuthContext';

const HeroSection = () => {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleUploadClick = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#2F9F8F]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-[#5FBFB2]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="max-w-2xl">
            <FadeInUp delay={0}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-[#2F9F8F] text-sm font-semibold mb-6">
                <Zap size={16} className="fill-[#2F9F8F]" /><span>Powered by Advanced NLP Models</span>
              </div>
            </FadeInUp>
            <FadeInUp delay={100}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-gray-900">
                Analyze Your Resume with AI & <br className="hidden md:block" />
                <span className="gradient-text">Boost Your ATS Score</span>
              </h1>
            </FadeInUp>
            <FadeInUp delay={200}>
              <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-lg leading-relaxed">
                Stop getting rejected by automated systems. Our AI scans your resume, identifies missing keywords, and gives actionable insights.
              </p>
            </FadeInUp>
            <FadeInUp delay={300}>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={handleUploadClick} className="flex items-center justify-center gap-2 bg-[#2F9F8F] hover:bg-[#1F6F64] text-white px-8 py-4 rounded-full font-semibold text-lg transition-all shadow-lg shadow-[#2F9F8F]/30 hover:-translate-y-1">
                  <UploadCloud size={20} /> Upload Resume
                </button>
              </div>
            </FadeInUp>
          </div>
          {/* Hero Mockup */}
          <div className={`relative ${isMobile ? 'mt-12' : ''}`}>
            <FadeInUp delay={200}>
              <div className="relative w-full max-w-lg mx-auto float-animation">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#2F9F8F] to-[#5FBFB2] rounded-2xl blur opacity-20"></div>
                <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col">
                  <div className="bg-gray-50 border-b border-gray-100 p-4 flex justify-between items-center">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                    <span className="text-xs font-medium text-gray-400">Analysis Report</span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">ATS Score</h3>
                        <p className="text-sm text-gray-500">Software Engineer Role</p>
                      </div>
                      <div className="relative w-16 h-16 flex items-center justify-center bg-teal-50 rounded-full border-4 border-[#2F9F8F]">
                        <span className="text-[#2F9F8F] font-bold text-xl">86</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-3 rounded-lg flex items-start gap-3 border border-gray-100">
                        <CheckCircle className="text-[#2F9F8F] shrink-0 mt-0.5" size={18} />
                        <div>
                          <p className="text-sm font-semibold text-gray-800">Strong Action Verbs Found</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInUp>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;