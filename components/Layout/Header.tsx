import { useState } from 'react';
import { Menu, User, LogOut, FolderHeart, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../UI/Button';
import { useAuth } from '../../context/AuthContext';
import { LoginModal } from '../Auth/LoginModal';
import { motion, AnimatePresence } from 'framer-motion';

export const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleScrollTo = (elementId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(elementId);
        element?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const element = document.getElementById(elementId);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Determine styles based on location
  const isHome = location.pathname === '/';
  const headerBgClass = isHome ? `fixed top-0 text-white border-transparent ${isMobileMenuOpen ? 'bg-[#0b0b0b]/40' : 'bg-transparent backdrop-blur-sm'}` : 'sticky top-0 bg-[#000000]';

  const mobileMenuBgClass = isHome ? 'text-white border-b border-white/10' : 'bg-[#000000] backdrop-blur-2xl text-white border-b border-white/10';

  return (
    <>
      {/* Hide header on mobile for customizer page (Customizer has its own mobile header) */}
      <header className={`z-[100] w-full transition-all duration-300 py-3 ${headerBgClass}`}>
        {isMobileMenuOpen && (<div className="absolute inset-0 backdrop-blur-sm z-0"></div>)}
        <div className="container mx-auto px-6 h-14 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex md:items-center pt-1 z-50" onClick={closeMobileMenu}>
            {/* Desktop: Always show Full Logo */}
            <img src="/EvaanyaLogoWhite.png" alt="Evanya Logo" className="hidden md:block h-6 w-auto object-contain" />

            {/* Mobile: Keep existing logic (Full on Home, Short on others) if desired, or just use Short everywhere on mobile for space? 
                User said "for desktop version". I'll keep mobile dynamic as it was, or maybe they want consistent mobile behavior too? 
                I will conservatively keep mobile dynamic: Home=Full, Other=Short. 
            */}
            <img
              src={isHome ? "/EvaanyaLogoWhite.png" : "/EvaanyaShortLogoWhite.svg"}
              alt="Evanya Logo"
              className="md:hidden h-7 w-auto object-contain"
            />
          </Link>


          {/* Right Side - Navigation & Actions */}
          <div className="flex items-center gap-8">
            {/* Navigation - Hidden on mobile */}
            <nav className={`hidden md:flex items-center gap-6 text-sm font-medium tracking-wide text-white`}>
              <Link to="#" onClick={(e) => { e.preventDefault(); handleScrollTo('faqs'); }} className="text-white transition-colors">FAQs</Link>
              <Link to="#" className="text-white transition-colors">Contact us</Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              {user ? (
                <div className="relative hidden md:block">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-3 focus:outline-none group"
                  >
                    <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20 bg-gray-800 relative group-hover:border-white/50 transition-colors">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'User'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Hide the broken image and show the letter avatar instead
                            (e.target as HTMLImageElement).style.display = 'none';
                            const parent = (e.target as HTMLImageElement).parentElement;
                            if (parent) {
                              parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gray-900 text-white text-sm font-light">${user.displayName ? user.displayName[0].toUpperCase() : 'U'}</div>`;
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-sm font-light">
                          {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
                        </div>
                      )}
                    </div>
                    <span className="text-white font-light text-sm group-hover:text-white transition-colors">
                      Hey {user.displayName ? user.displayName.split(' ')[0] : 'User'}!
                    </span>
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`absolute right-0 top-full mt-4 w-60 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 py-2 ${isHome ? 'bg-transparent backdrop-blur-xl' : 'bg-[#0b0b0b]'}`}
                      >
                        {isHome && (
                          <div className="absolute inset-0 bg-[#0b0b0b]/60 backdrop-blur-xl z-0"></div>
                        )}
                        <div className="px-2 space-y-1 relative z-10">
                          <Link
                            to="/profile"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <User className="w-4 h-4" />
                            My Profile
                          </Link>
                          <Link
                            to="/my-projects"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <FolderHeart className="w-4 h-4" />
                            My Projects
                          </Link>
                          <div className="h-px bg-white/10 my-1 mx-2"></div>
                          <button
                            onClick={() => {
                              handleLogout();
                              setIsProfileOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Backdrop to close on click outside */}
                  {isProfileOpen && (
                    <div
                      className="fixed inset-0 z-40 bg-transparent"
                      onClick={() => setIsProfileOpen(false)}
                    />
                  )}
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex h-9 px-4 text-sm border-white text-white hover:bg-white hover:border-white hover:text-black"
                  onClick={() => setIsLoginModalOpen(true)}
                >
                  Login
                </Button>
              )}

              {
                user && (
                  <button className="md:hidden p-2 z-50 relative" onClick={toggleMobileMenu}>
                    {isMobileMenuOpen ? (
                      <X className={`w-6 h-6 text-white`} />
                    ) : (
                      <Menu className={`w-6 h-6 text-white`} />
                    )}
                  </button>
                )
              }
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className={`md:hidden absolute top-full left-0 w-full overflow-hidden shadow-xl ${mobileMenuBgClass}`}
            >
              {isHome && (
                <div className="absolute inset-0 bg-[#0b0b0b]/40 backdrop-blur-sm z-0"></div>
              )}
              <div className="flex flex-col p-6 space-y-4 relative z-10">
                {user ? (
                  <>
                    <Link to="/profile" className={`flex items-center gap-2 text-md font-medium hover:text-gold transition-colors`} onClick={closeMobileMenu}>
                      <User className="w-5 h-5" /> Profile
                    </Link>
                    <Link to="/my-projects" className="flex items-center gap-2 text-md font-medium hover:text-gold transition-colors" onClick={closeMobileMenu}>
                      <FolderHeart className="w-5 h-5" /> My Projects
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-md font-medium text-red-500 hover:text-red-400 transition-colors text-left"
                    >
                      <LogOut className="w-5 h-5" /> Logout
                    </button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full justify-center"
                    onClick={() => {
                      setIsLoginModalOpen(true);
                      closeMobileMenu();
                    }}
                  >
                    Login
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  );
};
