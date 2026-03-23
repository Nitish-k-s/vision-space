import { motion } from 'framer-motion';

const images = [
  { src: '/images/interior_living_room.png', alt: 'Modern living room' },
  { src: '/images/interior_bedroom.png', alt: 'Luxury bedroom' },
  { src: '/images/interior_kitchen.png', alt: 'Modern kitchen' },
  { src: '/images/interior_lounge.png', alt: 'Elegant lounge' },
  { src: '/images/interior_office.png', alt: 'Home office' },
  { src: '/images/interior_dining.png', alt: 'Dining room' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function ImageGrid() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4"
    >
      {images.map((img, i) => (
        <motion.div
          key={i}
          variants={item}
          whileHover={{ y: -6, transition: { duration: 0.3 } }}
          className={`rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300
            ${i === 2 || i === 3 ? 'h-56 md:h-64' : 'h-44 md:h-52'}`}
        >
          <img
            src={img.src}
            alt={img.alt}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
