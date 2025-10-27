const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minuto
    max: 60,             // 60 req por IP por minuto
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = limiter;
