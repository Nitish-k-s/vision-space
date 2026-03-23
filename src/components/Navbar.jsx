import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Design Studio', path: '/dashboard' },
  { label: 'My Designs', path: '/designs' },
  { label: 'Login', path: '/login' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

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
      <ul className="hidden md:flex items-center gap-8">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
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
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
