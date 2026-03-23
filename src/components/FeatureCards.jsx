import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef, useState, useCallback } from 'react';

const steps = [
  {
    step: '01',
    title: 'Upload Photo',
    description: 'Drop any room photo to get started',
    image: '/images/interior_living_room.png',
    icon: '📸',
  },
  {
    step: '02',
    title: 'Choose Style',
    description: 'Pick from 50+ curated design styles',
    image: '/images/design_scandinavian.png',
    icon: '🎨',
  },
  {
    step: '03',
    title: 'AI Redesigns',
    description: 'AI transforms your room in seconds',
    image: '/images/design_luxury.png',
    icon: '✨',
  },
  {
    step: '04',
    title: 'Compare Results',
    description: 'Drag the slider to see the transformation',
    beforeImage: '/images/interior_bedroom.png',
    afterImage: '/images/design_luxury.png',
    icon: '🔄',
    isSlider: true,
  },
  {
    step: '05',
    title: 'Explore in 3D',
    description: 'Walk through your new room in 3D',
    image: '/images/interior_kitchen.png',
    icon: '🧊',
  },
];

/* ─── Mini Before/After Slider ─── */
function MiniSlider({ beforeImage, afterImage, className }) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const updatePos = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPos((x / rect.width) * 100);
  }, []);

  const onPointerDown = (e) => {
    e.stopPropagation();
    dragging.current = true;
    containerRef.current?.setPointerCapture(e.pointerId);
    updatePos(e.clientX);
  };
  const onPointerMove = (e) => { if (dragging.current) updatePos(e.clientX); };
  const onPointerUp = () => { dragging.current = false; };

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className={`relative w-full h-full select-none touch-none ${className}`}
      style={{ cursor: 'col-resize' }}
    >
      {/* After image (full) */}
      <img src={afterImage} alt="After" className="absolute inset-0 w-full h-full object-cover" />

      {/* Before image (clipped) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={beforeImage} alt="Before" className="w-full h-full object-cover" />
      </div>

      {/* Divider line */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none"
        style={{ left: `${pos}%`, transform: 'translateX(-50%)', width: '2px' }}
      >
        <div className="w-full h-full bg-white shadow-[0_0_8px_rgba(124,92,255,0.6)]" />
      </div>

      {/* Handle */}
      <div
        className="absolute pointer-events-none flex items-center justify-center"
        style={{
          top: '50%', left: `${pos}%`,
          transform: 'translate(-50%, -50%)',
          width: '28px', height: '28px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #8C7D6B, #A9927D)',
          boxShadow: '0 2px 12px rgba(124,92,255,0.5)',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
          <polyline points="9 18 15 12 9 6" transform="translate(6,0)" />
        </svg>
      </div>

      {/* Labels */}
      <div
        className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-white text-[9px] font-bold pointer-events-none"
        style={{
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
          opacity: pos > 20 ? 1 : 0, transition: 'opacity 0.2s',
        }}
      >Before</div>
      <div
        className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-white text-[9px] font-bold pointer-events-none"
        style={{
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
          opacity: pos < 80 ? 1 : 0, transition: 'opacity 0.2s',
        }}
      >After</div>
    </div>
  );
}

function ArrowConnector({ index, isInView }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.15 + 0.3 }}
      className="hidden lg:flex items-center justify-center flex-shrink-0 -mx-2 z-10"
    >
      <div className="relative">
        <motion.div
          animate={{ x: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <defs>
              <linearGradient id={`arrowGrad${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8C7D6B" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#A9927D" />
              </linearGradient>
            </defs>
            <path
              d="M6 16H26M26 16L20 10M26 16L20 22"
              stroke={`url(#arrowGrad${index})`}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
}

function MobileArrow({ index, isInView }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : {}}
      transition={{ duration: 0.4, delay: index * 0.15 + 0.3 }}
      className="flex lg:hidden items-center justify-center py-2"
    >
      <motion.div
        animate={{ y: [0, 4, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="#8C7D6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
        </svg>
      </motion.div>
    </motion.div>
  );
}

export default function FeatureCards() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  // Scroll parallax
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const headerY = useTransform(scrollYProgress, [0, 0.5], [50, 0]);
  const orbLeft = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const orbRight = useTransform(scrollYProgress, [0, 1], [20, -20]);

  return (
    <section id="features-section" className="py-24 md:py-32 relative overflow-hidden" ref={ref}>
      {/* Background accents with scroll parallax */}
      <motion.div style={{ x: orbLeft }} className="absolute top-1/4 left-0 w-[400px] h-[400px] bg-[#8C7D6B]/[0.03] rounded-full blur-[120px] pointer-events-none" />
      <motion.div style={{ x: orbRight }} className="absolute bottom-1/4 right-0 w-[300px] h-[300px] bg-[#A9927D]/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          style={{ y: headerY }}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16 max-w-2xl mx-auto"
        >
          <h2 className="text-3xl md:text-[44px] font-bold text-[#3D342B] leading-tight tracking-tight">
            Unlock Limitless Design Possibilities
          </h2>
          <p className="mt-5 text-[#8A8175] text-lg leading-relaxed">
            VisionSpace provides intuitive tools and powerful features to revolutionize your design process from initial upload to final customization.
          </p>
        </motion.div>

        {/* ── Horizontal Process Flow (Desktop) ── */}
        <div className="hidden lg:flex items-stretch justify-center">
          {steps.map((step, i) => (
            <div key={step.step} className="contents">
              {/* Step Card */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="relative w-[200px] flex-shrink-0 group"
              >
                {/* Image card / Slider card */}
                <div className="relative h-[240px] rounded-2xl overflow-hidden border border-black/[0.06] mb-4 shadow-sm group-hover:shadow-lg group-hover:shadow-[#8C7D6B]/[0.06] transition-shadow duration-500">
                  {step.isSlider ? (
                    <>
                      <MiniSlider
                        beforeImage={step.beforeImage}
                        afterImage={step.afterImage}
                      />
                      <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur-md flex items-center justify-center text-[#8C7D6B] text-xs font-extrabold border border-[#8C7D6B]/15 z-10 pointer-events-none shadow-sm">
                        {step.step}
                      </div>
                      <div className="absolute bottom-3 right-3 text-xl opacity-80 z-10 pointer-events-none">
                        {step.icon}
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={step.image}
                        alt={step.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur-md flex items-center justify-center text-[#8C7D6B] text-xs font-extrabold border border-[#8C7D6B]/15 shadow-sm">
                        {step.step}
                      </div>
                      <div className="absolute bottom-3 right-3 text-xl opacity-80 group-hover:opacity-100 transition-opacity group-hover:scale-110 transition-transform duration-300">
                        {step.icon}
                      </div>
                    </>
                  )}
                  {/* Purple glow on hover */}
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-24 h-24 bg-[#8C7D6B]/0 group-hover:bg-[#8C7D6B]/15 rounded-full blur-2xl transition-all duration-500 pointer-events-none" />
                </div>

                {/* Text below */}
                <h3 className="text-[#3D342B] font-bold text-sm mb-1 group-hover:text-[#8C7D6B] transition-colors duration-300">
                  {step.title}
                </h3>
                <p className="text-[#A8A19A] text-xs leading-relaxed">
                  {step.description}
                </p>
              </motion.div>

              {/* Arrow connector */}
              {i < steps.length - 1 && (
                <ArrowConnector index={i} isInView={isInView} />
              )}
            </div>
          ))}
        </div>

        {/* ── Vertical Process Flow (Mobile) ── */}
        <div className="flex flex-col lg:hidden items-center">
          {steps.map((step, i) => (
            <div key={step.step} className="w-full max-w-sm">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative group"
              >
                <div className="flex gap-4 items-start">
                  {/* Step image / mini slider */}
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-black/[0.06] flex-shrink-0 shadow-sm">
                    {step.isSlider ? (
                      <MiniSlider beforeImage={step.beforeImage} afterImage={step.afterImage} />
                    ) : (
                      <>
                        <img src={step.image} alt={step.title} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      </>
                    )}
                    <div className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-white/90 backdrop-blur-md flex items-center justify-center text-[#8C7D6B] text-[10px] font-extrabold border border-[#8C7D6B]/15 pointer-events-none z-10">
                      {step.step}
                    </div>
                  </div>
                  {/* Text */}
                  <div className="pt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{step.icon}</span>
                      <h3 className="text-[#3D342B] font-bold text-sm">{step.title}</h3>
                    </div>
                    <p className="text-[#A8A19A] text-xs leading-relaxed">{step.description}</p>
                  </div>
                </div>
              </motion.div>

              {i < steps.length - 1 && (
                <MobileArrow index={i} isInView={isInView} />
              )}
            </div>
          ))}
        </div>

        {/* Connecting line behind (Desktop only) */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="hidden lg:block h-[1px] bg-gradient-to-r from-transparent via-[#8C7D6B]/10 to-transparent mt-[-180px] mb-[140px] mx-12 origin-left"
        />
      </div>
    </section>
  );
}
