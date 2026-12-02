# Plano — Automatizar os bugs candidatos do estudo de QA manual

## Arquivos
| Arquivo | Mudança |
|---|---|
| `src/dados/produtos.ts` | `TAMANHOS` (XS–XXL) e quais produtos têm tamanho: oráculo do catálogo do Lazy Load |
| `src/paginas/CatalogoDinamicoPage.ts` | **Novo:** Lazy Load (`nomesLazyLoad`, `rolarAteCarregar(n)`) e Slider (`pontosDoSlider`) |
| `src/suporte/fixtures.ts` | Injeta `catalogoDinamico` |
| `tests/defeitos-conhecidos.spec.ts` | CT-DEF-12 a CT-DEF-18 no `describe('standard_user')` |
| `tests/mobile.spec.ts` | CT-MOB-06 (pontos do slider) |
| `docs/casos-de-teste.md` | Linhas novas + resumo (casos e execuções) |
| `docs/relatorio-de-defeitos.md` | Linhas dos bugs automatizados na tabela + nota sobre o estudo manual |
| `docs/qa-manual/README.md`, `casos-de-teste.md`, `bugs/BUG-NN.md` | Coluna "Vira automação?" → "✅ Automatizado (CT-…)" |
| `README.md` | Contagem de casos e execuções |

## Passos
1. Dados (`TAMANHOS`) → Page Object do catálogo dinâmico → fixture.
2. Specs: um teste por bug, todos com `bug('BUG-NN', …)` e `test.fail`.
3. Rodar com `--repeat-each=5` e conferir no relatório JSON que cada falha está **na asserção do defeito**.
4. Docs e rastreabilidade.

## Casos de teste
| ID | Cenário (comportamento correto) | Bug | Técnica | Prioridade | Projetos | Arquivo |
|---|---|---|---|---|---|---|
| CT-DEF-12 | Carrinho entre as 3 primeiras paradas do Tab | BUG-13 | ACS | 🔴 | C | defeitos-conhecidos |
| CT-DEF-13 | Campo só com espaços é recusado (3 campos) | BUG-14 | PE | 🔴 | C | defeitos-conhecidos |
| CT-DEF-14 | CEP com símbolos é recusado (decisão da questão 1) | BUG-15 | PE | 🟡 | C | defeitos-conhecidos |
| CT-DEF-15 | Lazy Load: 21 primeiras entradas = catálogo, sem repetição | BUG-18 | SE | 🟡 | C | defeitos-conhecidos |
| CT-DEF-16 | Voltar após concluir não deixa Finish ativo para pedido vazio | BUG-19 | TE | 🟢 | C | defeitos-conhecidos |
| CT-DEF-17 | `autocomplete` correto nos 3 campos do checkout | BUG-21 | ACS | 🟡 | C | defeitos-conhecidos |
| CT-DEF-18 | Título próprio e 1 `h1` em 5 páginas internas | BUG-22 | ACS | 🟢 | C | defeitos-conhecidos |
| CT-MOB-06 | Pontos do slider com alvo de toque ≥ 24 px (ou espaçamento) | BUG-23 | ACS | 🟢 | 📱 | mobile |

## Riscos de automação
| Risco | Afeta? | Tratamento |
|---|---|---|
| Seletor frágil | Afeta (slider sem `data-test`) | `getByRole('button', { name: /^Show / })`, nome acessível visto no site |
| Espera por tempo fixo | Afeta (Lazy Load carrega ao rolar) | `expect.poll` que rola até o último nome e conta, até ter ≥ 21 nomes |
| Corrida de navegação | Afeta (BUG-19: Voltar) | Espera o `title` da página de destino antes de verificar a ausência do Finish; sem isso, `toHaveCount(0)` passaria antes da renderização |
| Dependência entre testes | Não afeta | Cada teste abre a própria sessão (fixture) |
| Dado compartilhado | Não afeta | Carrinho por contexto |
| Diferença entre navegadores | Afeta (Tab no WebKit pula links por padrão) | BUG-13 só no chromium, como os outros CT-DEF |
| Mobile | Afeta (BUG-23) | Medida com `boundingBox()` nos 2 projetos mobile; o slider troca de card, mas os pontos não se movem |
| Oráculo | Afeta | WCAG e catálogo de `src/dados`; nunca o valor lido da própria tela |
| Defeito × erro do teste | Afeta | Pré-condição verificada antes da asserção do defeito (ex.: lista carregada, título visível, 6 pontos encontrados); conferido no JSON |

## Como validar
```bash
npx playwright test -g "CT-DEF-1[2-8]|CT-MOB-06" --repeat-each=5 --project=chromium --project=mobile-chrome --project=mobile-safari
npm run lint && npm run typecheck && npm run docs:verificar
npm test
```
