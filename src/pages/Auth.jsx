import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all fields.');
      return;
    }

    const users = JSON.parse(localStorage.getItem('visionspace_users') || '[]');

    if (isLogin) {
      const user = users.find((u) => u.email === email && u.password === password);
      if (user) {
        localStorage.setItem('visionspace_currentUser', JSON.stringify(user));
        navigate('/dashboard');
      } else {
        setError('Invalid email or password.');
      }
    } else {
      if (users.find((u) => u.email === email)) {
        setError('An account with this email already exists.');
        return;
      }
      const newUser = { id: Date.now(), name, email, password, createdAt: new Date().toISOString() };
      users.push(newUser);
      localStorage.setItem('visionspace_users', JSON.stringify(users));
      localStorage.setItem('visionspace_currentUser', JSON.stringify(newUser));
      setSuccess('Account created! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 1200);
    }
  };

  const inputClass = "w-full px-4 py-3.5 rounded-xl bg-[#FAF8F5] border border-black/[0.06] text-[#3D342B] text-sm placeholder:text-[#A8A19A] focus:outline-none focus:ring-2 focus:ring-[#8C7D6B]/30 focus:border-[#8C7D6B]/30 transition-all duration-300";

  return (
    <div className="min-h-[calc(100vh-70px)] flex items-center justify-center px-6 py-16 relative overflow-hidden">
      {/* Subtle background blurs */}
      <div className="absolute top-20 -left-40 w-[500px] h-[500px] bg-[#8C7D6B]/[0.03] rounded-full blur-[120px]" />
      <div className="absolute bottom-10 -right-40 w-[400px] h-[400px] bg-[#A9927D]/[0.03] rounded-full blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white rounded-3xl p-8 md:p-10 relative overflow-hidden border border-black/[0.06] shadow-xl shadow-black/[0.03]">
          {/* Header */}
          <div className="text-center mb-8 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-[#8C7D6B] to-[#A9927D] flex items-center justify-center shadow-lg shadow-[#8C7D6B]/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-extrabold text-[#3D342B] tracking-tight"
            >
              {isLogin ? 'Welcome back' : 'Create your account'}
            </motion.h2>
            <p className="mt-1.5 text-sm text-[#A8A19A]">
              {isLogin ? 'Sign in to continue to VisionSpace' : 'Start designing your dream space'}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex bg-[#FAF8F5] rounded-xl p-1 mb-7 border border-black/[0.04]">
            <button
              onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                isLogin ? 'bg-white text-[#3D342B] shadow-sm border border-black/[0.04]' : 'text-[#A8A19A] hover:text-[#8A8175]'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                !isLogin ? 'bg-white text-[#3D342B] shadow-sm border border-black/[0.04]' : 'text-[#A8A19A] hover:text-[#8A8175]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <label className="block text-xs font-semibold text-[#8A8175] mb-1.5 ml-1">Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe" className={inputClass} />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-semibold text-[#8A8175] mb-1.5 ml-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" className={inputClass} />
            </div>

            <div className="relative">
              <label className="block text-xs font-semibold text-[#8A8175] mb-1.5 ml-1">Password</label>
              <input type={showPassword ? 'text' : 'password'} value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" className={inputClass} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[38px] text-[#A8A19A] hover:text-[#8C7D6B] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showPassword ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}
                </svg>
              </button>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-red-500 text-xs px-4 py-2.5 rounded-xl bg-red-50 border border-red-100">{error}</motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-emerald-600 text-xs px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100">{success}</motion.div>
            )}

            <motion.button type="submit"
              whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(124,92,255,0.25)' }}
              whileTap={{ scale: 0.98 }}
              className="shimmer-btn w-full py-3.5 rounded-xl bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] text-white font-bold text-sm shadow-lg shadow-[#8C7D6B]/20 transition-all duration-300"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </motion.button>
          </form>

          {/* Demo hint */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center text-xs text-[#9CA3AF] mt-6"
          >
            Demo: <span className="text-[#8C7D6B] font-medium">demo@visionspace.com</span> / <span className="text-[#8C7D6B] font-medium">password123</span>
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
}
