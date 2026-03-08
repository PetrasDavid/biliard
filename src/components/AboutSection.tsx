import { motion } from "framer-motion";
import { Target, Wine, Users } from "lucide-react";

const features = [
  { icon: Target, title: "Profi Asztalok", desc: "10 professzionális biliárdasztal, kiváló állapotban karbantartva." },
  { icon: Wine, title: "Italok & Hangulat", desc: "Hideg sörök, üdítők és finom italok kellemesen berendezett környezetben." },
  { icon: Users, title: "Közösségi Hely", desc: "Tökéletes hely barátokkal, ismerősökkel vagy munkatársakkal való kikapcsolódásra." },
];

const AboutSection = () => (
  <section id="about" className="py-24 px-4">
    <div className="container mx-auto max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Rólunk</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6">
          Több Mint Egy <span className="text-primary">Játék</span>
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          A Club Biliárd nem csupán egy biliárdterem — ez egy hely, ahol lazíthatsz, szórakozhatsz
          és jól érezheted magad a társaságodban. Gyere el és élvezd a játékot!
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.15 }}
            className="bg-card border border-border rounded-xl p-8 hover:border-primary/40 transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
              <f.icon size={24} className="text-primary" />
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">{f.title}</h3>
            <p className="text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default AboutSection;
