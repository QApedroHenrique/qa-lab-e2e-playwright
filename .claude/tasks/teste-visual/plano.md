# Plano — Teste visual de regressão

## Arquivos
| Arquivo | Mudança |
|---|---|
| `playwright.config.ts` | `snapshotPathTemplate` com `{platform}` e nome fixo (o `visual_user` compara com a MESMA imagem do `standard_user`); `expect.toHaveScreenshot` com tolerância e animações desligadas; `visual.spec.ts` só no chromium |
| `tests/visual.spec.ts` | **Novo:** CT-VIS-01 a 07 + CT-DEF-19 (BUG-20) |
| `tests/referencias-visuais/chromium-linux/*.png` | **Novo:** referências geradas no CI |
| `.github/workflows/referencias-visuais.yml` | **Novo:** gera as referências no `ubuntu-latest` e faz commit no próprio branch `referencias-visuais/**` (ou sob demanda) |
| `.github/workflows/e2e.yml` | Job do chromium em `ubuntu-24.04` fixo (questão 2) |
| `.gitignore` | Ignora referências locais (`*-win32`, `*-darwin`) |
| `CLAUDE.md` | Prefixo VIS, regra das referências (nunca gerar localmente para o CI) e como atualizar |
| `docs/casos-de-teste.md`, `docs/relatorio-de-defeitos.md`, `docs/qa-manual/*`, `README.md` | Casos novos, BUG-20 para a tabela de defeitos, contagens |

## Fluxo das referências
1. Push para um branch `referencias-visuais/<motivo>` → o workflow roda só os CT-VIS com `--update-snapshots=all`
   (sem o CT-DEF-19, que sobrescreveria a referência com a tela errada) e faz commit das PNGs no mesmo branch.
2. Alguém **abre as imagens** e confere que a tela está certa (é a referência aprovada do FQA).
3. Merge na `main` → o CI de cada push e o agendado diário comparam com elas.

## Passos
1. Config + spec.
2. Estabilidade local com referências **locais** (`VISUAL_LOCAL=1`, pasta ignorada): gerar e rodar com
   `--repeat-each=5`. Isso confere o determinismo das telas, não os pixels do Linux.
3. Workflow → push do branch → conferir as PNGs geradas → merge → CI na `main`.
4. Docs.

## Casos de teste
| ID | Cenário | Técnica | Prioridade | Projetos |
|---|---|---|---|---|
| CT-VIS-01 | Login igual à referência | VIS | 🟡 | C |
| CT-VIS-02 | Produtos iguais à referência (página inteira) | VIS | 🔴 | C |
| CT-VIS-03 | Detalhe da mochila igual à referência | VIS | 🟡 | C |
| CT-VIS-04 | Carrinho com a mochila igual à referência | VIS | 🔴 | C |
| CT-VIS-05 | Dados de entrega iguais à referência | VIS | 🟡 | C |
| CT-VIS-06 | Resumo do pedido igual à referência | VIS | 🔴 | C |
| CT-VIS-07 | Pedido concluído igual à referência | VIS | 🟢 | C |
| CT-DEF-19 | `visual_user`: produtos e carrinho iguais à referência do `standard_user` (2 entradas) | VIS | 🟡 | C |

Técnica nova na legenda: **VIS** = comparação visual com referência aprovada (FQA automatizado).

## Riscos de automação
| Risco | Afeta? | Tratamento |
|---|---|---|
| Seletor frágil | Não afeta | O screenshot é da página; a espera usa os `data-test` dos Page Objects |
| Espera por tempo fixo | Afeta (imagens carregando) | O `toHaveScreenshot` espera duas capturas iguais seguidas; as fontes são esperadas pelo Playwright |
| Corrida de navegação | Afeta | Os métodos dos Page Objects já esperam um elemento exclusivo da página de destino |
| Dependência entre testes | Não afeta | Cada teste monta o próprio estado (carrinho por contexto) |
| Diferença entre navegadores/SO | **Afeta** | Só chromium; referência com `{platform}` no caminho; referência do CI gerada **no CI**; em outro SO, o teste é pulado |
| Mobile | Não afeta | Fora de escopo |
| Oráculo | Afeta | A referência é a tela do `standard_user`, aprovada por revisão humana; nunca regerada automaticamente na `main` |
| Defeito do site × erro do teste | **Afeta** | CT-DEF-19 confere antes que a referência existe; sem isso, "referência inexistente" contaria como o defeito |
| Site público mudando | Afeta | É o objetivo: o agendado diário avisa. Mudança legítima → novo branch `referencias-visuais/…` e revisão |

## Como validar
```bash
VISUAL_LOCAL=1 npx playwright test tests/visual.spec.ts --project=chromium --update-snapshots=all --grep-invert CT-DEF
VISUAL_LOCAL=1 npx playwright test tests/visual.spec.ts --project=chromium --repeat-each=5
npm run lint && npm run typecheck && npm run docs:verificar && npm test
```
