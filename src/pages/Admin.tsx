import { useEffect, useState } from "react";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminToken, setAdminToken } from "@/lib/bookingStore";

const Admin = () => {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) setAdminToken(token);
    setAuthenticated(Boolean(getAdminToken()));
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Betöltés…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        onLoggedIn={(token) => {
          localStorage.setItem("admin_token", token);
          setAuthenticated(true);
        }}
      />
    );
  }

  return (
    <AdminDashboard
      onLogout={() => {
        localStorage.removeItem("admin_token");
        setAdminToken(null);
        setAuthenticated(false);
      }}
    />
  );
};

export default Admin;
