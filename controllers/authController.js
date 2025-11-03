const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.login = async (req, res, next) => {
    const { correo, contrasena } = req.body;
    console.log("Intento de login:", correo);

    try{
    // Buscar usuario activo
    const user = await User.findOne({ correo, activo: true }).select('+contrasena');
    console.log("Usuario encontrado:", user ? user.correo : "NO EXISTE");

    if (!user) {
    const error = new Error('Usuario no encontrado o inactivo');
    error.statusCode = 401;
    return next(error);
    }

    // Verificar contraseña
    console.log("➡️ Contraseña enviada:", contrasena);
    console.log("➡️ Contraseña almacenada:", user.contrasena);
    const match = await bcrypt.compare(contrasena, user.contrasena);
    console.log("¿Contraseña coincide?:", match);

    if (!match) {
    const error = new Error('Contraseña incorrecta');
    error.statusCode = 401;
    return next(error);
    }

    // Crear payload JWT
    const payload = {
    id: user._id,
    tipo_usuario: user.tipo_usuario,
    correo: user.correo
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '2h' });

    // Guardar el token en una cookie
    res.cookie("token", token, {
    httpOnly: true,
    secure: false, 
    sameSite: "lax",
    maxAge: 2 * 60 * 60 * 1000 // 2 horas
    });
    res.json({ ok: true, message: 'Login exitoso' });

    console.log("✅ Login exitoso para:", user.correo);

    // Responder
    res.json({
    ok: true,
    message: 'Login exitoso',
    user: {
        id: user._id,
        nombre: user.nombre,
        tipo_usuario: user.tipo_usuario,
        correo: user.correo
    }
    });  

} catch(err){
    next(err);
}
};

