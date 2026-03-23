import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import DesignStudio from './pages/Dashboard';
import MyDesigns from './pages/MyDesigns';
import Auth from './pages/Auth';

function ProtectedRoute({ children }) {
  const user = localStorage.getItem('visionspace_currentUser');
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<ProtectedRoute><DesignStudio /></ProtectedRoute>} />
          <Route path="/designs" element={<ProtectedRoute><MyDesigns /></ProtectedRoute>} />
          <Route path="/login" element={<Auth />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('visionspace_users') || '[]');
    if (users.length === 0) {
      const demoUser = {
        id: 1,
        name: 'Demo User',
        email: 'demo@visionspace.com',
        password: 'password123',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('visionspace_users', JSON.stringify([demoUser]));
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white font-sans antialiased relative">
        <div className="mesh-gradient-bg" />
        <div className="relative z-10">
          <Navbar />
          <main>
            <AnimatedRoutes />
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
