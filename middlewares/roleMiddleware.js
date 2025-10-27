
module.exports = function permitRoles(...rolesPermitidos) {
return (req, res, next) => {
    try {
    // Validar que el usuario exista (lo asigna el authMiddleware)
    if (!req.user) {
        return res.status(401).json({ ok: false, message: 'No autenticado.' });
    }

    const { tipo_usuario, correo } = req.user;

    // Validar si el rol está permitido
    if (!rolesPermitidos.includes(tipo_usuario)) {
        console.warn(`🚫 Acceso denegado a ${correo} (${tipo_usuario})`);
        return res.status(403).json({
        ok: false,
        message: 'Acceso denegado: no tienes permisos suficientes.'
        });
    }

    // ✅ Tiene permiso → continuar
    next();
    } catch (err) {
    console.error('Error en roleMiddleware:', err);
    res.status(500).json({
        ok: false,
        message: 'Error interno en el control de permisos.'
    });
    }
};
};
