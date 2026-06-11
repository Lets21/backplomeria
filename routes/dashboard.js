const express = require("express");
const Solicitud = require("../models/Solicitud");
const { authenticate } = require("../utils/auth");

const router = express.Router();

router.get("/resumen", authenticate, async (req, res) => {
  try {
    const solicitudes = await Solicitud.find();

    const total = solicitudes.length;
    const pendientes = solicitudes.filter((s) => s.estado === "pendiente").length;
    const enProceso = solicitudes.filter((s) => s.estado === "en_proceso").length;
    const finalizados = solicitudes.filter((s) => s.estado === "finalizado").length;
    const cancelados = solicitudes.filter((s) => s.estado === "cancelado").length;
    const emergencias = solicitudes.filter((s) => s.urgencia === "emergencia").length;

    const categoriaMap = {};
    const urgenciaMap = {};
    solicitudes.forEach((s) => {
      categoriaMap[s.categoria] = (categoriaMap[s.categoria] || 0) + 1;
      urgenciaMap[s.urgencia] = (urgenciaMap[s.urgencia] || 0) + 1;
    });

    const porCategoria = Object.entries(categoriaMap).map(([categoria, cantidad]) => ({
      categoria,
      cantidad,
    }));
    const porUrgencia = Object.entries(urgenciaMap).map(([urgencia, cantidad]) => ({
      urgencia,
      cantidad,
    }));

    const ultimasSolicitudes = solicitudes
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);

    res.json({
      total,
      pendientes,
      enProceso,
      finalizados,
      cancelados,
      emergencias,
      porCategoria,
      porUrgencia,
      ultimasSolicitudes,
    });
  } catch (error) {
    console.error("Error fetching dashboard resumen:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
