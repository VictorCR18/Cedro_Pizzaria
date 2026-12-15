"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const errorHandler_1 = require("./middleware/errorHandler");
const routes_1 = __importDefault(require("./routes"));
exports.app = (0, express_1.default)();
// Segurança
exports.app.use((0, helmet_1.default)());
exports.app.use((0, cors_1.default)({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'https://kaleopizzaria.vercel.app',
    ],
}));
exports.app.use(express_1.default.json({ limit: '2mb' }));
// Health check
exports.app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'kaleo-backend', env: process.env.NODE_ENV });
});
// Rotas da API
exports.app.use('/api', routes_1.default);
// Middleware global de erros (deve ser o último)
exports.app.use(errorHandler_1.errorHandler);
exports.default = exports.app;
