import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";

const PricingSection = () => (
  <section id="pricing" className="py-24 px-4 bg-card/30">
    <div className="container mx-auto max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Pricing</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Transparent <span className="text-primary">Rates</span>
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="overflow-hidden rounded-xl border border-border"
      >
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50">
              <th className="text-left p-5 font-display text-foreground font-semibold">Time Slot</th>
              <th className="p-5 font-display text-foreground font-semibold text-center">
                <div className="flex items-center justify-center gap-2">
                  <Sun size={16} className="text-primary" /> Daytime
                </div>
                <div className="text-xs text-muted-foreground font-normal mt-1">Mon–Sun 14:00–18:00</div>
              </th>
              <th className="p-5 font-display text-foreground font-semibold text-center">
                <div className="flex items-center justify-center gap-2">
                  <Moon size={16} className="text-neon-blue" /> Evening & Weekend
                </div>
                <div className="text-xs text-muted-foreground font-normal mt-1">Mon–Sun 18:00–02:00</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              { label: "1 Hour", day: "€12", eve: "€18" },
              { label: "2 Hours", day: "€22", eve: "€32" },
              { label: "3 Hours", day: "€30", eve: "€42" },
              { label: "Full Evening (5h)", day: "€45", eve: "€65" },
            ].map((r, i) => (
              <tr key={r.label} className={`border-t border-border ${i % 2 === 0 ? "bg-card/50" : ""}`}>
                <td className="p-5 font-medium text-foreground">{r.label}</td>
                <td className="p-5 text-center text-lg font-semibold text-primary">{r.day}</td>
                <td className="p-5 text-center text-lg font-semibold text-neon-blue">{r.eve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      <p className="text-center text-sm text-muted-foreground mt-6">
        VIP members enjoy 20% off all rates. Students get 15% off daytime bookings with valid ID.
      </p>
    </div>
  </section>
);

export default PricingSection;
