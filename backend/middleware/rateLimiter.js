const rateLimit = require('express-rate-limit');

// General API rate limiter: 100 req per 15 min
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again later.' }
});

// Auth endpoints rate limiter: 10 req per 15 min
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts, please try again in 15 minutes.' }
});

// Strict limiter for password reset: 5 req per 60 min
const passwordResetLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many password reset attempts, please try again in an hour.' }
});

module.exports = { generalLimiter, authLimiter, passwordResetLimiter };
