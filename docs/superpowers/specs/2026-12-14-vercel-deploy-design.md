# Deploy Vercel da Kaleo Pizzaria

## Intencao

Publicar frontend e API no mesmo projeto Vercel, com `https://kaleopizzaria.vercel.app` como endereco publico, para que o cliente use a loja e o painel administrativo com uma API integrada.

## Objetivos

- Encaminhar `/api/*` ao backend Express e as demais rotas ao frontend Vite.
- Configurar o frontend para usar `/api`, mantendo chamadas e navegacao no mesmo dominio.
- Publicar front e back e validar o health check e uma leitura publica de dados pela URL de producao.

## Fora de escopo

- Alterar funcionalidades da loja, o banco de dados ou as regras de negocio.
- Criar ou substituir banco, credenciais, armazenamento R2 ou dados de producao.
- Publicar segredos em arquivos do repositorio.

## Abordagens consideradas

1. **Um projeto e um dominio Vercel (escolhida):** roteia `/api/*` ao backend e o restante ao frontend. Atende ao endereco solicitado e evita CORS entre front e API.
2. **Projetos Vercel separados:** mantem uma URL distinta para a API e exige configurar a URL publica e o CORS. Isola os deploys, mas nao corresponde tao bem ao encaminhamento ja configurado no projeto.

## Desenho

Manter o destino publico em `https://kaleopizzaria.vercel.app`. Corrigir a configuracao de producao do frontend para usar `/api`, validar a configuracao de servicos Vercel para o monorepo e confirmar que o backend e executavel no runtime da Vercel. Fazer build, publicar front e back, entao testar `/health` e um endpoint publico sob `/api`. A origem da URL da API deve permanecer a mesma da pagina.

## Restricoes e pre-requisitos

- O backend requer `DATABASE_URL` e `JWT_SECRET`; configure tambem uma `ADMIN_PASSWORD` forte e exclusiva. A API recusa iniciar em producao com a senha padrao. Outros servicos podem requerer variaveis adicionais. Configurar segredos somente no ambiente Vercel, nunca no repositorio.
- O dominio publico e o health check atualmente retornam 404, e o ambiente local nao tem Vercel CLI nem vinculo de projeto detectado. O deploy real depende de acesso autenticado ao projeto Vercel e de variaveis de producao validas.
- Antes da publicacao, validar builds e suporte real ao formato `services` em `vercel.json`; nao considerar a integracao concluida apenas porque o build local passou.

## Decisoes restantes para implementacao

O implementador deve manter as rotas atuais, usar os comandos de build existentes e parar antes da publicacao se o acesso autenticado ou as variaveis obrigatorias nao estiverem disponiveis. A verificacao de producao deve confirmar respostas HTTP reais do backend atraves do dominio publico.
