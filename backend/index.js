import express from "express";
import mysql from "mysql2";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

dotenv.config();
const app = express();
const port = 8800;

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "gradyjovelino",
  password: process.env.DB_PASSWORD || "yokoso",
  database: process.env.DB_NAME || "alternajob",
});
db.connect(err => {
  if (err) return console.error("Erreur MySQL :", err);
  console.log("Connecté à MySQL");
});

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: "Pas de token" });
  jwt.verify(token, process.env.JWT_SECRET || "secret", (err, user) => {
    if (err) return res.status(403).json({ error: "Token invalide" });
    req.user = user;
    next();
  });
};

// LOGIN/REGISTER
app.post("/api/register", async (req, res) => {
  const { first_name, last_name, email, password, phone, role } = req.body;
  if (!first_name || !last_name || !email || !password) 
    return res.status(400).json({ error: "Champs obligatoires manquants" });

  try {
    const hash = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users (first_name, last_name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?, ?)",
      [first_name, last_name, email, hash, phone, role],
      err => err ? res.status(500).json({ error: "Erreur serveur" }) : res.status(201).json({ message: "Utilisateur créé" })
    );
  } catch {
    res.status(500).json({ error: "Erreur lors de l'inscription" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    if (!results.length)
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });

    const user = results[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid)
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "24h" }
    );

    res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        company_id: user.company_id
      },
    }
    );
  }
  );
}
);

//vérifier le token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: "Pas de token" });
  }
  jwt.verify(token, process.env.JWT_SECRET || "secret", (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Token invalide" });
    }
    req.user = user;
    next();
  }
);
};

// Mettre à jour un utilisateur
app.put("/api/users/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, password } = req.body;
  if (req.user.id != id) {
    return res.status(403).json({ error: "Erreur" });
  }

  try {
    let sql;
    let params;

    // Si un nouveau mot de passe est fourni
    if (password && password.trim() !== "") {
      const hash = await bcrypt.hash(password, 10);
      sql = "UPDATE users SET first_name=?, last_name=?, email=?, phone=?, password_hash=? WHERE id=?";
      params = [first_name, last_name, email, phone, hash, id];
    } else {
      sql = "UPDATE users SET first_name=?, last_name=?, email=?, phone=? WHERE id=?";
      params = [first_name, last_name, email, phone, id];
    }

    db.query(sql, params, (err, result) => {
      if (err) {
        console.error("Erreur:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      if (!result.affectedRows) {
        return res.status(404).json({ error: "Erreur" });
      }
      res.json({ message: "Profil mis à jour avec succès" });
    });
  } catch (err) {
    console.error("Erreur:", err);
    res.status(500).json({ error: "Erreur" });
  }
}
);

// Supprimer un utilisateur
app.delete("/api/users/:id", authenticateToken, (req, res) => {
  const { id } = req.params;

  if (req.user.id != id) {
    return res.status(403).json({ error: "Erreur" });
  }

  db.query("DELETE FROM applications WHERE user_id=?", [id], (err) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    db.query("DELETE FROM users WHERE id=?", [id], (err, result) => {
      if (err) {
        console.error("Erreur:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json({ message: "Compte supprimé" });
    }
  );
  }
);
}
);

// Créer une entreprise et lier au recruteur
app.post("/api/companies", authenticateToken, (req, res) => {
  const { name, email, phone, city, recruiter_id } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Le nom de l'entreprise est obligatoire" });
  }
  if (req.user.role !== 'RECRUITER') {
    return res.status(403).json({ error: "Tu n'es pas une entreprise" });
  }
  const checkSql = "SELECT company_id FROM users WHERE id = ?";
  db.query(checkSql, [recruiter_id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    if (result[0]?.company_id) {
      return res.status(409).json({ error: "Vous avez déjà une entreprise" });
    }

    // Créer l'entreprise
    const insertCompany = "INSERT INTO companies (name, email, phone, city) VALUES (?, ?, ?, ?)";
    db.query(insertCompany, [name, email, phone, city], (err, result) => {
      if (err) {
        console.error("Erreur:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }

      const companyId = result.insertId;
      const updateUser = "UPDATE users SET company_id = ? WHERE id = ?";
      db.query(updateUser, [companyId, recruiter_id], (err) => {
        if (err) {
          console.error("Erreur:", err);
          return res.status(500).json({ error: "Erreur lors de la liaison" });
        }

        res.status(201).json({ 
          message: "Entreprise créée avec succès",
          company_id: companyId
        });
      });
    }
  );
  }
);
}
);

app.get("/api/companies/my-company", authenticateToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT c.id, c.name, c.email, c.phone, c.city
    FROM companies c
    JOIN users u ON u.company_id = c.id
    WHERE u.id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    if (!result.length) {
      return res.status(404).json({ error: "Aucune entreprise trouvée" });
    }
    res.json(result[0]);
  }
  );
});

// Mettre à jour une entreprise
app.put("/api/companies/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { name, email, phone, city } = req.body;
  const checkSql = "SELECT company_id FROM users WHERE id = ?";
  db.query(checkSql, [req.user.id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }

    if (!result[0] || result[0].company_id != id) {
      return res.status(403).json({ error: "Non autorisé" });
    }
    const updateSql = "UPDATE companies SET name=?, email=?, phone=?, city=? WHERE id=?";
    db.query(updateSql, [name, email, phone, city, id], (err, result) => {
      if (err) {
        console.error("Erreur:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      if (!result.affectedRows) {
        return res.status(404).json({ error: "Entreprise non trouvée" });
      }
      res.json({ message: "Entreprise mise à jour" });
    }
  );
  }
  );
});

app.get("/api/companies", (req, res) => {
  const sql = "SELECT id, name, city FROM companies ORDER BY name";
  db.query(sql, (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    res.json(result);
  }
  );
});

// RECRUTEURS
app.get("/api/companies", (req, res) => {
  db.query("SELECT id, name, city FROM companies ORDER BY name", (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) : res.json(result)
  );
});

app.get("/api/companies/:id", (req, res) => {
  db.query("SELECT * FROM companies WHERE id=?", [req.params.id], (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) :
    !result.length ? res.status(404).json({ error: "Entreprise non trouvée" }) : res.json(result[0])
  );
});

// ANNONCES
app.get("/api/ads", (req, res) => {
  db.query("SELECT ads.id, ads.title, ads.city, ads.salary, ads.duration FROM ads ORDER BY id DESC", (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) : res.json(result)
  );
});

app.get("/api/ads/:id", (req, res) => {
  db.query("SELECT * FROM ads WHERE id=?", [req.params.id], (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) :
    !result.length ? res.status(404).json({ error: "Annonce non trouvée" }) : res.json(result[0])
  );
});

app.post("/api/ads", (req, res) => {
  const { title, description, company_id } = req.body;
  if (!title || !description || !company_id) return res.status(400).json({ error: "Champs obligatoires" });

  db.query("INSERT INTO ads (title, description, company_id) VALUES (?, ?, ?)", [title, description, company_id],
    (err, result) => err ? res.status(500).json({ error: "Erreur serveur" }) : res.status(201).json({ id: result.insertId })
  );
});

app.put("/api/ads/:id", (req, res) => {
  const { title, description } = req.body;
  if (!title || !description) return res.status(400).json({ error: "Champs obligatoires" });

  db.query("UPDATE ads SET title=?, description=? WHERE id=?", [title, description, req.params.id], (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) :
    !result.affectedRows ? res.status(404).json({ error: "Annonce non trouvée" }) : res.json({ message: "Annonce mise à jour" })
  );
});

app.delete("/api/ads/:id", (req, res) => {
  db.query("DELETE FROM ads WHERE id=?", [req.params.id], (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) :
    !result.affectedRows ? res.status(404).json({ error: "Annonce non trouvée" }) : res.json({ message: "Annonce supprimée" })
  );
});

// CANDIDATURES
app.post("/api/applications", (req, res) => {
  const { user_id, ad_id } = req.body;
  if (!user_id || !ad_id) return res.status(400).json({ error: "user_id et ad_id requis" });

  db.query("SELECT id FROM applications WHERE user_id=? AND ad_id=? LIMIT 1", [user_id, ad_id], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    if (result.length) return res.status(409).json({ error: "Candidature déjà envoyée" });

    db.query("INSERT INTO applications (user_id, ad_id) VALUES (?, ?)", [user_id, ad_id], (err, result2) =>
      err ? res.status(500).json({ error: "Erreur serveur" }) : res.status(201).json({ id: result2.insertId })
    );
  });
});

app.get("/api/applications/:userId", (req, res) => {
  db.query("SELECT * FROM applications WHERE user_id=? ORDER BY created_at DESC", [req.params.userId], (err, result) =>
    err ? res.status(500).json({ error: "Erreur serveur" }) : res.json(result)
  );
});

app.listen(port, () => console.log(`Serveur lancé sur http://localhost:${port}`));