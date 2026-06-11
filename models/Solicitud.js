const mongoose = require("mongoose");

const solicitudSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    telefono: { type: String, required: true },
    email: { type: String, required: false, default: "" },
    direccion: { type: String, required: true },
    sector: { type: String, required: true },
    categoria: {
      type: String,
      required: true,
      enum: ["plomeria", "electricidad", "mantenimiento"],
      default: "plomeria",
    },
    servicio: { type: String, required: true },
    urgencia: {
      type: String,
      required: true,
      enum: ["baja", "media", "alta", "emergencia"],
      default: "media",
    },
    descripcion: { type: String, required: true },
    imagen_url: { type: String, required: false, default: null },
    fecha_preferida: { type: Date, required: false, default: null },
    estado: {
      type: String,
      required: true,
      enum: ["pendiente", "contactado", "agendado", "en_proceso", "finalizado", "cancelado"],
      default: "pendiente",
    },
    notas_internas: { type: String, required: false, default: null },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
      },
    },
  }
);

module.exports = mongoose.model("Solicitud", solicitudSchema);
