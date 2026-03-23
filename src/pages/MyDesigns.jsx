import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const preloadedDesigns = [
  { id: 101, name: 'Modern Living Room', style: 'Modern', room: 'Living Room', date: 'Mar 22, 2026', image: '/images/design_modern_living.png' },
  { id: 102, name: 'Scandinavian Bedroom', style: 'Scandinavian', room: 'Bedroom', date: 'Mar 21, 2026', image: '/images/design_scandinavian.png' },
  { id: 103, name: 'Industrial Loft', style: 'Industrial', room: 'Living Room', date: 'Mar 20, 2026', image: '/images/design_industrial.png' },
  { id: 104, name: 'Coastal Retreat', style: 'Coastal', room: 'Living Room', date: 'Mar 19, 2026', image: '/images/design_coastal.png' },
  { id: 105, name: 'Bohemian Study', style: 'Bohemian', room: 'Study', date: 'Mar 18, 2026', image: '/images/design_bohemian.png' },
  { id: 106, name: 'Luxury Penthouse', style: 'Luxury', room: 'Living Room', date: 'Mar 17, 2026', image: '/images/design_luxury.png' },
  { id: 107, name: 'Minimalist Kitchen', style: 'Modern', room: 'Kitchen', date: 'Mar 16, 2026', image: '/images/interior_kitchen.png' },
  { id: 108, name: 'Elegant Lounge', style: 'Contemporary', room: 'Lounge', date: 'Mar 15, 2026', image: '/images/interior_lounge.png' },
  { id: 109, name: 'Home Office Setup', style: 'Scandinavian', room: 'Office', date: 'Mar 14, 2026', image: '/images/interior_office.png' },
];

const filters = ['All', 'Modern', 'Scandinavian', 'Industrial', 'Coastal', 'Bohemian', 'Luxury', 'Contemporary'];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function MyDesigns() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [allDesigns, setAllDesigns] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('visionspace_designs') || '[]');
    setAllDesigns([...saved, ...preloadedDesigns]);
  }, []);

  const filtered = activeFilter === 'All'
    ? allDesigns
    : allDesigns.filter((d) => d.style === activeFilter);

  const handleDelete = (id) => {
    const updated = allDesigns.filter((d) => d.id !== id);
    setAllDesigns(updated);
    const savedOnly = updated.filter((d) => !preloadedDesigns.find((p) => p.id === d.id));
    localStorage.setItem('visionspace_designs', JSON.stringify(savedOnly));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F7FB] to-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#0F0F1A] tracking-tight">
              My Designs
            </h1>
            <p className="mt-2 text-[#5A5A6A]">
              Browse and manage all your AI-generated interior designs.
            </p>
          </div>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex flex-wrap gap-2 mb-8"
        >
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${
                activeFilter === f
                  ? 'bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] text-white shadow-md shadow-[#7C5CFF]/20'
                  : 'bg-white text-[#5A5A6A] border border-gray-200 hover:border-[#7C5CFF]/40 hover:text-[#7C5CFF]'
              }`}
            >
              {f}
            </button>
          ))}
        </motion.div>

        {/* Count */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="text-sm text-[#5A5A6A] mb-6"
        >
          Showing <span className="font-semibold text-[#0F0F1A]">{filtered.length}</span> design{filtered.length !== 1 ? 's' : ''}
        </motion.p>

        {/* Grid */}
        <motion.div
          key={activeFilter}
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filtered.map((design) => (
            <motion.div
              key={design.id}
              variants={item}
              layout
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={design.image}
                  alt={design.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {/* Delete button */}
                <button
                  onClick={() => handleDelete(design.id)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center
                           text-gray-400 hover:text-red-500 hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-[#0F0F1A] text-[15px]">{design.name}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-[#7C5CFF] font-medium bg-[#7C5CFF]/8 px-2.5 py-1 rounded-full">
                    {design.style}
                  </span>
                  <span className="text-xs text-[#5A5A6A]">{design.room}</span>
                </div>
                <p className="mt-2.5 text-xs text-[#5A5A6A]">{design.date}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <p className="text-[#5A5A6A]">No designs found for this filter.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
