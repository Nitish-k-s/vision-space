import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import MagneticButton from './MagneticButton';

export default function SecondaryCTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], [60, -40]);
  const orbX = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const orbX2 = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden bg-[#FAF8F5]">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-[#8C7D6B]/[0.02] rounded-full blur-[150px]" />
        <motion.div style={{ x: orbX }}
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 left-20 w-32 h-32 bg-[#8C7D6B]/[0.05] rounded-full blur-2xl" />
        <motion.div style={{ x: orbX2 }}
          animate={{ y: [20, -20, 20] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-20 right-20 w-24 h-24 bg-[#A9927D]/[0.05] rounded-full blur-2xl" />
      </div>

      <div className="max-w-5xl mx-auto px-6 md:px-12 relative">
        <div className="text-center">
          <motion.h2
            style={{ y: headingY }}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-3xl md:text-[48px] font-bold text-[#3D342B] leading-tight tracking-tight max-w-2xl mx-auto"
          >
            Redefining Interior Design with Intelligence
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="mt-10"
          >
            <MagneticButton strength={0.35}>
              <motion.button
                onClick={() => navigate('/dashboard')}
                whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(140,125,107,0.3)' }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-10 py-3.5 rounded-full text-white font-semibold text-[15px]
                           bg-[#8C7D6B] shadow-lg shadow-[#8C7D6B]/20
                           transition-all duration-300"
              >
                Learn More
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </motion.button>
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
