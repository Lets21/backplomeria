const express = require("express");
const Solicitud = require("../models/Solicitud");
const { authenticate } = require("../utils/auth");

const router = express.Router();

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

router.get("/", authenticate, async (req, res) => {
  try {
    const { estado, categoria, urgencia, search } = req.query;
    const filter = {};

    if (estado) filter.estado = estado;
    if (categoria) filter.categoria = categoria;
    if (urgencia) filter.urgencia = urgencia;

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { nombre: regex },
        { email: regex },
        { telefono: regex },
      ];
    }

    const solicitudes = await Solicitud.find(filter).sort({ created_at: -1 });
    res.json(solicitudes);
  } catch (error) {
    console.error("Error fetching solicitudes:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      nombre,
      telefono,
      email,
      direccion,
      sector,
      categoria,
      servicio,
      urgencia,
      descripcion,
      imagen_url,
      fecha_preferida,
    } = req.body;

    if (!nombre || !telefono || !direccion || !sector || !categoria || !servicio || !urgencia || !descripcion) {
      return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    const solicitud = new Solicitud({
      nombre,
      telefono,
      email: email || "",
      direccion,
      sector,
      categoria,
      servicio,
      urgencia,
      descripcion,
      imagen_url: imagen_url || null,
      fecha_preferida: parseDate(fecha_preferida),
      estado: "pendiente",
      notas_internas: null,
    });

    await solicitud.save();
    res.status(201).json(solicitud);
  } catch (error) {
    console.error("Error creating solicitud:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", authenticate, async (req, res) => {
  try {
    const solicitud = await Solicitud.findById(req.params.id);
    if (!solicitud) {
      return res.status(404).json({ error: "Solicitud not found" });
    }
    res.json(solicitud);
  } catch (error) {
    console.error("Error fetching solicitud:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", authenticate, async (req, res) => {
  try {
    const updates = {};
    if (req.body.estado !== undefined) updates.estado = req.body.estado;
    if (req.body.notas_internas !== undefined) updates.notas_internas = req.body.notas_internas;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields to update" });
    }

    const solicitud = await Solicitud.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    if (!solicitud) {
      return res.status(404).json({ error: "Solicitud not found" });
    }

    res.json(solicitud);
  } catch (error) {
    console.error("Error updating solicitud:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const solicitud = await Solicitud.findByIdAndDelete(req.params.id);
    if (!solicitud) {
      return res.status(404).json({ error: "Solicitud not found" });
    }
    res.json({ message: "Solicitud deleted successfully" });
  } catch (error) {
    console.error("Error deleting solicitud:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
