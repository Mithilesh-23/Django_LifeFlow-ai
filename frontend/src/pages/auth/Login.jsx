import { useState } from "react";
import axios from "axios";
import { supabase } from "../../supabase/client";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      // ===============================
      // 1️⃣ Supabase Login
      // ===============================
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });

      if (error) throw error;

      console.log("✅ LOGIN SUCCESS:", data);

      const user = data.user;
      const session = data.session;

      // 🔥 IMPORTANT DEBUG
      console.log("🔥 TOKEN SENT:", session?.access_token);

      if (!session?.access_token) {
        alert("No access token received");
        return;
      }

      // ===============================
      // 2️⃣ Django sync-user call
      // ===============================
      const res = await axios.post(
        "http://127.0.0.1:8000/api/auth/sync-user/",
        {
          supabase_user_id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || "",
          phone: user.user_metadata?.phone || "",
          role: user.user_metadata?.role || "user",
        },
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ DJANGO SYNC:", res.data);

      const { role, approval_status } = res.data;

      // ===============================
      // 3️⃣ Approval Check
      // ===============================
      if (approval_status !== "approved") {
        alert("⏳ Your account is pending approval.");
        return;
      }

      // ===============================
      // 4️⃣ Temporary Redirects
      // ===============================
      if (role === "user") alert("✅ Redirect to User Dashboard");
      if (role === "hospital_admin")
        alert("✅ Redirect to Hospital Admin Dashboard");
      if (role === "ambulance_admin")
        alert("✅ Redirect to Ambulance Dashboard");
      if (role === "superadmin")
        alert("✅ Redirect to Superadmin Dashboard");
    } catch (err) {
      console.error("❌ LOGIN ERROR:", err);

      if (err.response?.data?.detail) {
        alert(err.response.data.detail);
      } else {
        alert(err.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>LifeFlow AI Login</h2>

      <input
        placeholder="Email"
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <br />
      <br />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      <br />
      <br />

      <button onClick={handleLogin} disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </div>
  );
}