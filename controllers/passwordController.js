const crypto = require("crypto");
const User = require("../models/User");
const nodemailer = require("nodemailer");

// Solicitar restablecimiento
exports.requestPasswordReset = async (req, res, next) => {
try {
    const { correo } = req.body;
    const user = await User.findOne({ correo, activo: true });
    if (!user) return res.status(404).json({ ok: false, message: "Usuario no encontrado" });

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hora
    await user.save();

    const resetURL = `${process.env.BACKEND_URL}/api/password/verify/${resetToken}`;

    const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
    to: user.correo,
    from: `"Soporte" <${process.env.EMAIL_USER}>`,
    subject: "Recuperación de contraseña",
    html: `
        <p>Hola ${user.nombre},</p>
        <p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p>
        <a href="${resetURL}">Restablecer contraseña</a>
        <p>Este enlace expira en 1 hora.</p>
    `
    });

    res.json({ ok: true, message: "Correo enviado correctamente" });
} catch (err) {
    next(err);
}
};

//  Verificar token y crear cookie segura
exports.verifyResetToken = async (req, res) => {
try {
    const tokenHash = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).send("Token inválido o expirado");

    // 🔐 Cookie segura con el token
    res.cookie("resetToken", req.params.token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 15 * 60 * 1000 // 15 minutos
    });

    // Redirige al frontend sin token visible
    res.redirect(`${process.env.FRONTEND_URL}/views/reset-password.html`);
} catch (err) {
    res.status(500).send("Error interno del servidor");
}
};

//Restablecer contraseña
exports.resetPassword = async (req, res, next) => {
try {
    const { nuevaContrasena } = req.body;
    const token = req.cookies.resetToken;

    if (!token) return res.status(401).json({ ok: false, message: "Token no proporcionado" });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ ok: false, message: "Token inválido o expirado" });

    user.contrasena = nuevaContrasena;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.clearCookie("resetToken");
    res.json({ ok: true, message: "Contraseña actualizada correctamente" });
} catch (err) {
    next(err);
}
};
