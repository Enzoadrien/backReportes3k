const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  nombre: { type: String, required: true, index: true },
  num_empleados: { type: Number, default: 0 },
  adeudo: { type: Number, default: 0.00 },
  total_adeudo: { type: Number, default: 0.00 },
  direccion: { type: Object } // puedes ajustar a subdocumento si necesitas validación
}, { timestamps: true });

module.exports = mongoose.model('empresas', companySchema);
