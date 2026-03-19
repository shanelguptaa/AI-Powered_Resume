import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled || !isHome ? 'bg-white/80 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2F9F8F] to-[#5FBFB2] flex items-center justify-center text-white font-bold text-xl shadow-lg">A</div>
          <span className="text-xl font-bold tracking-tight text-gray-900">ATSBoost <span className="text-[#2F9F8F]">AI</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 font-medium text-gray-600">
          {isHome ? (
            <>
              <a href="#features" className="hover:text-[#2F9F8F] transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-[#2F9F8F] transition-colors">How it Works</a>
            </>
          ) : (
            <Link to="/" className="hover:text-[#2F9F8F] transition-colors">Home</Link>
          )}
          
          {user && (
            <Link to="/dashboard" className="hover:text-[#2F9F8F] transition-colors text-[#2F9F8F] font-semibold">Dashboard</Link>
          )}
          
          <div className="flex items-center gap-4 ml-4">
            {user ? (
              <button onClick={handleLogout} className="text-gray-700 hover:text-red-500 transition-colors font-medium">Logout</button>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-[#2F9F8F] transition-colors font-medium">Log In</Link>
                <Link to="/signup" className="bg-[#2F9F8F] hover:bg-[#1F6F64] text-white px-5 py-2.5 rounded-full font-medium transition-all shadow-md hover:-translate-y-0.5">Get Started</Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-gray-700" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 flex flex-col p-4 gap-4">
          <Link to="/" className="p-2 text-gray-600 font-medium" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          
          {user && (
            <Link to="/dashboard" className="p-2 text-[#2F9F8F] font-bold" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
          )}
          
          <hr className="border-gray-100" />
          
          {user ? (
             <button onClick={handleLogout} className="w-full text-center p-2 text-red-500 font-medium">Logout</button>
          ) : (
            <>
              <Link to="/login" className="w-full text-center p-2 text-gray-700 font-medium" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
              <Link to="/signup" className="w-full text-center bg-[#2F9F8F] text-white p-3 rounded-lg font-medium" onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;