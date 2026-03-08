import { motion } from "framer-motion";
import { Trophy, GraduationCap, Briefcase, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const services = [
  { icon: Trophy, title: "Amateur Tournaments", desc: "Weekly and monthly tournaments with prizes. All skill levels welcome.", tag: "Popular" },
  { icon: GraduationCap, title: "Coaching Sessions", desc: "One-on-one or group lessons from professional players. From basics to advanced techniques.", tag: null },
  { icon: Briefcase, title: "Corporate Events", desc: "Private bookings for team building, client entertainment, or celebrations.", tag: null },
  { icon: Star, title: "VIP Membership", desc: "Priority booking, member-only tournaments, and exclusive discounts on drinks.", tag: "New" },
];

const ServicesSection = () => (
  <section id="services" className="py-24 px-4">
    <div className="container mx-auto max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Services</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Programs & <span className="text-primary">Events</span>
        </h2>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <Card className="bg-card border-border hover:border-primary/40 transition-all duration-300 h-full group relative overflow-hidden">
              {s.tag && (
                <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider bg-primary/20 text-primary px-2 py-1 rounded-full">
                  {s.tag}
                </span>
              )}
              <CardContent className="p-8">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <s.icon size={24} className="text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-3">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default ServicesSection;
