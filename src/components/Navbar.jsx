import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MagneticButton from './MagneticButton';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('visionspace_currentUser');
    if (user) setCurrentUser(JSON.parse(user));
    else setCurrentUser(null);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('visionspace_currentUser');
    setCurrentUser(null);
    setMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Design Studio', path: '/dashboard' },
    { label: 'My Designs', path: '/designs' },
  ];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      className={`sticky top-0 z-50 h-[70px] flex items-center justify-between px-6 md:px-12 transition-all duration-500
        ${scrolled 
          ? 'bg-white/80 backdrop-blur-2xl border-b border-black/[0.06] shadow-sm' 
          : 'bg-transparent border-b border-transparent'
        }`}
    >
      <Link to="/" className="relative group">
        <span className="text-xl font-bold tracking-tight text-[#3D342B]">
          VisionSpace
        </span>
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        <ul className="flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            if (!currentUser && link.path !== '/') return null;
            return (
              <li key={link.label}>
                <Link
                  to={link.path}
                  className={`relative px-1 py-2 text-sm font-semibold transition-all duration-300
                    ${isActive 
                      ? 'text-[#8C7D6B]' 
                      : 'text-[#8A8175] hover:text-[#3D342B]'
                    }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-underline"
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#8C7D6B]"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center pl-6 border-l border-black/[0.06]">
          {currentUser ? (
            <div className="flex items-center gap-6">
              <div className="px-4 py-1.5 rounded-full bg-[#FAF8F5] text-sm font-semibold text-[#3D342B]">
                {currentUser.name}
              </div>
              <button
                onClick={handleLogout}
                className="text-sm font-semibold text-[#8A8175] hover:text-[#3D342B] transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <MagneticButton strength={0.3}>
              <Link
                to="/login"
                className="shimmer-btn text-sm font-semibold text-white bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] px-6 py-2.5 rounded-full shadow-md shadow-[#8C7D6B]/20 hover:shadow-lg hover:shadow-[#8C7D6B]/30 transition-all duration-300 hover:scale-105"
              >
                Get Started
              </Link>
            </MagneticButton>
          )}
        </div>
      </div>

      {/* Hamburger */}
      <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden flex flex-col gap-1.5 p-2" aria-label="Toggle menu">
        <motion.span animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }} className="block w-5 h-0.5 bg-[#3D342B] rounded-full origin-center" />
        <motion.span animate={menuOpen ? { opacity: 0 } : { opacity: 1 }} className="block w-5 h-0.5 bg-[#3D342B] rounded-full" />
        <motion.span animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }} className="block w-5 h-0.5 bg-[#3D342B] rounded-full origin-center" />
      </button>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="absolute top-[70px] left-0 right-0 bg-white/95 backdrop-blur-xl border-b border-black/[0.06] shadow-lg md:hidden"
          >
            <ul className="flex flex-col py-4 px-6 gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                if (!currentUser && link.path !== '/') return null;
                return (
                  <li key={link.label}>
                    <Link to={link.path} onClick={() => setMenuOpen(false)}
                      className={`block py-3 px-4 rounded-xl text-sm font-medium transition-all
                        ${isActive ? 'text-[#8C7D6B] bg-[#8C7D6B]/[0.06]' : 'text-[#8A8175] hover:text-[#3D342B] hover:bg-black/[0.03]'}`}
                    >{link.label}</Link>
                  </li>
                );
              })}
              <li className="pt-4 mt-2 border-t border-black/[0.06]">
                {currentUser ? (
                  <button onClick={handleLogout} className="block w-full text-left py-3 px-4 text-sm font-semibold text-red-500">
                    Sign Out ({currentUser.name})
                  </button>
                ) : (
                  <Link to="/login" onClick={() => setMenuOpen(false)}
                    className="block text-center py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] rounded-xl">
                    Get Started
                  </Link>
                )}
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
