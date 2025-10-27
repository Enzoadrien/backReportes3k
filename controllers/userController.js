const bcrypt = require("bcrypt");
const User = require("../models/User");
const axios = require("axios");


// ===================================
// 📥 OBTENER TODOS LOS USUARIOS
// ===================================
exports.getUsers = async (req, res) => {
try {
    const users = await User.find().lean("id_empresa", "nombre");
    res.json({ ok: true, users });
} catch (error) {
    console.error("❌ Error al obtener usuarios:", error);
    res.status(500).json({ ok: false, message: "Error del servidor" });
}
};

// ===================================
// ➕ CREAR NUEVO USUARIO
// ===================================
exports.createUser = async (req, res) => {
try {
    const { nombre, correo, contrasena, id_empresa, tipo_usuario } = req.body;

    if (!nombre || !correo || !contrasena) {
    return res.status(400).json({ ok: false, message: "Faltan campos obligatorios" });
    }

    const existingUser = await User.findOne({ correo });
    if (existingUser) {
    return res.status(400).json({ ok: false, message: "El correo ya está registrado" });
    }

    const apiKey = process.env.ABSTRACT_EMAIL_API_KEY;
    const url = `https://emailreputation.abstractapi.com/v1/?api_key=${apiKey}&email=${correo}`;
    const response = await axios.get(url);
    const data = response.data;

    // Verifica que el correo sea entregable y no sea desechable
    if (
    data.email_deliverability.status !== "deliverable" ||
    data.email_quality.is_disposable === true
    ) {
    return res.status(400).json({
        ok: false,
        message: "El correo electrónico no parece válido o es temporal.",
        info: data,
    });
    }
    
    const newUser = new User({
    nombre,
    correo,
    contrasena,
    id_empresa,
    tipo_usuario,
    });

    await newUser.save();

    res.status(201).json({
    ok: true,
    message: "Usuario creado correctamente",
    user: {
        _id: newUser._id,
        nombre: newUser.nombre,
        correo: newUser.correo,
        tipo_usuario: newUser.tipo_usuario,
        activo: newUser.activo,
    },
    });
} catch (error) {
    console.error("❌ Error al crear usuario:", error);
    res.status(500).json({ ok: false, message: "Error del servidor" });
}
};

// ===================================
// ♻️ ACTUALIZAR USUARIO
// ===================================
exports.updateUser = async (req, res) => {
try {
    const { id } = req.params;
    const { nombre, correo, contrasena, id_empresa, tipo_usuario, activo } = req.body;

    const updateData = { nombre, correo, id_empresa, tipo_usuario, activo };

    if (contrasena) {
    updateData.contrasena = await bcrypt.hash(contrasena, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedUser) {
    return res.status(404).json({ ok: false, message: "Usuario no encontrado" });
    }

    res.json({
    ok: true,
    message: "Usuario actualizado correctamente",
    user: updatedUser,
    });
} catch (error) {
    console.error("❌ Error al actualizar usuario:", error);
    res.status(500).json({ ok: false, message: "Error del servidor" });
}
};

// ===================================
// 🗑️ ELIMINAR / DESACTIVAR USUARIO
// ===================================
exports.deleteUser = async (req, res) => {
try {
    const { id } = req.params;

    // Si prefieres desactivar en lugar de borrar físicamente:
    const deletedUser = await User.findByIdAndUpdate(id, { activo: false }, { new: true });

    if (!deletedUser) {
    return res.status(404).json({ ok: false, message: "Usuario no encontrado" });
    }

    res.json({
    ok: true,
    message: "Usuario desactivado correctamente",
    user: deletedUser,
    });
} catch (error) {
    console.error("❌ Error al eliminar usuario:", error);
    res.status(500).json({ ok: false, message: "Error del servidor" });
}
};
