import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

const StickyBookingBar = () => (
  <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-background/95 backdrop-blur-md border-t border-border p-3">
    <a href="#booking" className="block">
      <Button className="w-full neon-glow-gold font-semibold h-12 text-base gap-2">
        <Calendar size={18} /> Foglalj Asztalt Most
      </Button>
    </a>
  </div>
);

export default StickyBookingBar;
