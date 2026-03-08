import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Beer, Wine, CupSoda, Cookie } from "lucide-react";

const menu = {
  beers: [
    { name: "House Lager (Draft)", price: "€4.50" },
    { name: "IPA Craft Selection", price: "€5.50" },
    { name: "Belgian Wheat", price: "€5.00" },
    { name: "Stout (Pint)", price: "€5.50" },
    { name: "Pilsner Premium", price: "€4.00" },
    { name: "Cider (Apple/Pear)", price: "€5.00" },
  ],
  spirits: [
    { name: "Whiskey (Single Malt)", price: "€8.00" },
    { name: "Bourbon Old Fashioned", price: "€10.00" },
    { name: "Gin & Tonic Premium", price: "€9.00" },
    { name: "Vodka Martini", price: "€9.50" },
    { name: "Rum & Cola", price: "€7.00" },
    { name: "Tequila Sunrise", price: "€8.50" },
  ],
  soft: [
    { name: "Sparkling Water", price: "€2.50" },
    { name: "Fresh Orange Juice", price: "€3.50" },
    { name: "Cola / Diet Cola", price: "€3.00" },
    { name: "Espresso", price: "€2.50" },
    { name: "Cappuccino", price: "€3.50" },
    { name: "Iced Tea", price: "€3.00" },
  ],
  snacks: [
    { name: "Loaded Nachos", price: "€8.00" },
    { name: "Chicken Wings (8pc)", price: "€10.00" },
    { name: "Club Burger & Fries", price: "€12.00" },
    { name: "Mixed Nuts Bowl", price: "€4.00" },
    { name: "Cheese Board", price: "€11.00" },
    { name: "Truffle Fries", price: "€6.50" },
  ],
};

const categories = [
  { key: "beers", label: "Beers", icon: Beer },
  { key: "spirits", label: "Spirits", icon: Wine },
  { key: "soft", label: "Soft Drinks", icon: CupSoda },
  { key: "snacks", label: "Snacks", icon: Cookie },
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
        <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Menu</span>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
          Drinks & <span className="text-primary">Bites</span>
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
