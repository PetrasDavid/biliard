import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "What is your cancellation policy?", a: "Cancellations are free up to 2 hours before your booking. Late cancellations or no-shows may incur a 50% charge. You can cancel by calling us or replying to your confirmation email." },
  { q: "Is there a dress code?", a: "We keep it relaxed but classy — smart casual is the vibe. No sportswear or flip-flops, please. We want everyone to feel the premium atmosphere." },
  { q: "Can I rent professional equipment?", a: "Absolutely! We offer premium cues, bridges, and accessories for rent at €3/session. Our staff can recommend the right equipment for your skill level." },
  { q: "Do you serve food and drinks?", a: "Yes! We have a fully stocked bar and a curated snack menu. Check our Drinks & Bites section for the full selection." },
  { q: "Can I book for a private event?", a: "Of course. We offer full and partial venue hire for corporate events, birthdays, and celebrations. Contact us for custom packages and pricing." },
  { q: "Is coaching available for beginners?", a: "Yes — we have certified coaches available for one-on-one and group sessions. Perfect for beginners and intermediate players looking to level up." },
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
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">FAQ</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Frequently <span className="text-primary">Asked</span>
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
