# Destaque e ordenação dos mais pedidos no cardápio

## Intenção

Destacar e priorizar no cardápio público os produtos com mais unidades pedidas nos últimos 30 dias, ajudando clientes a encontrar os favoritos recentes.

## Objetivos e limites

- Calcular o destaque automaticamente a partir dos itens de pedidos; não criar configuração manual no formulário de produto.
- Considerar pedidos criados nos últimos 30 dias, exceto os cancelados, e somar `quantity`.
- Ordenar por quantidade vendida antes da paginação, do maior para o menor; ordenar empates e produtos sem vendas por nome.
- Mostrar o selo “Mais pedido” no cartão de cada produto líder; em caso de empate, destacar todos os líderes.
- Não mostrar selo quando não houver vendas nesse período.
- Aplicar a ordenação popular somente ao cardápio público; manter a ordenação padrão do painel administrativo.
- Não criar uma seção separada nem persistir o histórico de vendas.

## Abordagens consideradas

1. **Ordenação no backend antes da paginação (escolhida):** retorna primeiro os produtos realmente mais vendidos mesmo que a ordem alfabética os deixasse fora da página carregada.
2. **Ordenação dos cartões já carregados:** é menor, mas pode deixar de mostrar um produto popular que não veio na primeira página.
3. **Faixa separada de mais pedidos:** destacaria produtos em outra seção, mas mudaria a estrutura que o usuário pediu para manter.

## Implementação

O backend calcula unidades por produto a partir de pedidos não cancelados dentro da janela móvel de 30 dias. Uma opção de ordenação popular será solicitada pelo cardápio público; nessa opção, ordenar e paginar ocorre depois do cálculo, sem mudar a ordenação padrão do painel administrativo. A resposta inclui quantidade vendida e indicador de líder para os cartões; nenhum campo novo será armazenado no banco.

## Validação

Adicionar testes para a ordenação por quantidade, empates, ausência de vendas e aplicação da paginação depois da ordenação; verificar a janela móvel e a exclusão de pedidos cancelados na consulta do backend. Rodar os testes direcionados e a verificação de tipos/build disponível no projeto.
