# Automatizar os bugs do estudo de QA manual marcados como candidatos

## Objetivo
Fechar o ciclo "achei à mão → automatizei": os bugs do estudo manual marcados como **Candidato** viram testes do
comportamento correto, com `test.fail`. O teste passa a monitorar cada defeito e avisa quando ele for corrigido.
Hoje esses defeitos só estão registrados em documento, sem nada que os confira a cada execução.

## Comportamento esperado (oráculo de cada bug)
Conferido no site em 2026-12-01 com `standard_user`. Todos os 8 bugs continuam se reproduzindo.

| Bug | Comportamento correto (oráculo) | Fonte do oráculo | Obtido hoje |
|---|---|---|---|
| BUG-13 | O link do carrinho é uma das 3 primeiras paradas do Tab na lista de produtos | WCAG 2.1.1 (A); o cabeçalho tem 3 controles: menu, carrinho e ordenação | Tab: menu → ordenação → produto |
| BUG-14 | Campo só com espaços (`"   "`) dá a mesma mensagem de campo vazio (3 entradas: nome, sobrenome, CEP) | `MENSAGENS.*Obrigatorio` (o site já valida o campo vazio) | Avança para o resumo |
| BUG-15 | CEP com símbolos (`abc!@#`) é recusado: vale para qualquer país (decisão da questão 1) | Nenhum formato postal tem `!@#` | CEP `abc!@#` aceito |
| BUG-18 | As 21 primeiras entradas do Lazy Load são as 21 combinações do catálogo, sem repetir | Catálogo de `src/dados/produtos.ts`: 3 produtos sem tamanho + 3 × 6 tamanhos (XS a XXL) = 21 | L da camiseta vermelha duas vezes |
| BUG-19 | Depois de concluir e apertar Voltar, não existe botão Finish ativo para um pedido sem itens | Regra do BUG-09 (não concluir pedido vazio) | Resumo vazio, `Item total: $0`, Finish ativo |
| BUG-21 | `autocomplete` = `given-name`, `family-name`, `postal-code` (3 entradas) | WCAG 1.3.5 (AA) + tokens da especificação HTML | Atributo ausente |
| BUG-22 | Páginas internas com título próprio (≠ "Swag Labs") e exatamente 1 `h1` (5 páginas) | WCAG 2.4.2 e 1.3.1 (A) | "Swag Labs" e 0 `h1` nas 5 |
| BUG-23 | Pontos do slider: alvo ≥ 24×24 px **ou** centros a ≥ 24 px do vizinho (exceção de espaçamento) | WCAG 2.5.8 (AA) | 10×10 px, centros a 20 px |

**Seletores observados:**
- Lazy Load: `/dynamic-catalog-lazy-load.html`, nomes em `data-test="lazy-load-item-N-name"`, 8 itens por leva.
- Slider: `/dynamic-catalog-slider.html`. Os pontos **não têm `data-test`**: o seletor é o papel, `button` com nome
  "Show <produto>".
- O carrinho tem `role="button"` e não tem `href`.

## Escopo de execução
- BUG-13, 14, 18, 19, 21 e 22: só **chromium**, em `defeitos-conhecidos.spec.ts`. O defeito é do site, não do
  navegador, e esse é o padrão dos CT-DEF.
- BUG-23: **mobile-chrome e mobile-safari**, em `mobile.spec.ts` (alvo de toque só faz sentido no celular).

## Critérios de aceite
- [ ] Cada bug candidato tem um teste do comportamento correto, com `test.fail` e anotação `BUG-NN`.
- [ ] Cada teste falha **na asserção do defeito**, nunca em seletor ou navegação. Isso será conferido no relatório.
- [ ] Os testes orientados a dados geram uma execução por entrada: BUG-14 (3), BUG-21 (3), BUG-22 (5).
- [ ] As linhas dos bugs automatizados saem da tabela do estudo manual e vão para `docs/relatorio-de-defeitos.md`,
      conforme a regra do CLAUDE.md.
- [ ] `docs/casos-de-teste.md`, a contagem do README e o `qa-manual/README.md` estão atualizados, e `docs:verificar` passa.

## Fora de escopo
- O loop sem fim do Lazy Load (BUG-18) e a ordem dos tamanhos: dependem de decisão de produto.
- O formato "$0" do BUG-19 como asserção própria: ele é sintoma da mesma tela.
- A visibilidade do rótulo do BUG-21: é julgamento visual e fica no checklist manual.
- O botão do menu do BUG-23: pode cair na exceção de espaçamento do WCAG. Os pontos não caem.
- Os bugs não candidatos (16, 17, 20, 24, 25). O BUG-20 é visual e fica para o projeto de teste visual.

## Suposições
- O catálogo do Lazy Load usa os tamanhos XS, S, M, L, XL e XXL nas 3 roupas. Isso foi observado, não está documentado.
