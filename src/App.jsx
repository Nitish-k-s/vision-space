import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import DesignStudio from './pages/Dashboard';
import MyDesigns from './pages/MyDesigns';
import Auth from './pages/Auth';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<DesignStudio />} />
          <Route path="/designs" element={<MyDesigns />} />
          <Route path="/login" element={<Auth />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-b from-[#F7F7FB] to-white font-sans antialiased">
        <Navbar />
        <main>
          <AnimatedRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}
