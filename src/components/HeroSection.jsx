import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import ImageGrid from './ImageGrid';
import MagneticButton from './MagneticButton';

const textReveal = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};
const wordReveal = {
  hidden: { opacity: 0, y: 40, rotateX: -40 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] } },
};

export default function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const orbScale = useTransform(scrollYProgress, [0, 1], [1, 1.3]);
  const orbOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden min-h-[calc(100vh-70px)] flex items-center">
      {/* Subtle ambient accents */}
      <motion.div style={{ scale: orbScale, opacity: orbOpacity }}
        className="absolute top-20 -left-40 w-[600px] h-[600px] bg-[#8C7D6B]/[0.04] rounded-full blur-[120px] pointer-events-none" />
      <motion.div style={{ scale: orbScale, opacity: orbOpacity }}
        className="absolute bottom-20 -right-40 w-[500px] h-[500px] bg-[#A9927D]/[0.03] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-28 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left content */}
          <motion.div style={{ y: textY, opacity: textOpacity }} className="space-y-8">
            {/* Headline */}
            <motion.h1 variants={textReveal} initial="hidden" animate="show"
              className="text-5xl md:text-[68px] font-extrabold leading-[1.05] tracking-tight text-[#3D342B]"
              style={{ perspective: '600px' }}>
              <motion.span variants={wordReveal} className="block">Reimagine</motion.span>
              <motion.span variants={wordReveal} className="block">Your Interiors</motion.span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-lg md:text-[19px] text-[#8A8175] max-w-lg leading-relaxed">
              Upload room photos, generate stunning redesigns, and personalize every detail with intelligent insights. Your dream space is just a click away.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }} className="flex flex-wrap items-center gap-4">
              <MagneticButton strength={0.35}>
                <motion.button onClick={() => navigate('/dashboard')}
                  whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(140,125,107,0.3)' }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-white font-semibold text-[15px] bg-[#8C7D6B] shadow-lg shadow-[#8C7D6B]/20 transition-all duration-300">
                  Start Redesigning
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                </motion.button>
              </MagneticButton>
            </motion.div>
          </motion.div>

          {/* Right image grid */}
          <motion.div style={{ y: imageY }}>
            <ImageGrid />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
