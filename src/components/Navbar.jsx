import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  // Update navbar if login state changes (using location as a trigger)
  useEffect(() => {
    const user = localStorage.getItem('visionspace_currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    } else {
      setCurrentUser(null);
    }
  }, [location]);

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
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="sticky top-0 z-50 h-[70px] flex items-center justify-between px-6 md:px-12 backdrop-blur-md bg-white/70 border-b border-gray-100/60"
    >
      <Link to="/" className="text-xl font-bold tracking-tight text-[#0F0F1A] hover:text-[#7C5CFF] transition-colors duration-300">
        VisionSpace
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        <ul className="flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            // Only show main links if logged in, except Home
            if (!currentUser && link.path !== '/') return null;
            
            return (
              <li key={link.label}>
                <Link
                  to={link.path}
                  className={`relative text-sm font-medium transition-colors duration-300 ${
                    isActive ? 'text-[#7C5CFF]' : 'text-[#5A5A6A] hover:text-[#7C5CFF]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-[22px] left-0 right-0 h-[2px] bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Auth Button */}
        <div className="flex items-center pl-6 border-l border-gray-200">
          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#0F0F1A] bg-gray-100 px-3 py-1.5 rounded-full">
                {currentUser.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-semibold text-[#5A5A6A] hover:text-red-500 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-sm font-semibold text-white bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] px-5 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              Log In
            </Link>
          )}
        </div>
      </div>

      {/* Hamburger */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="md:hidden flex flex-col gap-1.5 p-2"
        aria-label="Toggle menu"
      >
        <motion.span
          animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
          className="block w-5 h-0.5 bg-[#0F0F1A] rounded-full origin-center"
        />
        <motion.span
          animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
          className="block w-5 h-0.5 bg-[#0F0F1A] rounded-full"
        />
        <motion.span
          animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
          className="block w-5 h-0.5 bg-[#0F0F1A] rounded-full origin-center"
        />
      </button>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="absolute top-[70px] left-0 right-0 bg-white/95 backdrop-blur-lg border-b border-gray-100 shadow-lg md:hidden"
          >
            <ul className="flex flex-col py-4 px-6 gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                if (!currentUser && link.path !== '/') return null;
                return (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      onClick={() => setMenuOpen(false)}
                      className={`block py-3 text-sm font-medium transition-colors ${
                        isActive ? 'text-[#7C5CFF]' : 'text-[#5A5A6A] hover:text-[#7C5CFF]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              
              <li className="pt-4 mt-2 border-t border-gray-100">
                {currentUser ? (
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left py-3 text-sm font-semibold text-red-500"
                  >
                    Sign Out ({currentUser.name})
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="block text-center py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] rounded-xl"
                  >
                    Log In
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
