"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
app_1.app.listen(env_1.env.PORT, () => {
    console.log(`🍕 Cedro Pizzaria API rodando na porta ${env_1.env.PORT}`);
    console.log(`📊 Ambiente: ${env_1.env.NODE_ENV}`);
    console.log(`🏥 Health check: http://localhost:${env_1.env.PORT}/health`);
});
