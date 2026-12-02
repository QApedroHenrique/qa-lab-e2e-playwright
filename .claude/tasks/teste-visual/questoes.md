# Questões — teste-visual

| # | Ponto | Impacto | Severidade | Sugestão |
|---|---|---|---|---|
| 1 | **O rodapé tem o ano ("© 2026 Sauce Labs…").** Em 1º de janeiro, todas as 6 telas logadas falhariam de uma vez, sem nada ter quebrado | Falso positivo (data) | 🟡 | Mascarar o `footer-copy` nas capturas: o texto do rodapé não é layout. O resto do rodapé (ícones sociais) continua comparado |
| 2 | **`ubuntu-latest` muda de versão sozinho** (22.04 → 24.04 → …). Fontes e anti-aliasing mudam junto, e todas as referências falhariam num dia qualquer | Instabilidade | 🟡 | Fixar `ubuntu-24.04` no job do chromium e no workflow das referências. A troca de versão vira uma decisão, com referências novas no mesmo commit |
| 3 | **Tolerância.** Alta demais esconde o BUG-20 ponto 2 (ícone de 20 px girado 3°, poucas dezenas de pixels); baixa demais fica instável | Falso negativo × instabilidade | 🟡 | Começar estrito (padrão do Playwright: 0 pixel diferente, com `threshold` de cor 0,2) num ambiente fixo. Se aparecer instabilidade, investigar pelo trace antes de afrouxar |
| 4 | **A referência pode nascer errada:** gerada num dia em que o site já estivesse quebrado, ela "aprovaria" o defeito | Oráculo | 🟡 | O fluxo exige abrir as PNGs antes do merge. Conferir as 7 contra o que o estudo manual registrou da tela do `standard_user` |
| 5 | **CT-DEF-19 sem referência** (1ª execução, ou referência apagada) falha com "snapshot doesn't exist", e o `test.fail` contaria isso como o BUG-20 | Falso positivo | 🟡 | Pré-condição: o arquivo da referência existe antes de comparar (já previsto no plano) |
| 6 | **Rodar `--update-snapshots` com o CT-DEF-19 junto** grava a tela do `visual_user` por cima da referência do `standard_user` (mesmo nome de arquivo, de propósito) | Oráculo corrompido | 🟡 | O workflow só atualiza com `--grep-invert CT-DEF`; o CLAUDE.md registra a regra |

Nenhum 🔴: todos têm tratamento sem decisão de produto. Sugestões 1 e 2 incorporadas ao plano.
