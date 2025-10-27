// routes/passwordReset.js
const express = require("express");
const router = express.Router();
const { requestPasswordReset, resetPassword, verifyResetToken } = require("../controllers/passwordController");

router.post("/forgot", requestPasswordReset);
router.get("/verify/:token", verifyResetToken); // 🔹 nueva ruta segura
router.post("/reset", resetPassword);

module.exports = router;
