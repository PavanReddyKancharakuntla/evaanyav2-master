import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../UI/Button';

export const Footer = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleScrollTo = (elementId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation to complete before scrolling
      setTimeout(() => {
        const element = document.getElementById(elementId);
        element?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const element = document.getElementById(elementId);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    const phone = "+918977744602";
    const message = encodeURIComponent(
      "Hi Evaanya Interiors! I'm reaching out via the website contact link. I'd like to know more about your services."
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <footer className="py-20 text-white" style={{ backgroundColor: 'rgb(61, 32, 11)' }}>
      <div className="container mx-auto px-6 md:px-12">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-center md:text-left">
            Ready to transform your home?
          </h2>
          <Link to="/builder/homeType">
            <Button
              variant="outline"
              className="rounded-full !border-white/20 !text-white hover:!bg-white hover:!text-black px-8 py-3 text-base font-normal bg-white/5 backdrop-blur-sm"
            >
              Get Started
            </Button>
          </Link>
        </div>

        {/* Divider */}
        <hr className="border-white/10 mb-16" />

        {/* Bottom Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">

          {/* Brand Column */}
          <div className="lg:col-span-6">
            <h3 className="text-3xl font-bold mb-4 font-sans lowercase">evaanya</h3>
            <p className="text-white/60 max-w-xs text-lg font-light leading-relaxed">
              Interior design firm with <br /> innovative solutions
            </p>
          </div>

          {/* Spacer */}
          <div className="hidden lg:block lg:col-span-2"></div>

          {/* Links Column 1 */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-white mb-6 text-lg">Evaanya</h4>
            <ul className="space-y-4">
              <li>
                <a href="/" onClick={handleHomeClick} className="text-white/70 hover:text-white transition-colors font-light cursor-pointer">
                  Home
                </a>
              </li>
              {/* Removed About Us */}
              <li>
                <Link to="/builder/homeType" className="text-white/70 hover:text-white transition-colors font-light">
                  Build Home
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-white mb-6 text-lg">Pages</h4>
            <ul className="space-y-4">
              <li>
                <a href="#faqs" onClick={(e) => { e.preventDefault(); handleScrollTo('faqs'); }} className="text-white/70 hover:text-white transition-colors font-light cursor-pointer">
                  FAQs
                </a>
              </li>
              <li>
                <a href="#" onClick={handleWhatsApp} className="text-white/70 hover:text-white transition-colors font-light cursor-pointer">
                  Contact
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </footer>
  );
};
