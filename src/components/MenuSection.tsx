import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Beer, Wine, CupSoda, Cookie } from "lucide-react";

const menu = {
  beers: [
    { name: "Csapolt Korsó", price: "690 Ft" },
    { name: "Csapolt Pohár", price: "490 Ft" },
    { name: "Üveges Sör (0,5l)", price: "590 Ft" },
    { name: "Craft IPA", price: "890 Ft" },
    { name: "Búza Sör", price: "690 Ft" },
    { name: "Almás Cider", price: "790 Ft" },
  ],
  spirits: [
    { name: "Whiskey", price: "990 Ft" },
    { name: "Vodka", price: "790 Ft" },
    { name: "Gin & Tonic", price: "1 290 Ft" },
    { name: "Rum & Cola", price: "990 Ft" },
    { name: "Pálinka (5cl)", price: "690 Ft" },
    { name: "Jägermeister", price: "790 Ft" },
  ],
  soft: [
    { name: "Ásványvíz (0,5l)", price: "350 Ft" },
    { name: "Cola / Cola Zero", price: "450 Ft" },
    { name: "Fanta / Sprite", price: "450 Ft" },
    { name: "Limonádé", price: "590 Ft" },
    { name: "Espresso", price: "390 Ft" },
    { name: "Cappuccino", price: "590 Ft" },
  ],
  snacks: [
    { name: "Nachos szósszal", price: "1 290 Ft" },
    { name: "Mogyoró tálca", price: "590 Ft" },
    { name: "Chips tálca", price: "490 Ft" },
    { name: "Sajt tálca", price: "1 490 Ft" },
    { name: "Szendvics", price: "890 Ft" },
    { name: "Hot-dog", price: "690 Ft" },
  ],
};

const categories = [
  { key: "beers", label: "Sörök", icon: Beer },
  { key: "spirits", label: "Röviditalok", icon: Wine },
  { key: "soft", label: "Üdítők", icon: CupSoda },
  { key: "snacks", label: "Nasik", icon: Cookie },
];

const MenuSection = () => (
  <section id="menu" className="py-24 px-4">
    <div className="container mx-auto max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Étlap</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Italok & <span className="text-primary">Nasik</span>
        </h2>
      </motion.div>

      <Tabs defaultValue="beers" className="w-full">
        <TabsList className="w-full flex bg-muted/50 rounded-xl p-1 mb-8">
          {categories.map((c) => (
            <TabsTrigger key={c.key} value={c.key} className="flex-1 gap-2 data-[state=active]:bg-card data-[state=active]:text-primary rounded-lg">
              <c.icon size={16} />
              <span className="hidden sm:inline">{c.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((c) => (
          <TabsContent key={c.key} value={c.key}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid gap-1"
            >
              {menu[c.key as keyof typeof menu].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-4 px-4 rounded-lg hover:bg-muted/30 transition-colors"
                >
                  <span className="text-foreground font-medium">{item.name}</span>
                  <span className="text-primary font-semibold ml-4 shrink-0">{item.price}</span>
                </div>
              ))}
            </motion.div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  </section>
);

export default MenuSection;
