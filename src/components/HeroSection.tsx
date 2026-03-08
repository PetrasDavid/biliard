import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    {/* Background gradient layers */}
    <div className="absolute inset-0 bg-gradient-to-b from-background via-felt/30 to-background" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(145_60%_12%_/_0.3)_0%,_transparent_70%)]" />
    
    {/* Decorative circles */}
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-gold/5 rounded-full blur-3xl" />
    <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-blue/5 rounded-full blur-3xl" />

    <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <span className="inline-block text-neon-blue text-sm font-semibold tracking-[0.3em] uppercase mb-4">
          Premium Billiard Experience
        </span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-tight"
      >
        Where Every
        <span className="text-primary text-glow-gold block">Shot Counts</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
      >
        Step into the finest billiard lounge in the city. 10 championship tables,
        crafted cocktails, and an atmosphere that turns every game into an event.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="flex flex-col sm:flex-row gap-4 justify-center"
      >
        <a href="#booking">
          <Button size="lg" className="neon-glow-gold text-lg px-10 py-6 font-semibold">
            Book a Table
          </Button>
        </a>
        <a href="#about">
          <Button size="lg" variant="outline" className="text-lg px-10 py-6 border-border hover:border-primary/50">
            Explore
          </Button>
        </a>
      </motion.div>
    </div>

    <motion.a
      href="#about"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-primary transition-colors"
    >
      <ChevronDown size={32} className="animate-bounce" />
    </motion.a>
  </section>
);

export default HeroSection;
