"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAdminToken = exports.authRequired = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const errorHandler_1 = require("./errorHandler");
const authRequired = (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        return next(new errorHandler_1.AppError('Token de autenticação não fornecido', 401));
    }
    const token = header.split(' ')[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        if (decoded.role !== 'admin') {
            return next(new errorHandler_1.AppError('Acesso restrito a administradores', 403));
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            return next(new errorHandler_1.AppError('Token expirado', 401));
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            return next(new errorHandler_1.AppError('Token inválido', 401));
        }
        return next(new errorHandler_1.AppError('Falha na autenticação', 401));
    }
};
exports.authRequired = authRequired;
const generateAdminToken = (userId) => {
    return jsonwebtoken_1.default.sign({ sub: userId, role: 'admin' }, env_1.env.JWT_SECRET, {
        expiresIn: '8h',
    });
};
exports.generateAdminToken = generateAdminToken;
