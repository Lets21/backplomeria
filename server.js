require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const solicitudesRoutes = require("./routes/solicitudes");
const dashboardRoutes = require("./routes/dashboard");

const {
  MONGODB_URI,
  CORS_ORIGIN = "http://localhost:3000",
  PORT = 4000,
  JWT_SECRET,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
} = process.env;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI environment variable");
  process.exit(1);
}

if (!JWT_SECRET) {
  console.error("Missing JWT_SECRET environment variable");
  process.exit(1);
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables");
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI, {
    dbName: "aquavolt",
  })
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((error) => {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  });

const app = express();

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "AquaVolt backend is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/solicitudes", solicitudesRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Backend is listening on http://localhost:${PORT}`);
});
