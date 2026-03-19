import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-white border-t border-gray-200 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
        <div className="col-span-2 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded bg-[#2F9F8F] flex items-center justify-center text-white font-bold text-sm">A</div>
            <span className="text-lg font-bold text-gray-900">ATSBoost <span className="text-[#2F9F8F]">AI</span></span>
          </div>
          <p className="text-gray-500 text-sm max-w-xs mb-6">The most advanced AI-powered resume analyzer built to help you beat applicant tracking systems and land your dream job.</p>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-4">Product</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><Link to="/" className="hover:text-[#2F9F8F]">Features</Link></li>
            <li><Link to="/dashboard" className="hover:text-[#2F9F8F]">ATS Score Checker</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><Link to="/" className="hover:text-[#2F9F8F]">About Us</Link></li>
            <li><Link to="/" className="hover:text-[#2F9F8F]">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-gray-400 text-sm">© {new Date().getFullYear()} ATSBoost AI. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;