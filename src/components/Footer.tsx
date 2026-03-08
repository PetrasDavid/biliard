const Footer = () => (
  <footer className="py-10 px-4 border-t border-border bg-background">
    <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
      <span className="font-display text-lg font-bold text-primary text-glow-gold">🎱 CUE CLUB</span>
      <p>© {new Date().getFullYear()} Cue Club. All rights reserved.</p>
      <div className="flex gap-6">
        <a href="#" className="hover:text-primary transition-colors">Privacy</a>
        <a href="#" className="hover:text-primary transition-colors">Terms</a>
      </div>
    </div>
  </footer>
);

export default Footer;
