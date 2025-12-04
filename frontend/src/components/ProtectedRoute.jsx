import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../utils/api";

export default function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    // Agar user logged in nahi hai, login page pe redirect karo
    return <Navigate to="/" replace />;
  }

  return children;
}