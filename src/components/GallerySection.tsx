import { motion } from "framer-motion";

const images = [
  { src: "https://images.unsplash.com/photo-1615117950532-9bcdbae47b50?w=600&h=400&fit=crop", alt: "Biliárdasztal hangulatos megvilágításban", span: "md:col-span-2 md:row-span-2" },
  { src: "https://images.unsplash.com/photo-1570501384498-055d2753faf2?w=400&h=300&fit=crop", alt: "Bár terület", span: "" },
  { src: "https://images.unsplash.com/photo-1504691342899-4d92b50853e1?w=400&h=300&fit=crop", alt: "Belső tér", span: "" },
  { src: "https://images.unsplash.com/photo-1611068813544-6b0e8e35a3ea?w=400&h=300&fit=crop", alt: "Biliárdgolyók közelről", span: "" },
  { src: "https://images.unsplash.com/photo-1626775238053-4315516eedc9?w=600&h=400&fit=crop", alt: "Pihenő sarok", span: "md:col-span-2" },
];

const GallerySection = () => (
  <section id="gallery" className="py-24 px-4 bg-card/30">
    <div className="container mx-auto max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Galéria</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          A <span className="text-primary">Hangulat</span>
        </h2>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {images.map((img, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={`overflow-hidden rounded-xl group cursor-pointer ${img.span}`}
          >
            <img
              src={img.src}
              alt={img.alt}
              className="w-full h-full object-cover min-h-[200px] transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default GallerySection;
