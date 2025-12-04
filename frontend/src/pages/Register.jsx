import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register as registerApi } from "../services/auth.service";

export default function Register() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    shift: "morning", // morning | evening | night
    role: "waiter",   // waiter | chef | manager | admin
  });
  const [error, setError] = useState("");

  const onChange = (e) =>
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // Backend aapka token bhejta hai, hum yahan simple redirect karenge.
      const res = await registerApi(form);
      if (res?.success) {
        // Option A (simple): registration ke baad login page pe bhej do
        alert("Registered! Please login.");
        nav("/login");
        // Option B (auto-login): localStorage.setItem("token", res.data.token); nav("/dashboard");
      } else {
        setError(res?.message || "Registration failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-md bg-gray-800/80 border border-gray-700 rounded-2xl p-6 shadow-xl">
        <h1 className="text-2xl font-bold mb-4 text-center">Create Account</h1>

        {error ? (
          <div className="bg-red-600/20 border border-red-600 text-red-200 p-3 rounded mb-3">
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block mb-1 text-sm">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              required
              className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700 focus:outline-none"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              required
              className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              required
              minLength={6}
              className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm">Phone (optional)</label>
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700"
              placeholder="+92 3xx xxxxxxx"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-sm">Shift</label>
              <select
                name="shift"
                value={form.shift}
                onChange={onChange}
                className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700"
              >
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
                <option value="night">Night</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm">Role</label>
              <select
                name="role"
                value={form.role}
                onChange={onChange}
                className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700"
              >
                <option value="waiter">Waiter</option>
                <option value="chef">Chef</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded bg-emerald-600 hover:bg-emerald-700 transition disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="mt-4 text-sm text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-emerald-400 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
