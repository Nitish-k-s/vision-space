import { motion } from 'framer-motion';
import ImageGrid from './ImageGrid';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F3EEFF] via-[#F7F7FB] to-white -z-10" />
      <div className="absolute top-20 -left-40 w-[500px] h-[500px] bg-[#7C5CFF]/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 -right-40 w-[400px] h-[400px] bg-[#9F7AEA]/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="space-y-8"
          >
            <h1 className="text-5xl md:text-[64px] font-bold leading-[1.08] tracking-tight text-[#0F0F1A]">
              Reimagine<br />Your Interiors
            </h1>
            <p className="text-lg md:text-xl text-[#5A5A6A] max-w-md leading-relaxed">
              Upload room photos, generate stunning redesigns, and personalize
              every detail with intelligent insights. Your dream space is just a
              click away.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-white font-semibold text-sm
                         bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] shadow-lg shadow-[#7C5CFF]/25
                         hover:shadow-xl hover:shadow-[#7C5CFF]/30 transition-shadow duration-300"
            >
              Start Redesigning
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </motion.button>
          </motion.div>

          {/* Right image grid */}
          <ImageGrid />
        </div>
      </div>
    </section>
  );
}
