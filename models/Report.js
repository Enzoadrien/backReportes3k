const mongoose = require('mongoose');

const piezaSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 }
}, { _id: false });

const reportSchema = new mongoose.Schema({
  id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  id_empresa: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  categoria_error: { type: String, enum: ['sistema', 'pc', 'maquinaria'], required: true },
  descripcion_general: { type: String, required: true },
  descripcion_completa: { type: String, required: true },
  imagen: { type: String, default: null },
  estado_reporte: { 
    type: String, 
    enum: ['pendiente', 'en proceso', 'resuelto', 'cancelado'], 
    default: 'pendiente' 
  },
  descripcion_reparacion: { type: String, required: true },
  piezas_requeridas: { type: [piezaSchema], default: [] },
  costo_total: { type: Number, required: true, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
