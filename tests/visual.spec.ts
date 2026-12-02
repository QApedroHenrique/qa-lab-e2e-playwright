import { existsSync } from 'node:fs';
import { type Page } from '@playwright/test';
import { test, expect, USUARIOS } from '@suporte/fixtures';
import { PRODUTOS } from '@dados/produtos';
import { CLIENTE_VALIDO } from '@dados/clientes';
import { bug } from '@suporte/defeito';
import { type InventarioPage } from '@paginas/InventarioPage';
import { type CarrinhoPage } from '@paginas/CarrinhoPage';

/**
 * TESTE VISUAL DE REGRESSÃO: cada tela é comparada, pixel a pixel, com uma REFERÊNCIA APROVADA.
 *
 * Pega o que nenhuma asserção de DOM vê: ícone deslocado ou girado, texto desalinhado, botão fora do lugar
 * (4 dos 7 desvios do BUG-20 não mudam texto nem atributo nenhum).
 *
 * - Referência = tela do standard_user no chromium do CI (Linux), em tests/referencias-visuais/chromium-linux/.
 *   Ela é gerada pelo workflow "Referências visuais" e só entra na main depois de alguém abrir as imagens.
 * - Fora do Linux, a renderização (fonte, anti-aliasing) é outra: o teste é pulado. Para conferir telas na
 *   própria máquina, VISUAL_LOCAL=1 usa referências locais, fora do git.
 * - Diferença acima da tolerância → o relatório mostra esperado × obtido × diferença.
 */
test.skip(
  process.platform !== 'linux' && !process.env.VISUAL_LOCAL,
  'As referências visuais são do Linux do CI. Para comparar com referências locais: VISUAL_LOCAL=1',
);

/** Compara a página inteira com a referência. O texto do rodapé tem o ano ("© 2026"): mascarado, senão quebraria todo 1º de janeiro. */
async function compararComReferencia(page: Page, referencia: string): Promise<void> {
  await expect(page).toHaveScreenshot(referencia, { fullPage: true, mask: [page.getByTestId('footer-copy')] });
}

test.describe('Visual: standard_user × referência aprovada', () => {
  test.describe('sem login', () => {
    test.use({ usuarioLogado: null });

    test('[CT-VIS-01] tela de login', async ({ page, login }) => {
      await login.abrir();

      await compararComReferencia(page, 'login.png');
    });
  });

  test('[CT-VIS-02] lista de produtos', async ({ page, inventario }) => {
    await inventario.abrir();

    await compararComReferencia(page, 'produtos.png');
  });

  test('[CT-VIS-03] detalhe do produto', async ({ page, produto }) => {
    await produto.abrir(PRODUTOS.mochila);

    await compararComReferencia(page, 'detalhe-mochila.png');
  });

  test('[CT-VIS-04] carrinho com um produto', async ({ page, inventario, carrinho }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);
    await carrinho.abrir();

    await compararComReferencia(page, 'carrinho.png');
  });

  test('[CT-VIS-05] dados de entrega', async ({ page, inventario, carrinho, checkoutDados }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);
    await carrinho.abrir();
    await carrinho.finalizarCompra();
    await expect(checkoutDados.campoNome).toBeVisible();

    await compararComReferencia(page, 'dados-de-entrega.png');
  });

  test('[CT-VIS-06] resumo do pedido', async ({ page, inventario, carrinho, checkoutDados, checkoutResumo }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);
    await carrinho.abrir();
    await carrinho.finalizarCompra();
    await checkoutDados.continuarCom(CLIENTE_VALIDO);
    await expect(checkoutResumo.total).toBeVisible();

    await compararComReferencia(page, 'resumo.png');
  });

  test('[CT-VIS-07] pedido concluído', async ({ page, inventario, carrinho, checkoutDados, checkoutResumo, checkoutConcluido }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);
    await carrinho.abrir();
    await carrinho.finalizarCompra();
    await checkoutDados.continuarCom(CLIENTE_VALIDO);
    await checkoutResumo.finalizar();
    await expect(checkoutConcluido.titulo).toBeVisible();

    await compararComReferencia(page, 'pedido-concluido.png');
  });
});

/**
 * BUG-20 (FQA visual): o visual_user é a "implementação" e a tela do standard_user, a referência aprovada.
 * Mesmo nome de arquivo dos CT-VIS de propósito. Por isso a atualização das referências NUNCA inclui estes testes
 * (o workflow usa --grep-invert CT-DEF), senão a tela com defeito viraria a referência.
 */
test.describe('Visual: visual_user × referência do standard_user', () => {
  test.use({ usuarioLogado: USUARIOS.visual });

  // Mesmos passos dos CT-VIS-02 e CT-VIS-04, para a captura ser da mesma tela no mesmo estado
  const telas: { nome: string; referencia: string; preparar: (p: { inventario: InventarioPage; carrinho: CarrinhoPage }) => Promise<void> }[] = [
    { nome: 'lista de produtos', referencia: 'produtos.png', preparar: ({ inventario }) => inventario.abrir() },
    {
      nome: 'carrinho com um produto',
      referencia: 'carrinho.png',
      preparar: async ({ inventario, carrinho }) => {
        await inventario.abrir();
        await inventario.adicionar(PRODUTOS.mochila);
        await carrinho.abrir();
      },
    },
  ];
  for (const { nome, referencia, preparar } of telas) {
    test.fail(`[CT-DEF-19] ${nome} igual à referência`, bug('BUG-20', 'ícones deslocados e girados, foto errada, textos e botões fora do lugar'), async ({ page, inventario, carrinho }) => {
      // Sem a referência, o erro seria "snapshot doesn't exist", e o test.fail o contaria como o defeito
      expect(existsSync(test.info().snapshotPath(referencia, { kind: 'screenshot' })), `referência ${referencia} não existe`).toBe(true);
      await preparar({ inventario, carrinho });

      await compararComReferencia(page, referencia);
    });
  }
});
