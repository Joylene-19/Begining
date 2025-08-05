import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { queryClient } from "./lib/queryClient";
import { AuthProvider } from "./contexts/AuthContext";

// ADD THIS LINE:
if (typeof window !== "undefined") {
  window.queryClient = queryClient;
}

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
