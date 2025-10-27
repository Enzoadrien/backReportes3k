const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
nombre: {
    type: String,
    required: true,
    trim: true
},
correo: {
    type: String,
    required: true,
    unique: true,
    lowercase: true, // Normaliza correos
    trim: true
},
contrasena: {
    type: String,
    required: true,
    select: false // Evita que se devuelva por defecto
},
id_empresa: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'empresas',
    default: null
},
tipo_usuario: {
    type: String,
    enum: ['admin', 'tecnico', 'gerencia', 'empleado'],
    default: 'empleado'
},
activo: {
    type: Boolean,
    default: true
},

resetPasswordToken: {
    type: String,
    select: false
},
resetPasswordExpires: {
    type: Date,
    select: false
}

}, { timestamps: true });

// 🔐 Hash automático de contraseña
UserSchema.pre('save', async function (next) {
if (!this.isModified('contrasena')) return next();
this.contrasena = await bcrypt.hash(this.contrasena, 10);
next();
});

// 📊 Índices útiles
UserSchema.index({ correo: 1, activo: 1 });

// ✅ Exportar modelo
module.exports = mongoose.model('usuarios', UserSchema);
