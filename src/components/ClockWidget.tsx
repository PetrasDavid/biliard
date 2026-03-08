import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

const OPEN_HOUR = 14;
const CLOSE_HOUR = 2;

const isClubOpen = (now: Date) => {
  const h = now.getHours();
  return h >= OPEN_HOUR || h < CLOSE_HOUR;
};

const ClockWidget = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const open = isClubOpen(now);
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock size={14} className="text-muted-foreground" />
      <span className="text-muted-foreground">{time}</span>
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
          open
            ? "bg-secondary text-felt-foreground"
            : "bg-destructive/20 text-destructive"
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${open ? "bg-felt-foreground animate-pulse-glow" : "bg-destructive"}`} />
        {open ? "Open" : "Closed"}
      </span>
    </div>
  );
};

export default ClockWidget;
