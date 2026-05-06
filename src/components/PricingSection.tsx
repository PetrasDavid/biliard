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
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Árak</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Átlátható <span className="text-primary">Árazás</span>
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
              <th className="text-left p-5 font-display text-foreground font-semibold">Időtartam</th>
              <th className="p-5 font-display text-foreground font-semibold text-center">
                <div className="flex items-center justify-center gap-2">
                  <Sun size={16} className="text-primary" /> Hétköznap
                </div>
                <div className="text-xs text-muted-foreground font-normal mt-1">H–P 15:00–22:00</div>
              </th>
              <th className="p-5 font-display text-foreground font-semibold text-center">
                <div className="flex items-center justify-center gap-2">
                  <Moon size={16} className="text-neon-blue" /> Hétvége
                </div>
                <div className="text-xs text-muted-foreground font-normal mt-1">Szo–V 12:00–22:00</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              { label: "1 óra", day: "2 000 Ft", eve: "2 500 Ft" },
              { label: "2 óra", day: "3 500 Ft", eve: "4 500 Ft" },
              { label: "3 óra", day: "5 000 Ft", eve: "6 000 Ft" },
              { label: "4 óra", day: "6 250 Ft", eve: "7 500 Ft" },
              { label: "Egész este (5 óra)", day: "7 500 Ft", eve: "9 000 Ft" },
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
        Diákok 15% kedvezményt kapnak hétköznapokon érvényes diákigazolvánnyal.
      </p>
    </div>
  </section>
);

export default PricingSection;
