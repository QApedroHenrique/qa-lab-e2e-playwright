import { type Page } from '@playwright/test';
import { test, expect, USUARIOS } from '@suporte/fixtures';
import { PRODUTOS, TODOS_OS_PRODUTOS } from '@dados/produtos';
import { CLIENTE_VALIDO } from '@dados/clientes';
import { MENSAGENS } from '@dados/mensagens';
import { bug } from '@suporte/defeito';

/**
 * Específicos de celular. Rodam só nos projetos mobile-chrome (Pixel 7) e mobile-safari (iPhone 15),
 * que emulam tela, densidade de pixels, toque e user agent. Os demais specs também rodam nesses projetos.
 */

/** Largura total do conteúdo vs. largura da tela: se for maior, existe rolagem horizontal. */
async function larguras(page: Page): Promise<{ conteudo: number; tela: number }> {
  return page.evaluate(() => ({ conteudo: document.documentElement.scrollWidth, tela: window.innerWidth }));
}

/**
 * WCAG 2.2, 2.5.8 (AA): o alvo tem pelo menos 24×24 px OU, pela exceção de espaçamento, um círculo de 24 px de
 * diâmetro centrado nele não encosta no do vizinho (centros a 24 px ou mais). Devolve o índice dos que não atendem.
 */
const ALVO_MINIMO_PX = 24;
function alvosAbaixoDoMinimo(caixas: ({ x: number; y: number; width: number; height: number } | null)[]): number[] {
  const centros = caixas.map((c) => ({ x: c!.x + c!.width / 2, y: c!.y + c!.height / 2 }));
  return caixas
    .map((caixa, i) => {
      const grandeOBastante = caixa!.width >= ALVO_MINIMO_PX && caixa!.height >= ALVO_MINIMO_PX;
      const menorDistancia = Math.min(...centros.filter((_, j) => j !== i).map((c) => Math.hypot(c.x - centros[i]!.x, c.y - centros[i]!.y)));
      return grandeOBastante || menorDistancia >= ALVO_MINIMO_PX ? -1 : i;
    })
    .filter((i) => i >= 0);
}

test.describe('Mobile', () => {
  test.beforeEach(({ isMobile }) => {
    expect(isMobile, 'este arquivo deve rodar apenas nos projetos mobile').toBe(true);
  });

  for (const caminho of ['/inventory.html', '/cart.html', '/checkout-step-one.html', '/inventory-item.html?id=4']) {
    test(`[CT-MOB-01] ${caminho} cabe na tela, sem rolagem horizontal`, async ({ page }) => {
      await page.goto(caminho);
      await expect(page.getByTestId('primary-header')).toBeVisible();

      const { conteudo, tela } = await larguras(page);
      expect(conteudo).toBeLessThanOrEqual(tela);
    });
  }

  test('[CT-MOB-02] produtos aparecem em uma coluna, um abaixo do outro', async ({ inventario }) => {
    await inventario.abrir();

    const [primeiro, segundo] = await Promise.all([inventario.itens.nth(0).boundingBox(), inventario.itens.nth(1).boundingBox()]);
    expect(primeiro).not.toBeNull();
    expect(segundo).not.toBeNull();
    expect(segundo!.y).toBeGreaterThan(primeiro!.y + primeiro!.height - 1); // abaixo, não ao lado
    expect(Math.abs(segundo!.x - primeiro!.x)).toBeLessThan(2); // mesma coluna
  });

  test('[CT-MOB-03] menu lateral abre e funciona com toque', async ({ page, inventario }) => {
    await inventario.abrir();

    await inventario.cabecalho.abrirMenu({ toque: true }); // confirma que o menu entrou na tela

    await inventario.cabecalho.linkSair.tap();
    await expect(page).toHaveURL(/\/$/);
  });

  test('[CT-MOB-04] compra completa usando só toques @smoke', async ({
    page,
    inventario,
    carrinho,
    checkoutDados,
    checkoutResumo,
    checkoutConcluido,
  }) => {
    await inventario.abrir();
    await inventario.botaoAdicionar(PRODUTOS.mochila).tap();
    await inventario.cabecalho.linkCarrinho.tap();
    await carrinho.botaoFinalizarCompra.tap();
    await checkoutDados.preencher(CLIENTE_VALIDO);
    await checkoutDados.botaoContinuar.tap();
    await checkoutResumo.botaoFinalizar.scrollIntoViewIfNeeded();
    await checkoutResumo.botaoFinalizar.tap();

    await expect(page).toHaveURL(/checkout-complete\.html$/);
    await expect(checkoutConcluido.titulo).toHaveText(MENSAGENS.pedidoConcluido);
  });

  test.fail('[CT-MOB-06] pontos do slider têm alvo de toque de pelo menos 24 px', bug('BUG-23', 'pontos de 10×10 px com centros a 20 px'), async ({ catalogoDinamico }) => {
    await catalogoDinamico.abrirSlider();
    await expect(catalogoDinamico.pontosDoSlider).toHaveCount(TODOS_OS_PRODUTOS.length); // um ponto por produto

    const caixas = await Promise.all((await catalogoDinamico.pontosDoSlider.all()).map((ponto) => ponto.boundingBox()));
    expect(caixas, "todo ponto precisa estar na tela para ser medido").not.toContain(null); // senão o erro não seria o defeito

    expect(alvosAbaixoDoMinimo(caixas)).toEqual([]);
  });

  test.describe('login no celular', () => {
    test.use({ usuarioLogado: null });

    test('[CT-MOB-05] tela de login cabe na tela e o botão de entrar fica visível sem rolar', async ({ page, login }) => {
      await login.abrir();

      await expect(login.botaoEntrar).toBeInViewport();
      const { conteudo, tela } = await larguras(page);
      expect(conteudo).toBeLessThanOrEqual(tela);

      await login.entrar(USUARIOS.padrao);
      await expect(page).toHaveURL(/\/inventory\.html$/);
    });
  });
});
