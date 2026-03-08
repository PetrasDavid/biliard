import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Mi a lemondási szabályzat?", a: "A foglalás ingyenesen lemondható a kezdés előtt legalább 2 órával. Késői lemondás vagy meg nem jelenés esetén 50%-os díjat számíthatunk fel. Lemondani telefonon vagy emailben tudsz." },
  { q: "Van öltözködési előírás?", a: "Nincs szigorú dress code, de kérjük, hogy elegáns-laza öltözékben gyere. Sportcipő és papucs kerülendő." },
  { q: "Lehet felszerelést bérelni?", a: "Igen! Prémium dákókat és kiegészítőket tudunk biztosítani 500 Ft/alkalom áron. A személyzet szívesen segít a kiválasztásban." },
  { q: "Van-e ital és étel kínálat?", a: "Természetesen! Teljes körű bár és nasi kínálat áll rendelkezésedre. Nézd meg az Italok & Nasik szekciónkat a részletekért." },
  { q: "Lehet-e privát rendezvényt tartani?", a: "Igen, lehetőség van teljes vagy részleges terembérlésre céges rendezvényekre, születésnapokra és egyéb ünnepségekre. Keress minket egyedi ajánlatért!" },
  { q: "Van parkolási lehetőség?", a: "Igen, ingyenes parkolás áll rendelkezésre közvetlenül az épület előtt és a környező utcákban." },
];

const FAQSection = () => (
  <section id="faq" className="py-24 px-4">
    <div className="container mx-auto max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">GYIK</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Gyakran Ismételt <span className="text-primary">Kérdések</span>
        </h2>
      </motion.div>

      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-xl px-6 bg-card/50">
            <AccordionTrigger className="text-foreground hover:text-primary hover:no-underline text-left font-medium">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default FAQSection;
