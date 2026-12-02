import { expect, type Locator, type Page } from '@playwright/test';
import { PaginaBase } from './PaginaBase';

/** "Dynamic Catalog" do menu: Lazy Load (/dynamic-catalog-lazy-load.html) e Slider (/dynamic-catalog-slider.html). */
export class CatalogoDinamicoPage extends PaginaBase {
  /** Nomes dos cards já carregados no Lazy Load (os ainda carregando são `lazy-load-item-N-placeholder`). */
  readonly nomesLazyLoad: Locator;
  /** Pontos de navegação do Slider. Não têm `data-test`: o nome acessível é "Show <produto>". */
  readonly pontosDoSlider: Locator;
  /** Rodapé: fica sempre abaixo do último card, então rolar até ele dispara a próxima leva do Lazy Load. */
  private readonly rodape: Locator;

  constructor(page: Page) {
    super(page);
    this.nomesLazyLoad = page.getByTestId(/^lazy-load-item-\d+-name$/);
    this.pontosDoSlider = page.getByRole('button', { name: /^Show / });
    this.rodape = page.getByTestId('footer');
  }

  async abrirLazyLoad(): Promise<void> {
    await this.page.goto('/dynamic-catalog-lazy-load.html');
    await expect(this.nomesLazyLoad.first()).toBeVisible();
  }

  /** Rola até o rodapé, repetidamente, até existirem pelo menos `quantidade` nomes carregados. */
  async rolarAteCarregar(quantidade: number): Promise<void> {
    await expect
      .poll(async () => {
        await this.rodape.scrollIntoViewIfNeeded();
        return this.nomesLazyLoad.count();
      }, { timeout: 20_000 })
      .toBeGreaterThanOrEqual(quantidade);
  }

  async abrirSlider(): Promise<void> {
    await this.page.goto('/dynamic-catalog-slider.html');
    await expect(this.pontosDoSlider.first()).toBeVisible();
  }
}
