import express from "express";
import path from "path";
import fs from "fs/promises";
import os from "os";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON middleware
  app.use(express.json());

  // Path to database persistence file
  const dbPath = path.join(process.cwd(), "server-data", "db.json");

  // Helper to read database
  async function readDB() {
    try {
      const data = await fs.readFile(dbPath, "utf-8");
      const parsed = JSON.parse(data);
      let dirty = false;
      if (!parsed.projects) { parsed.projects = []; dirty = true; }
      if (!parsed.schemas) { parsed.schemas = []; dirty = true; }
      if (!parsed.users) {
        parsed.users = [
          {
            id: "u1",
            name: "annadurai",
            email: "annadurai@gmail.com",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            role: "Lead Architect",
            createdAt: "2026-05-01T00:00:00.000Z"
          },
          {
            id: "u2",
            name: "Rajarajan",
            email: "rajarajan@gmail.com",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            role: "Senior Developer",
            createdAt: "2026-05-10T00:00:00.000Z"
          },
          {
            id: "u3",
            name: "Chen Wei",
            email: "chen.wei@gmail.com",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            role: "Frontend Specialist",
            createdAt: "2026-05-12T00:00:00.000Z"
          },
          {
            id: "u4",
            name: "Mary Jane",
            email: "mary.jane@gmail.com",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            role: "Backend Engineer",
            createdAt: "2026-05-15T00:00:00.000Z"
          }
        ];
        dirty = true;
      }
      if (!parsed.records) {
        parsed.records = [
          { id: "r1", userId: "u1", type: "credit", amount: 120, description: "Added Docker support & routes", date: "2026-05-31T10:00:00.000Z" },
          { id: "r2", userId: "u2", type: "credit", amount: 85, description: "Compiled Vite build files", date: "2026-05-31T09:00:00.000Z" },
          { id: "r3", userId: "u4", type: "credit", amount: 150, description: "Optimized DB lookup queries", date: "2026-05-30T14:30:00.000Z" },
          { id: "r4", userId: "u1", type: "debit", amount: 30, description: "Reverted deprecated styling modules", date: "2026-05-30T11:15:00.000Z" },
          { id: "r5", userId: "u1", type: "credit", amount: 200, description: "Migrated authentication logic", date: "2026-05-28T09:00:00.000Z" },
          { id: "r6", userId: "u3", type: "credit", amount: 95, description: "Refined tailwind responsive headers", date: "2026-05-28T16:20:00.000Z" },
          { id: "r7", userId: "u2", type: "credit", amount: 320, description: "Deployed initial Cloud Run cluster", date: "2026-05-21T11:00:00.000Z" },
          { id: "r8", userId: "u4", type: "credit", amount: 240, description: "Constructed schemas JSON layout", date: "2026-05-21T08:45:00.000Z" },
          { id: "r9", userId: "u3", type: "credit", amount: 180, description: "Tailwind UI integration", date: "2026-05-11T15:00:00.000Z" },
          { id: "r10", userId: "u1", type: "credit", amount: 300, description: "Set up project initialization scripts", date: "2026-05-11T10:30:00.000Z" },
          { id: "r11", userId: "u2", type: "debit", amount: 50, description: "Debugged websocket broken links", date: "2026-05-11T11:00:00.000Z" }
        ];
        dirty = true;
      }
      if (!parsed.systemStats) {
        parsed.systemStats = { totalQueries: 0, schemasGenerated: 0 };
        dirty = true;
      }
      if (dirty) {
        await fs.mkdir(path.dirname(dbPath), { recursive: true });
        await fs.writeFile(dbPath, JSON.stringify(parsed, null, 2), "utf-8");
      }
      return parsed;
    } catch (err) {
      // In case directory or file doesn't exist, create initial dummy DB structure
      const defaultState = {
        projects: [],
        schemas: [],
        users: [
          {
            id: "u1",
            name: "annadurai",
            email: "annadurai@gmail.com",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            role: "Lead Architect",
            createdAt: "2026-05-01T00:00:00.000Z"
          },
          {
            id: "u2",
            name: "Rajarajan",
            email: "rajarajan@gmail.com",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            role: "Senior Developer",
            createdAt: "2026-05-10T00:00:00.000Z"
          },
          {
            id: "u3",
            name: "Chen Wei",
            email: "chen.wei@gmail.com",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            role: "Frontend Specialist",
            createdAt: "2026-05-12T00:00:00.000Z"
          },
          {
            id: "u4",
            name: "Mary Jane",
            email: "mary.jane@gmail.com",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            role: "Backend Engineer",
            createdAt: "2026-05-15T00:00:00.000Z"
          }
        ],
        records: [
          { id: "r1", userId: "u1", type: "credit", amount: 120, description: "Added Docker support & routes", date: "2026-05-31T10:00:00.000Z" },
          { id: "r2", userId: "u2", type: "credit", amount: 85, description: "Compiled Vite build files", date: "2026-05-31T09:00:00.000Z" },
          { id: "r3", userId: "u4", type: "credit", amount: 150, description: "Optimized DB lookup queries", date: "2026-05-30T14:30:00.000Z" },
          { id: "r4", userId: "u1", type: "debit", amount: 30, description: "Reverted deprecated styling modules", date: "2026-05-30T11:15:00.000Z" },
          { id: "r5", userId: "u1", type: "credit", amount: 200, description: "Migrated authentication logic", date: "2026-05-28T09:00:00.000Z" },
          { id: "r6", userId: "u3", type: "credit", amount: 95, description: "Refined tailwind responsive headers", date: "2026-05-28T16:20:00.000Z" },
          { id: "r7", userId: "u2", type: "credit", amount: 320, description: "Deployed initial Cloud Run cluster", date: "2026-05-21T11:00:00.000Z" },
          { id: "r8", userId: "u4", type: "credit", amount: 240, description: "Constructed schemas JSON layout", date: "2026-05-21T08:45:00.000Z" },
          { id: "r9", userId: "u3", type: "credit", amount: 180, description: "Tailwind UI integration", date: "2026-05-11T15:00:00.000Z" },
          { id: "r10", userId: "u1", type: "credit", amount: 300, description: "Set up project initialization scripts", date: "2026-05-11T10:30:00.000Z" },
          { id: "r11", userId: "u2", type: "debit", amount: 50, description: "Debugged websocket broken links", date: "2026-05-11T11:00:00.000Z" }
        ],
        systemStats: { totalQueries: 0, schemasGenerated: 0 }
      };
      await fs.mkdir(path.dirname(dbPath), { recursive: true });
      await fs.writeFile(dbPath, JSON.stringify(defaultState, null, 2));
      return defaultState;
    }
  }

  // Helper to write database
  async function writeDB(data: any) {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), "utf-8");
  }

  // Lazy Initialization of Gemini as mandated
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not set. Please add it to your Secrets in Google AI Studio Settings.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // ==========================================
  // Backend API Routing
  // ==========================================

  // 1. Projects REST API (CRUD)
  app.get("/api/projects", async (req, res) => {
    try {
      const db = await readDB();
      res.json(db.projects || []);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to load projects: " + err.message });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const db = await readDB();
      const { name, description, techStack, status } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Project name is required" });
      }

      const newProject = {
        id: "p_" + Date.now(),
        name,
        description: description || "",
        techStack: techStack || "MERN Stack",
        status: status || "Planning",
        createdAt: new Date().toISOString()
      };

      db.projects = db.projects || [];
      db.projects.push(newProject);
      await writeDB(db);

      res.status(201).json(newProject);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to create project: " + err.message });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const db = await readDB();
      const { id } = req.params;
      const { name, description, techStack, status } = req.body;

      const projectIndex = (db.projects || []).findIndex((p: any) => p.id === id);
      if (projectIndex === -1) {
        return res.status(404).json({ error: "Project not found" });
      }

      if (name) db.projects[projectIndex].name = name;
      if (description !== undefined) db.projects[projectIndex].description = description;
      if (techStack !== undefined) db.projects[projectIndex].techStack = techStack;
      if (status !== undefined) db.projects[projectIndex].status = status;

      await writeDB(db);
      res.json(db.projects[projectIndex]);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to update project: " + err.message });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const db = await readDB();
      const { id } = req.params;

      const projectExists = (db.projects || []).some((p: any) => p.id === id);
      if (!projectExists) {
        return res.status(404).json({ error: "Project not found" });
      }

      db.projects = db.projects.filter((p: any) => p.id !== id);
      await writeDB(db);
      res.json({ success: true, message: "Project deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to delete project: " + err.message });
    }
  });

  // 2. Mongoose/Database Schemas CRUD
  app.get("/api/schemas", async (req, res) => {
    try {
      const db = await readDB();
      res.json(db.schemas || []);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch schemas: " + err.message });
    }
  });

  app.post("/api/schemas", async (req, res) => {
    try {
      const db = await readDB();
      const { name, fields } = req.body;
      if (!name || !fields || !Array.isArray(fields)) {
        return res.status(400).json({ error: "Name and fields array are required" });
      }

      const newSchema = {
        id: "s_" + Date.now(),
        name,
        fields,
        createdAt: new Date().toISOString()
      };

      db.schemas = db.schemas || [];
      db.schemas.push(newSchema);
      db.systemStats = db.systemStats || { totalQueries: 0, schemasGenerated: 0 };
      db.systemStats.schemasGenerated = (db.systemStats.schemasGenerated || 0) + 1;
      await writeDB(db);

      res.status(201).json(newSchema);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to save schema: " + err.message });
    }
  });

  app.delete("/api/schemas/:id", async (req, res) => {
    try {
      const db = await readDB();
      const { id } = req.params;

      const schemaExists = (db.schemas || []).some((s: any) => s.id === id);
      if (!schemaExists) {
        return res.status(404).json({ error: "Schema not found" });
      }

      db.schemas = db.schemas.filter((s: any) => s.id !== id);
      await writeDB(db);
      res.json({ success: true, message: "Schema deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to delete schema: " + err.message });
    }
  });

  // MERN Users CRUD endpoints
  app.get("/api/users", async (req, res) => {
    try {
      const db = await readDB();
      res.json(db.users || []);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch users: " + err.message });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const db = await readDB();
      const { name, email, role, avatar } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: "Name and email are required parameters." });
      }

      const randomId = "u_" + Date.now();
      const newUser = {
        id: randomId,
        name,
        email,
        avatar: avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
        role: role || "Contributor",
        createdAt: new Date().toISOString()
      };

      db.users = db.users || [];
      db.users.push(newUser);
      await writeDB(db);
      res.status(201).json(newUser);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to save user: " + err.message });
    }
  });

  // MERN Contribution Credits & Debits ledger endpoints
  app.get("/api/records", async (req, res) => {
    try {
      const db = await readDB();
      res.json(db.records || []);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch transaction records: " + err.message });
    }
  });

  app.post("/api/records", async (req, res) => {
    try {
      const db = await readDB();
      const { userId, type, amount, description } = req.body;
      if (!userId || !type || !amount || !description) {
        return res.status(400).json({ error: "Missing required record parameters: userId, type, amount, description." });
      }

      if (type !== "credit" && type !== "debit") {
        return res.status(400).json({ error: "Record type must be 'credit' or 'debit'." });
      }

      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ error: "Amount must be a positive number greater than 0." });
      }

      const newRecord = {
        id: "r_" + Date.now(),
        userId,
        type,
        amount: parsedAmount,
        description,
        date: new Date().toISOString()
      };

      db.records = db.records || [];
      db.records.push(newRecord);
      await writeDB(db);
      res.status(201).json(newRecord);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to save credit/debit record: " + err.message });
    }
  });

  // 3. Real Server and System Metrics Endpoint
  app.get("/api/server-stats", async (req, res) => {
    try {
      const db = await readDB();
      const uptimeSec = Math.round(os.uptime());
      const totalMemBytes = os.totalmem();
      const freeMemBytes = os.freemem();
      const usedMemBytes = totalMemBytes - freeMemBytes;

      const stats = {
        uptime: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m ${uptimeSec % 60}s`,
        platform: `${os.type()} ${os.release()} (${os.arch()})`,
        cpuModel: os.cpus()[0]?.model || "Unknown Processor",
        cpuCount: os.cpus().length,
        memory: {
          totalMB: Math.round(totalMemBytes / (1024 * 1024)),
          usedMB: Math.round(usedMemBytes / (1024 * 1024)),
          freeMB: Math.round(freeMemBytes / (1024 * 1024)),
          percentUsed: Math.round((usedMemBytes / totalMemBytes) * 100),
        },
        nodeVersion: process.version,
        envCheck: {
          hasGeminiKey: !!process.env.GEMINI_API_KEY,
          hasAppUrl: !!process.env.APP_URL,
        },
        databaseState: {
          totalProjects: (db.projects || []).length,
          totalSchemas: (db.schemas || []).length,
          dbSize: (await fs.stat(dbPath).catch(() => ({ size: 0 }))).size
        }
      };

      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to retrieve real stats: " + err.message });
    }
  });

  // 4. Server-Side AI Coding & Architecture Generator (Gemini)
  app.post("/api/gemini/generate", async (req, res) => {
    const { prompt, contextType } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt string is required" });
    }

    try {
      // Direct call using the correct client
      const client = getGeminiClient();

      // System instruction sets the persona of a senior full-stack developer
      let instruction = "You are an elite, practical Senior MERN (MongoDB, Express, React, Node) Full-Stack Developer. Provide concise, clean, modular code snippets or responses. ALWAYS use modern ES6 syntax.";
      if (contextType === "schema") {
        instruction += " Focus on producing pristine Mongoose schema representations and explaining Mongoose model definitions.";
      } else if (contextType === "router") {
        instruction += " Focus on producing pristine Express router endpoints, demonstrating complete CRUD pipelines, express validation, and REST compliance.";
      } else {
        instruction += " Provide structural instructions, explaining MERN components setup with Tailwind layout practices.";
      }

      // Increment schema queries or overall requests stats
      const db = await readDB();
      db.systemStats = db.systemStats || { totalQueries: 0, schemasGenerated: 0 };
      db.systemStats.totalQueries = (db.systemStats.totalQueries || 0) + 1;
      await writeDB(db);

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: instruction,
        },
      });

      const responseText = response.text || "No output returned by Gemini model.";
      res.json({ text: responseText });
    } catch (err: any) {
      console.error("Gemini Error:", err);
      // Return beautiful, readable error states to the client rather than basic JSON
      res.status(500).json({
        error: "Gemini Generation Failed",
        details: err.message || "Unknown error inside GoogleGenAI SDK."
      });
    }
  });

  // ==========================================
  // Vite Integration & Static File Serving
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback for all other non-API requests
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Daily thanthi Annadurai ERP listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal: failed to start server", err);
});
