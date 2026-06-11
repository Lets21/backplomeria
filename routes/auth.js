const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } = process.env;

function createSession(user) {
  const accessToken = jwt.sign({ email: user.email, role: "admin" }, JWT_SECRET, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign({ email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: 3600,
  };
}

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son requeridos" });
  }

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const session = createSession({ email });
  return res.json({
    user: { email },
    session: {
      ...session,
      expires_at: Math.floor(Date.now() / 1000) + session.expires_in,
    },
  });
});

router.get("/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No authorization token provided" });
  }

  const token = authHeader.substring(7);

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    return res.json({
      user: {
        email: decoded.email,
        role: decoded.role || "admin",
      },
    });
  });
});

module.exports = router;
