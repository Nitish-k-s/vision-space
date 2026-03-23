import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

const features = [
  {
    title: 'Upload Room Image',
    description: 'Simply drag and drop or upload any room photo to get started with your redesign journey.',
    image: '/images/feature_upload.png',
  },
  {
    title: 'Style Selection',
    description: 'Choose from dozens of curated interior design styles including Modern, Minimalist, and Luxury.',
    image: '/images/feature_style.png',
  },
  {
    title: 'Design Constraints',
    description: 'Set your budget, dimensions, and color preferences to get personalized design suggestions.',
    image: '/images/feature_constraints.png',
  },
  {
    title: 'Before & After Viewer',
    description: 'Compare your original room with the AI-generated redesign using our interactive slider.',
    image: '/images/feature_before_after.png',
  },
  {
    title: 'Insights Panel',
    description: 'Get AI-powered recommendations for furniture, color palettes, and space optimization.',
    image: '/images/feature_insights.png',
  },
];

export default function FeatureCards() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-24 md:py-32 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16 max-w-2xl mx-auto"
        >
          <h2 className="text-3xl md:text-[44px] font-bold text-[#0F0F1A] leading-tight tracking-tight">
            Unlock Limitless Design Possibilities
          </h2>
          <p className="mt-5 text-[#5A5A6A] text-lg leading-relaxed">
            VisionSpace provides intuitive tools and powerful features to
            revolutionize your design process from initial upload to final
            customization.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative h-40 overflow-hidden bg-gray-50">
                <img
                  src={feat.image}
                  alt={feat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-[#0F0F1A] text-sm">
                    {feat.title}
                  </h3>
                  <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] flex items-center justify-center text-white text-xs flex-shrink-0">
                    +
                  </span>
                </div>
                <p className="text-xs text-[#5A5A6A] leading-relaxed">
                  {feat.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
