# Novo tipo de categoria Galeto

## Intencao

Adicionar Galeto como tipo de produto no painel, logo depois de Pizzas, para que o atalho filtre produtos desse tipo. O tipo tambem deve estar disponivel no cadastro de categorias e ser reconhecido no cardapio publico.

## Objetivos

- Adicionar `GALETO` aos tipos de categoria aceitos na API e no frontend.
- Permitir criar e editar categorias do tipo Galeto.
- Filtrar produtos por `GALETO` pelo atalho do admin e pelo filtro da tabela.
- Exibir categorias Galeto corretamente no cardapio publico e na lista do admin.
- Manter os tipos e comportamentos existentes.

## Fora de escopo

- Alterar ou migrar categorias e produtos existentes.
- Renomear categorias, produtos ou outros tipos.
- Mudar como os produtos sao associados a categorias.

## Abordagens consideradas

1. **Novo tipo `GALETO` (escolhida):** propaga o tipo pelo cadastro, validacao, filtros e exibicao. Corresponde ao pedido de um novo tipo e garante que o atalho funcione com categorias criadas para Galeto.
2. **Atalho pelo nome da categoria:** filtraria categorias chamadas “Galeto” sem alterar os tipos existentes. Requer categorias preexistentes com esse nome e nao atende ao pedido de um tipo novo.

## Desenho

Estender o tipo compartilhado e os validadores de categoria e filtro de produtos com `GALETO`. Incluir Galeto no formulario de categoria, nos filtros da tabela e no atalho do painel imediatamente depois de Pizzas. Ajustar o layout dos atalhos para acomodar quatro botoes. Adicionar rotulo e icone correspondentes no cardapio e exibir corretamente o tipo na tabela administrativa.

## Restricoes

O campo `Category.type` no Prisma e uma string, portanto nao exige migracao de banco. O endpoint de produtos ja aplica `categoryType` diretamente ao tipo da categoria; basta permitir o novo valor na validacao.

## Decisoes para implementacao

Manter os demais tipos e fluxos inalterados. Usar um icone de comida disponivel na versao existente do `lucide-react`; nao adicionar dependencias.
