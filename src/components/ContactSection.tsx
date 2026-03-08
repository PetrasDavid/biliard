import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import ClockWidget from "./ClockWidget";

const hours = [
  { day: "Monday – Thursday", time: "14:00 – 02:00" },
  { day: "Friday", time: "14:00 – 02:00" },
  { day: "Saturday", time: "14:00 – 02:00" },
  { day: "Sunday", time: "14:00 – 02:00" },
];

const ContactSection = () => (
  <section id="contact" className="py-24 px-4 bg-card/30">
    <div className="container mx-auto max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Contact</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Find <span className="text-primary">Us</span>
        </h2>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Map placeholder */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="rounded-xl overflow-hidden border border-border bg-muted/20 min-h-[300px] flex items-center justify-center"
        >
          <div className="text-center p-8">
            <MapPin size={48} className="mx-auto text-primary mb-4" />
            <p className="text-foreground font-display text-xl font-semibold">123 Cue Street</p>
            <p className="text-muted-foreground">Downtown, City 10001</p>
            <p className="text-xs text-muted-foreground mt-4">(Map integration placeholder)</p>
          </div>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          <div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <Clock size={20} className="text-primary" /> Opening Hours
            </h3>
            <div className="space-y-3">
              {hours.map((h) => (
                <div key={h.day} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{h.day}</span>
                  <span className="text-foreground font-medium">{h.time}</span>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <ClockWidget />
            </div>
          </div>

          <div className="space-y-3">
            <a href="tel:+1234567890" className="flex items-center gap-3 text-foreground hover:text-primary transition-colors">
              <Phone size={18} className="text-primary" /> +1 (234) 567-890
            </a>
            <a href="mailto:hello@cueclub.com" className="flex items-center gap-3 text-foreground hover:text-primary transition-colors">
              <Mail size={18} className="text-primary" /> hello@cueclub.com
            </a>
            <div className="flex items-center gap-3 text-foreground">
              <MapPin size={18} className="text-primary" /> 123 Cue Street, Downtown
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default ContactSection;
