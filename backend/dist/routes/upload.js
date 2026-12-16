"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("../middleware/auth");
const r2_1 = require("../services/r2");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// Configuração do multer para upload em memória
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new errorHandler_1.AppError('O arquivo deve ser uma imagem', 400));
        }
        cb(null, true);
    },
});
// POST /api/upload - Upload de imagem para Cloudflare (admin)
router.post('/', auth_1.authRequired, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }
    try {
        const result = await (0, r2_1.uploadImage)(req.file.buffer, req.file.originalname, req.file.mimetype);
        res.status(201).json(result);
    }
    catch (error) {
        console.error('Erro no upload:', error);
        throw error;
    }
});
router.delete('/:id', auth_1.authRequired, async (req, res) => {
    await (0, r2_1.deleteUploadedImage)(req.params.id);
    res.status(204).send();
});
exports.default = router;
