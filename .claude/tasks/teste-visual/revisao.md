# Revisão — teste-visual

**Veredito:** aprovado

## Checklist
1. **Critérios de aceite:**
   - 7 telas do `standard_user` comparadas (CT-VIS-01 a 07);
   - BUG-20 automatizado (CT-DEF-19, 2 entradas, `test.fail`);
   - referências geradas no CI, num branch, e revisadas antes do merge;
   - fora do Linux o teste é pulado, com motivo.
2. **Oráculo:** a referência é a tela do `standard_user`. As 7 PNGs geradas no CI foram abertas e conferidas antes do
   merge:
   - produtos com a foto certa de cada item e os preços do catálogo;
   - carrinho no canto superior direito;
   - resumo fechando a conta ($29.99 + $2.40 = $32.39);
   - Checkout abaixo da lista;
   - texto do rodapé mascarado.

   Nenhuma reproduz um dos 7 desvios do BUG-20.
3. **Estabilidade:** comparação estrita, sem tolerância. Localmente, com referências locais: 35 de 35 capturas
   idênticas em 5 repetições. Runner fixado em `ubuntu-24.04` (questão 2).
4. **Page Objects:** a navegação reusa os métodos existentes, que esperam a página de destino. O screenshot só é
   tirado depois disso.
5. **Isolamento:** cada teste monta o próprio carrinho.
6. **Defeitos:** o CT-DEF-19 falha na **comparação de imagem** (`toHaveScreenshot`), conferido no relatório JSON.
   A pré-condição garante que a referência existe. A imagem obtida no carrinho mostra os pontos 1 e 7 do BUG-20.
7. **Rastreabilidade:** `docs:verificar` dá 67 casos e 20 defeitos monitorados. O BUG-20 foi para a tabela do relatório.
8. **Escopo:** nenhum `test.only` nem `console.log`. Ajustes no ESLint registrados:
   - `compararComReferencia` como função de asserção;
   - `skip` permitido só com condição.

## Achados
| Severidade | Arquivo:linha | Problema | Cenário | Decisão |
|---|---|---|---|---|
| 🟢 | `README.md` (tabela "O que é testado") | Mobile e Defeitos estavam com a contagem antiga (5 e 11) desde o commit anterior | Leitor vê total que não bate com as linhas | **Corrigido** neste commit (6 e 19) |
| 🟢 | `tests/visual.spec.ts` | A 1ª execução depois de uma atualização do Chromium pelo Playwright muda a renderização | `npm update` do Playwright → todas as telas falham | Aceito: atualizar o Playwright = gerar referências novas pelo workflow, no mesmo PR |

## Execução
- `VISUAL_LOCAL=1 … --repeat-each=5`: 45 de 45 (35 telas idênticas e 10 CT-DEF-19 falhando na comparação).
- Workflow "Referências visuais" no branch `referencias-visuais/inicial`: 7 PNGs geradas e commitadas pelo CI.
- `npm run lint`, `typecheck` e `docs:verificar`: ok.
- Chromium local: 84 passaram e 9 visuais foram pulados (Windows), como esperado.
