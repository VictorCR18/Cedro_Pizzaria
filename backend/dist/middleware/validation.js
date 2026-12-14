"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const errorHandler_1 = require("./errorHandler");
const validate = (schema) => async (req, _res, next) => {
    try {
        const parsed = await schema.parseAsync({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        if (parsed.body !== undefined)
            req.body = parsed.body;
        if (parsed.params !== undefined)
            req.params = parsed.params;
        if (parsed.query !== undefined) {
            Object.defineProperty(req, 'query', {
                value: parsed.query,
                configurable: true,
                enumerable: true,
                writable: true,
            });
        }
        return next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
            return next(new errorHandler_1.AppError(messages, 400));
        }
        return next(error);
    }
};
exports.validate = validate;
