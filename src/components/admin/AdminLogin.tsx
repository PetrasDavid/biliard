import { useState, type FormEvent } from "react";
import { Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminLogin } from "@/lib/bookingStore";

interface Props {
  onLoggedIn: (token: string) => void;
}

const AdminLogin = ({ onLoggedIn }: Props) => {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const token = await adminLogin(username.trim(), password);
      onLoggedIn(token);
    } catch (e2) {
      setError(e2 instanceof Error && e2.message === "invalid_credentials" ? "Hibás felhasználónév vagy jelszó" : "Bejelentkezési hiba");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Lock size={28} className="text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">Admin</h1>
          <p className="text-muted-foreground text-sm mt-1">Club Biliárd kezelőpanel</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div>
            <Label htmlFor="admin-user" className="flex items-center gap-2 mb-2 text-foreground">
              <User size={14} /> Felhasználónév
            </Label>
            <Input
              id="admin-user"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              className="h-11 bg-muted/30"
              required
            />
          </div>
          <div>
            <Label htmlFor="admin-pass" className="flex items-center gap-2 mb-2 text-foreground">
              <Lock size={14} /> Jelszó
            </Label>
            <Input
              id="admin-pass"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              className="h-11 bg-muted/30"
              required
            />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button type="submit" className="w-full neon-glow-gold font-semibold h-11" disabled={loading}>
            {loading ? "Bejelentkezés…" : "Bejelentkezés"}
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground mt-4">
          Admin belépés a saját API-n keresztül (lásd `.env.example`).
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
