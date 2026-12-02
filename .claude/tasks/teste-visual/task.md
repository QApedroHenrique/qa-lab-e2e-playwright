# Teste visual de regressão (screenshot × referência)

## Objetivo
Pegar o que nenhuma asserção de DOM vê: ícone deslocado ou girado, texto desalinhado, botão fora do lugar. O
BUG-20 mostrou que o `visual_user` tem 7 desvios de layout e que **4 deles (1, 2, 5, 6) não mudam nenhum texto nem
atributo**. Hoje só um olho humano os encontra. A comparação de screenshot com uma referência aprovada torna esse
FQA automático e repetível a cada execução.

## Comportamento esperado
- **Referência aprovada:** as telas do `standard_user`, capturadas no ambiente do CI (`ubuntu-latest` + Chromium do
  Playwright, 1280×720), versionadas no repositório.
- **Regressão:** a tela atual difere da referência acima da tolerância → o teste falha e o relatório mostra
  esperado × obtido × diferença.
- **BUG-20:** as telas de produtos e carrinho do `visual_user` comparadas com a referência do `standard_user` devem
  ser iguais (comportamento correto) → `test.fail` enquanto o defeito existir.

Telas da referência (observadas como estáticas com o `standard_user`: sem carrossel, data ou valor aleatório):
login, produtos, detalhe da mochila, carrinho com a mochila, dados de entrega, resumo e pedido concluído.

## Escopo de execução
Só **chromium**. A renderização (fonte, anti-aliasing) muda por navegador e por sistema operacional. Uma referência
por navegador multiplicaria a manutenção sem pegar defeito novo, porque o layout do site é o mesmo nos navegadores
(isso já é coberto pelos testes funcionais em 5 projetos).

## Critérios de aceite
- [ ] 7 telas do `standard_user` comparadas com a referência (CT-VIS-01 a CT-VIS-07).
- [ ] BUG-20 automatizado: produtos e carrinho do `visual_user` × referência (CT-DEF-19, 2 entradas, `test.fail`).
- [ ] A falha do CT-DEF-19 é **diferença de imagem**, nunca "referência inexistente".
- [ ] As referências são geradas no CI, em um fluxo próprio, e só entram na `main` depois de revisadas (imagem aberta
      e conferida). Nunca são geradas na máquina local, que é Windows.
- [ ] Em Windows ou macOS, os testes visuais são pulados com um motivo claro, a não ser que se peça referência local.
- [ ] A estabilidade das 7 telas é conferida com `--repeat-each` antes de virar referência.

## Defeitos suspeitos
BUG-20 (já registrado no estudo manual). Ponto 4 (preço que muda a cada carga): o teste falha de qualquer jeito, e o
preço já é monitorado pelo CT-DEF-07.

## Fora de escopo
- Mobile e outros navegadores (ver escopo).
- Slider e Lazy Load: mudam sozinhos (BUG-17), e uma referência deles seria instável por natureza.
- Ferramenta paga de comparação visual (Percy, Applitools): o `toHaveScreenshot` do Playwright basta.

## Suposições
- O runner `ubuntu-latest` renderiza igual entre execuções. Isso será conferido na primeira execução do CI depois
  de as referências entrarem.
