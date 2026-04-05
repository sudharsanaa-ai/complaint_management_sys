import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Supabase setup
  const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Example API: Get tickets
  app.get("/api/tickets", async (req, res) => {
    const { role, userId } = req.query;
    
    let query = supabase.from("tickets").select(`
      *,
      student:profiles!student_id(full_name, email),
      assigned:profiles!assigned_to(full_name)
    `);

    if (role === "student") {
      query = query.eq("student_id", userId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  // Example API: Get stats for admin
  app.get("/api/admin/stats", async (req, res) => {
    const { data: tickets, error } = await supabase.from("tickets").select("status");
    
    if (error) return res.status(500).json({ error: error.message });

    const stats = {
      total: tickets.length,
      pending: tickets.filter(t => t.status === "pending").length,
      resolved: tickets.filter(t => t.status === "resolved").length,
      inProgress: tickets.filter(t => t.status === "in-progress").length,
    };

    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
