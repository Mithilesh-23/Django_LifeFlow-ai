import { useState } from "react";
import { supabase } from "../../supabase/client";

export default function Signup() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    role: "user",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async () => {
    try {
      setLoading(true);

      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            phone: form.phone,
            role: form.role,
          },
        },
      });

      if (error) throw error;

      alert("✅ Verification email sent. Please check your inbox.");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>LifeFlow AI Signup</h2>

      <input name="full_name" placeholder="Full Name" onChange={handleChange} />
      <br /><br />

      <input name="email" placeholder="Email" onChange={handleChange} />
      <br /><br />

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={handleChange}
      />
      <br /><br />

      <input name="phone" placeholder="Phone" onChange={handleChange} />
      <br /><br />

      <select name="role" onChange={handleChange}>
        <option value="user">User</option>
        <option value="hospital_admin">Hospital Admin</option>
        <option value="ambulance_admin">Ambulance Admin</option>
      </select>
      <br /><br />

      <button onClick={handleSignup} disabled={loading}>
        {loading ? "Creating..." : "Signup"}
      </button>
    </div>
  );
}