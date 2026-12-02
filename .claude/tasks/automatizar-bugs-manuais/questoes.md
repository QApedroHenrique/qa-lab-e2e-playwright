# Questões — automatizar-bugs-manuais

| # | Ponto | Impacto | Severidade | Sugestão |
|---|---|---|---|---|
| 1 | **BUG-15 não tem oráculo fechado.** O próprio relatório diz "candidato depois que o produto definir a regra do CEP". Um teste com regra inventada (ex.: 5 dígitos dos EUA) mediria uma regra que ninguém definiu | Falso positivo / oráculo | 🔴 | Automatizar só a parte que vale para **qualquer** país: um CEP com símbolos (`abc!@#`) é recusado. O formato exato e o limite do nome continuam esperando a regra, no estudo manual |
| 2 | **BUG-19: a asserção "sem Finish" é uma ausência.** Logo depois do Voltar, antes de a página renderizar, `toHaveCount(0)` já passaria, e o `test.fail` acusaria "corrigido" sem correção | Falso positivo | 🟡 | Esperar o título da página de destino (`title`) antes de verificar. O título existe tanto no resumo quanto em "concluído" e em "produtos", então qualquer correção é reconhecida |
| 3 | **BUG-18: o loop infinito pode mascarar a correção do L.** Se o teste contar "nomes únicos em tudo que carregou", o loop gera repetição mesmo com o L corrigido | Falso positivo (ao contrário: nunca passaria) | 🟡 | Comparar só as **21 primeiras** entradas com o catálogo de `src/dados`. Corrigido o L, elas batem com ou sem o loop |
| 4 | **BUG-13: o Tab depende de onde está o foco.** Se a página ainda estiver carregando, o 1º Tab pode cair no `body` (visto na sondagem: 6 Tabs, todos no `body`) | Instabilidade | 🟡 | Esperar a lista de produtos visível antes do 1º Tab. Na sondagem, com essa espera, a ordem foi estável: menu → ordenação → produto |
| 5 | **BUG-23: o slider troca de card a cada 2 s** (BUG-17) | Instabilidade | 🟢 | Os pontos não mudam de tamanho nem de posição quando o card troca (medido: 10×10 nos 6). Medir só os pontos, nunca o card |

**Decisão do usuário sobre o nº 1:** só símbolos no CEP (CT-DEF-14). O formato exato e o limite do nome ficam no estudo manual, esperando a regra de produto.
