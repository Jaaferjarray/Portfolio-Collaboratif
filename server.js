const express = require("express");
const mysql = require("mysql2/promise");
const session = require("express-session");
const bcrypt = require("bcrypt");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

const photoDir = path.join(__dirname, "uploads", "photos");
const certDir = path.join(__dirname, "uploads", "certificates");
const projectDir = path.join(__dirname, "uploads", "projects");

[photoDir, certDir, projectDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "portfolio_secret_key_2026",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
  })
);

app.use(express.static(__dirname));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "portfolio_collaboratif",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profileImage") {
      cb(null, photoDir);
    } else if (file.fieldname === "certificates") {
      cb(null, certDir);
    } else if (file.fieldname === "projects") {
      cb(null, projectDir);
    } else {
      cb(null, path.join(__dirname, "uploads"));
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Utilisateur non connecté" });
  }
  next();
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "bienvenue.html"));
});

app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: "Veuillez remplir tous les champs" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Les mots de passe ne correspondent pas" });
    }

    const [existingUsers] = await db.query(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: "Cet utilisateur ou cet email existe déjà" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    req.session.user = {
      id: result.insertId,
      username,
      email
    };

    res.json({
      message: "Inscription réussie",
      redirect: "home.html"
    });
  } catch (error) {
    console.error("Erreur inscription :", error);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Remplir les champs" });
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Email introuvable" });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: "Mot de passe incorrect" });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email
    };

    res.json({
      message: "Connexion réussie",
      redirect: "home.html"
    });
  } catch (error) {
    console.error("Erreur connexion :", error);
    res.status(500).json({ message: "Erreur serveur lors de la connexion" });
  }
});

app.get("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({
      message: "Déconnexion réussie",
      redirect: "login.html"
    });
  });
});

app.get("/api/me", (req, res) => {
  if (!req.session.user) {
    return res.json({ loggedIn: false });
  }

  res.json({
    loggedIn: true,
    user: req.session.user
  });
});

app.get("/api/profile", requireLogin, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [portfolioRows] = await db.query(
      "SELECT * FROM portfolios WHERE user_id = ?",
      [userId]
    );

    if (portfolioRows.length === 0) {
      return res.json({
        portfolio: null,
        certificates: [],
        projects: []
      });
    }

    const portfolio = portfolioRows[0];

    const [certificates] = await db.query(
      "SELECT * FROM certificates WHERE portfolio_id = ?",
      [portfolio.id]
    );

    const [projects] = await db.query(
      "SELECT * FROM projects WHERE portfolio_id = ?",
      [portfolio.id]
    );

    res.json({
      portfolio,
      certificates,
      projects
    });
  } catch (error) {
    console.error("Erreur récupération profil :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.post(
  "/api/profile",
  requireLogin,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "certificates", maxCount: 20 },
    { name: "projects", maxCount: 20 }
  ]),
  async (req, res) => {
    try {
      const userId = req.session.user.id;
      const {
        full_name,
        email,
        github,
        linkedin,
        phone,
        birth_date,
        level,
        skills
      } = req.body;

      const profileImage =
        req.files["profileImage"] && req.files["profileImage"][0]
          ? `/uploads/photos/${req.files["profileImage"][0].filename}`
          : null;

      const [existingPortfolio] = await db.query(
        "SELECT * FROM portfolios WHERE user_id = ?",
        [userId]
      );

      let portfolioId;

      if (existingPortfolio.length === 0) {
        const [insertResult] = await db.query(
          `INSERT INTO portfolios 
          (user_id, full_name, email, github, linkedin, phone, birth_date, level, skills, profile_image)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            full_name || "",
            email || "",
            github || "",
            linkedin || "",
            phone || "",
            birth_date || null,
            level || "",
            skills || "",
            profileImage
          ]
        );

        portfolioId = insertResult.insertId;
      } else {
        portfolioId = existingPortfolio[0].id;

        let imageToSave = existingPortfolio[0].profile_image;
        if (profileImage) {
          imageToSave = profileImage;
        }

        await db.query(
          `UPDATE portfolios
           SET full_name = ?, email = ?, github = ?, linkedin = ?, phone = ?, birth_date = ?, level = ?, skills = ?, profile_image = ?
           WHERE user_id = ?`,
          [
            full_name || "",
            email || "",
            github || "",
            linkedin || "",
            phone || "",
            birth_date || null,
            level || "",
            skills || "",
            imageToSave,
            userId
          ]
        );

        await db.query("DELETE FROM certificates WHERE portfolio_id = ?", [portfolioId]);
        await db.query("DELETE FROM projects WHERE portfolio_id = ?", [portfolioId]);
      }

      if (req.files["certificates"]) {
        for (const file of req.files["certificates"]) {
          await db.query(
            "INSERT INTO certificates (portfolio_id, file_name, file_path) VALUES (?, ?, ?)",
            [portfolioId, file.originalname, `/uploads/certificates/${file.filename}`]
          );
        }
      }

      if (req.files["projects"]) {
        for (const file of req.files["projects"]) {
          await db.query(
            "INSERT INTO projects (portfolio_id, file_name, file_path) VALUES (?, ?, ?)",
            [portfolioId, file.originalname, `/uploads/projects/${file.filename}`]
          );
        }
      }

      res.json({ message: "Portfolio enregistré avec succès" });
    } catch (error) {
      console.error("Erreur sauvegarde profil :", error);
      res.status(500).json({ message: "Erreur serveur lors de l'enregistrement" });
    }
  }
);

app.get("/api/portfolios", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.full_name,
        p.email,
        p.github,
        p.linkedin,
        p.phone,
        p.birth_date,
        p.level,
        p.skills,
        p.profile_image,
        u.username
      FROM portfolios p
      INNER JOIN users u ON p.user_id = u.id
      ORDER BY p.updated_at DESC
    `);

    const portfoliosWithFiles = [];

    for (const portfolio of rows) {
      const [certificates] = await db.query(
        "SELECT id, file_name, file_path FROM certificates WHERE portfolio_id = ?",
        [portfolio.id]
      );

      const [projects] = await db.query(
        "SELECT id, file_name, file_path FROM projects WHERE portfolio_id = ?",
        [portfolio.id]
      );

      portfoliosWithFiles.push({
        ...portfolio,
        certificates,
        projects
      });
    }

    res.json(portfoliosWithFiles);
  } catch (error) {
    console.error("Erreur portfolios :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.get("/api/portfolios/:id", async (req, res) => {
  try {
    const portfolioId = req.params.id;

    const [portfolioRows] = await db.query(
      `SELECT 
        p.*,
        u.username
       FROM portfolios p
       INNER JOIN users u ON p.user_id = u.id
       WHERE p.id = ?`,
      [portfolioId]
    );

    if (portfolioRows.length === 0) {
      return res.status(404).json({ message: "Portfolio introuvable" });
    }

    const portfolio = portfolioRows[0];

    const [certificates] = await db.query(
      "SELECT * FROM certificates WHERE portfolio_id = ?",
      [portfolioId]
    );

    const [projects] = await db.query(
      "SELECT * FROM projects WHERE portfolio_id = ?",
      [portfolioId]
    );

    res.json({
      portfolio,
      certificates,
      projects
    });
  } catch (error) {
    console.error("Erreur détail portfolio :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});