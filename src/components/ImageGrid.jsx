import { motion } from 'framer-motion';

const columnA = [
  { src: '/images/interior_living_room.png', alt: 'Modern living room' },
  { src: '/images/interior_bedroom.png', alt: 'Luxury bedroom' },
  { src: '/images/interior_kitchen.png', alt: 'Modern kitchen' },
  { src: '/images/design_modern_living.png', alt: 'Contemporary space' },
  { src: '/images/design_luxury.png', alt: 'Luxury interior' },
  { src: '/images/design_scandinavian.png', alt: 'Scandinavian design' },
];

const columnB = [
  { src: '/images/interior_lounge.png', alt: 'Elegant lounge' },
  { src: '/images/interior_office.png', alt: 'Home office' },
  { src: '/images/interior_dining.png', alt: 'Dining room' },
  { src: '/images/design_bohemian.png', alt: 'Bohemian style' },
  { src: '/images/design_coastal.png', alt: 'Coastal living' },
  { src: '/images/design_industrial.png', alt: 'Industrial loft' },
];

function MarqueeColumn({ images, direction = 'up', speed = 25 }) {
  const doubled = [...images, ...images];
  const totalHeight = images.length * (224 + 16);

  return (
    <div className="relative w-full overflow-hidden" style={{ height: '600px' }}>
      {/* Fade masks */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex flex-col gap-4"
        animate={{ y: direction === 'up' ? [0, -totalHeight] : [-totalHeight, 0] }}
        transition={{ y: { duration: speed, repeat: Infinity, ease: 'linear', repeatType: 'loop' } }}
      >
        {doubled.map((img, i) => (
          <div key={`${img.alt}-${i}`}
            className="relative h-56 rounded-2xl overflow-hidden border border-black/[0.06] group flex-shrink-0 shadow-sm">
            <img src={img.src} alt={img.alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
            <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
              <p className="text-white text-xs font-semibold drop-shadow-lg">{img.alt}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default function ImageGrid() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="relative grid grid-cols-2 gap-4"
    >
      <MarqueeColumn images={columnA} direction="up" speed={30} />
      <MarqueeColumn images={columnB} direction="down" speed={35} />
    </motion.div>
  );
}
