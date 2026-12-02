# Revisão — automatizar-bugs-manuais

**Veredito:** aprovado

## Checklist
1. **Critérios de aceite:** os 8 bugs candidatos têm teste do comportamento correto, com `test.fail` e `bug('BUG-NN')`.
   Os orientados a dados geram 3 (BUG-14), 3 (BUG-21) e 5 (BUG-22) execuções. O BUG-15 entrou só em parte (CEP com
   símbolos), como decidido na questão 1.
2. **Oráculo:**
   - mensagens de `src/dados/mensagens.ts`;
   - catálogo do Lazy Load montado a partir de `src/dados/produtos.ts` (21 entradas);
   - WCAG 2.1.1, 1.3.5, 2.4.2, 1.3.1 e 2.5.8, com a exceção de espaçamento.

   Nenhum valor esperado vem da própria tela.
3. **Estabilidade:**
   - sem espera fixa (o Lazy Load usa `expect.poll`);
   - o BUG-19 espera o título correspondente à URL antes de verificar a ausência do Finish;
   - o BUG-13 espera a lista antes do 1º Tab;
   - `--repeat-each=5`: 85 de 85.
4. **Page Objects:** `CatalogoDinamicoPage` só tem locators e ações. Os pontos do slider não têm `data-test` e foram
   localizados pelo papel (`button` "Show …"), o que a regra de seletores permite.
5. **Isolamento:** cada teste abre a própria sessão; nenhum depende de outro.
6. **Defeitos:** conferido no relatório JSON que cada `test.fail` falha **na asserção do defeito**. Essa conferência
   pegou um falso "defeito confirmado": o CT-DEF-15 falhava na pré-condição, porque o Lazy Load não carregava a 2ª leva.
   O último nome já estava visível e `scrollIntoViewIfNeeded` não rolava. Corrigido rolando até o rodapé. Agora falha na
   comparação com o catálogo (falta "Bolt T-Shirt (S)", empurrado pelo L duplicado).
7. **Rastreabilidade:** `docs:verificar` encontra 59 casos e 19 defeitos monitorados. As linhas dos 8 bugs foram
   para `relatorio-de-defeitos.md`, conforme a regra do CLAUDE.md.
8. **Escopo:** nada de `test.only` nem `console.log`. O helper `bug()` foi para `src/suporte/defeito.ts` para ser
   usado também no `mobile.spec.ts`.

## Achados
| Severidade | Arquivo:linha | Problema | Cenário | Decisão |
|---|---|---|---|---|
| 🟡 | `tests/mobile.spec.ts` (CT-MOB-06) | `boundingBox()` nulo virava `TypeError`, contado como "falhou como esperado" | Ponto fora da tela num aparelho novo → teste "confirma" o defeito sem medir nada | **Corrigido:** pré-condição `expect(caixas).not.toContain(null)` |
| 🟢 | `tests/defeitos-conhecidos.spec.ts` (CT-DEF-12) | Só roda no chromium | No WebKit, o Tab pula links por padrão no macOS, e o comportamento difere de outro jeito | Aceito: mesmo padrão dos outros CT-DEF (o defeito é do site); o estudo manual reproduziu nos 3 navegadores |
| 🟢 | `src/dados/produtos.ts` (`CATALOGO_LAZY_LOAD`) | Os 6 tamanhos foram observados, não documentados pelo site | Se o site tirar o XXL de propósito, o teste acusa | Registrado como suposição no `task.md` |

## Execução
- `npx playwright test -g "CT-DEF-1[2-8]|CT-MOB-06" --repeat-each=5`: 85 de 85, com cada falha na linha do defeito.
- CT-MOB-06 depois da correção: 6 de 6.
- `npm test`: 310 de 310 nos 5 projetos.
- `npm run lint`, `npm run typecheck` e `npm run docs:verificar`: ok.
