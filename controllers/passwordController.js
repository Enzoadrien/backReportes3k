const crypto = require("crypto");
const User = require("../models/User");
const nodemailer = require("nodemailer");

// 📨 Solicitar restablecimiento de contraseña
exports.requestPasswordReset = async (req, res, next) => {
  try {
    const { correo } = req.body;
    const user = await User.findOne({ correo, activo: true });

    if (!user)
      return res
        .status(404)
        .json({ ok: false, message: "Usuario no encontrado" });

    // 🧩 Generar token y hash seguro
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Guardar token en base de datos
    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hora
    await user.save();

    // 📬 Construir URL segura hacia backend
    const backendURL = process.env.BACKEND_URL || "http://localhost:4000";
    const resetURL = `${backendURL}/api/password/verify/${resetToken}`;

    // ✉️ Configurar transporte de correo
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Enviar correo al usuario
    await transporter.sendMail({
      to: user.correo,
      from: `"Soporte 3K" <${process.env.EMAIL_USER}>`,
      subject: "Recuperación de contraseña",
      html: `
        <p>Hola <strong>${user.nombre}</strong>,</p>
        <p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p>
        <p><a href="${resetURL}" target="_blank">Restablecer contraseña</a></p>
        <p>⚠️ Este enlace expirará en 1 hora.</p>
      `,
    });

    res.json({ ok: true, message: "Correo enviado correctamente" });
  } catch (err) {
    console.error("Error en requestPasswordReset:", err);
    next(err);
  }
};

// 🧠 Verificar token y crear cookie httpOnly
exports.verifyResetToken = async (req, res) => {
  try {
    const token = req.params.token;
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).send("Token inválido o expirado");

    // ✅ Guardar token en cookie httpOnly
    res.cookie("resetToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // solo con HTTPS en prod
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutos
    });

    // 🚀 Redirigir al frontend sin exponer token en URL
    const frontendURL =
      process.env.FRONTEND_URL || "http://localhost:3000";
    res.redirect(`${frontendURL}/src/views/reset-password.html`);
  } catch (err) {
    console.error("Error en verifyResetToken:", err);
    res.status(500).send("Error interno del servidor");
  }
};

// 🔐 Restablecer contraseña usando la cookie segura
exports.resetPassword = async (req, res, next) => {
  try {
    const { nuevaContrasena } = req.body;
    const token = req.cookies.resetToken;

    if (!token)
      return res
        .status(401)
        .json({ ok: false, message: "Token no proporcionado" });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res
        .status(400)
        .json({ ok: false, message: "Token inválido o expirado" });

    // ✅ Cambiar contraseña
    user.contrasena = nuevaContrasena;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // ❌ Borrar cookie
    res.clearCookie("resetToken");

    res.json({ ok: true, message: "Contraseña actualizada correctamente" });
  } catch (err) {
    console.error("Error en resetPassword:", err);
    next(err);
  }
};
