import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize SQLite Database
  const db = new Database("study_guide.db");
  db.exec(`
    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      certification_id TEXT,
      chapter_id INTEGER,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(certification_id, chapter_id)
    );
    
    CREATE TABLE IF NOT EXISTS quiz_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      certification_id TEXT,
      chapter_id INTEGER,
      score INTEGER,
      total INTEGER,
      taken_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      certification_id TEXT,
      experience_level TEXT,
      learning_style TEXT,
      exam_timeline TEXT,
      weekly_hours INTEGER,
      onboarded BOOLEAN DEFAULT 0,
      points INTEGER DEFAULT 0,
      total_study_time INTEGER DEFAULT 0,
      avatar_url TEXT,
      theme_id TEXT DEFAULT 'default',
      purchased_items TEXT DEFAULT '[]',
      badges TEXT DEFAULT '[]',
      awarded_ids TEXT DEFAULT '[]'
    );
  `);

  // Migration: Add new columns to user_profile if they don't exist
  try {
    const profileInfo = db.prepare("PRAGMA table_info(user_profile)").all();
    const columnsToAdd = [
      { name: "points", type: "INTEGER DEFAULT 0" },
      { name: "total_study_time", type: "INTEGER DEFAULT 0" },
      { name: "avatar_url", type: "TEXT" },
      { name: "theme_id", type: "TEXT DEFAULT 'default'" },
      { name: "purchased_items", type: "TEXT DEFAULT '[]'" },
      { name: "badges", type: "TEXT DEFAULT '[]'" },
      { name: "awarded_ids", type: "TEXT DEFAULT '[]'" }
    ];

    for (const col of columnsToAdd) {
      if (!profileInfo.some((c: any) => c.name === col.name)) {
        db.exec(`ALTER TABLE user_profile ADD COLUMN ${col.name} ${col.type}`);
      }
    }
  } catch (e) {
    console.error("Profile migration failed:", e);
  }

  // Migration: Add certification_id to progress and quiz_scores if they don't exist
  try {
    const progressInfo = db.prepare("PRAGMA table_info(progress)").all();
    const hasCertIdInProgress = progressInfo.some((col: any) => col.name === "certification_id");
    if (!hasCertIdInProgress) {
      db.exec("ALTER TABLE progress ADD COLUMN certification_id TEXT");
      // For existing data, we might want to set a default or just leave it null
      // Since it's a study guide, users might need to re-onboard if data is old
    }

    const scoresInfo = db.prepare("PRAGMA table_info(quiz_scores)").all();
    const hasCertIdInScores = scoresInfo.some((col: any) => col.name === "certification_id");
    if (!hasCertIdInScores) {
      db.exec("ALTER TABLE quiz_scores ADD COLUMN certification_id TEXT");
    }
  } catch (e) {
    console.error("Migration failed:", e);
  }

  app.use(express.json());

  // User Profile Routes
  app.get("/api/profile", (req, res) => {
    const profile = db.prepare("SELECT * FROM user_profile LIMIT 1").get();
    if (profile) {
      const p = profile as any;
      p.purchased_items = JSON.parse(p.purchased_items || "[]");
      p.badges = JSON.parse(p.badges || "[]");
      p.awarded_ids = JSON.parse(p.awarded_ids || "[]");
      p.onboarded = !!p.onboarded;
      res.json(p);
    } else {
      res.json(null);
    }
  });

  app.post("/api/profile", (req, res) => {
    const { name, certificationId, experienceLevel, learningStyle, examTimeline, weeklyHours, avatarUrl, themeId } = req.body;
    const existing = db.prepare("SELECT id FROM user_profile LIMIT 1").get();
    
    if (existing) {
      db.prepare(`
        UPDATE user_profile 
        SET name = ?, certification_id = ?, experience_level = ?, learning_style = ?, exam_timeline = ?, weekly_hours = ?, onboarded = 1, avatar_url = ?, theme_id = ?
        WHERE id = ?
      `).run(name, certificationId, experienceLevel, learningStyle, examTimeline, weeklyHours, avatarUrl || null, themeId || 'default', (existing as any).id);
    } else {
      db.prepare(`
        INSERT INTO user_profile (name, certification_id, experience_level, learning_style, exam_timeline, weekly_hours, onboarded, avatar_url, theme_id)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
      `).run(name, certificationId, experienceLevel, learningStyle, examTimeline, weeklyHours, avatarUrl || null, themeId || 'default');
    }
    res.json({ success: true });
  });

  app.post("/api/gamification/award", (req, res) => {
    const { awardId, points } = req.body;
    const profile = db.prepare("SELECT id, points, awarded_ids FROM user_profile LIMIT 1").get();
    if (!profile) return res.status(400).json({ error: "No profile found" });

    const awardedIds = JSON.parse((profile as any).awarded_ids || "[]");
    if (awardedIds.includes(awardId)) {
      return res.json({ success: false, message: "Already awarded" });
    }

    awardedIds.push(awardId);
    const newPoints = (profile as any).points + points;

    db.prepare("UPDATE user_profile SET points = ?, awarded_ids = ? WHERE id = ?")
      .run(newPoints, JSON.stringify(awardedIds), (profile as any).id);

    res.json({ success: true, points: newPoints });
  });

  app.post("/api/gamification/study-time", (req, res) => {
    const { seconds } = req.body;
    const profile = db.prepare("SELECT id, total_study_time FROM user_profile LIMIT 1").get();
    if (!profile) return res.status(400).json({ error: "No profile found" });

    const newTime = (profile as any).total_study_time + seconds;
    db.prepare("UPDATE user_profile SET total_study_time = ? WHERE id = ?")
      .run(newTime, (profile as any).id);

    res.json({ success: true, total_study_time: newTime });
  });

  app.post("/api/gamification/purchase", (req, res) => {
    const { itemId, cost, category } = req.body;
    const profile = db.prepare("SELECT id, points, purchased_items, badges FROM user_profile LIMIT 1").get();
    if (!profile) return res.status(400).json({ error: "No profile found" });

    if ((profile as any).points < cost) {
      return res.status(400).json({ error: "Insufficient points" });
    }

    const purchasedItems = JSON.parse((profile as any).purchased_items || "[]");
    const badges = JSON.parse((profile as any).badges || "[]");

    if (purchasedItems.includes(itemId)) {
      return res.status(400).json({ error: "Already purchased" });
    }

    purchasedItems.push(itemId);
    if (category === 'badge') {
      badges.push(itemId);
    }

    const newPoints = (profile as any).points - cost;

    db.prepare("UPDATE user_profile SET points = ?, purchased_items = ?, badges = ? WHERE id = ?")
      .run(newPoints, JSON.stringify(purchasedItems), JSON.stringify(badges), (profile as any).id);

    res.json({ success: true, points: newPoints });
  });

  app.post("/api/gamification/customize", (req, res) => {
    const { avatarUrl, themeId, name } = req.body;
    const profile = db.prepare("SELECT id FROM user_profile LIMIT 1").get();
    if (!profile) return res.status(400).json({ error: "No profile found" });

    db.prepare("UPDATE user_profile SET avatar_url = ?, theme_id = ?, name = ? WHERE id = ?")
      .run(avatarUrl, themeId, name, (profile as any).id);

    res.json({ success: true });
  });

  // API Routes
  app.get("/api/progress", (req, res) => {
    const { certificationId } = req.query;
    
    if (certificationId) {
      const rows = db.prepare("SELECT chapter_id FROM progress WHERE certification_id = ?").all(certificationId);
      return res.json(rows.map((row: any) => row.chapter_id));
    }

    const rows = db.prepare("SELECT certification_id, chapter_id FROM progress").all();
    // Group by certification_id
    const progressMap = rows.reduce((acc: any, row: any) => {
      if (!acc[row.certification_id]) acc[row.certification_id] = [];
      acc[row.certification_id].push(row.chapter_id);
      return acc;
    }, {});
    res.json(progressMap);
  });

  app.post("/api/progress", (req, res) => {
    const { chapterId, completed, certificationId } = req.body;
    let certId = certificationId;

    if (!certId) {
      const profile = db.prepare("SELECT certification_id FROM user_profile LIMIT 1").get();
      if (!profile) return res.status(400).json({ error: "No profile found" });
      certId = (profile as any).certification_id;
    }

    if (completed) {
      db.prepare("INSERT OR IGNORE INTO progress (certification_id, chapter_id) VALUES (?, ?)").run(certId, chapterId);
    } else {
      db.prepare("DELETE FROM progress WHERE certification_id = ? AND chapter_id = ?").run(certId, chapterId);
    }
    res.json({ success: true });
  });

  app.get("/api/scores", (req, res) => {
    const { certificationId } = req.query;

    if (certificationId) {
      const rows = db.prepare("SELECT * FROM quiz_scores WHERE certification_id = ? ORDER BY taken_at DESC").all(certificationId);
      return res.json(rows);
    }

    const rows = db.prepare("SELECT * FROM quiz_scores ORDER BY taken_at DESC").all();
    res.json(rows);
  });

  app.post("/api/scores", (req, res) => {
    const { chapterId, score, total, certificationId } = req.body;
    let certId = certificationId;

    if (!certId) {
      const profile = db.prepare("SELECT certification_id FROM user_profile LIMIT 1").get();
      if (!profile) return res.status(400).json({ error: "No profile found" });
      certId = (profile as any).certification_id;
    }

    db.prepare("INSERT INTO quiz_scores (certification_id, chapter_id, score, total) VALUES (?, ?, ?, ?)").run(certId, chapterId, score, total);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
