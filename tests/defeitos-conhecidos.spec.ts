import { type Page } from '@playwright/test';
import { test, expect, USUARIOS } from '@suporte/fixtures';
import { PRODUTOS, TODOS_OS_PRODUTOS, CATALOGO_LAZY_LOAD } from '@dados/produtos';
import { CLIENTE_VALIDO, type Cliente } from '@dados/clientes';
import { type InventarioPage } from '@paginas/InventarioPage';
import { type CarrinhoPage } from '@paginas/CarrinhoPage';
import { MENSAGENS } from '@dados/mensagens';
import { bug } from '@suporte/defeito';

/**
 * DEFEITOS CONHECIDOS do site (relatados em docs/relatorio-de-defeitos.md).
 *
 * Cada teste descreve o comportamento CORRETO e está marcado com `test.fail`:
 * - enquanto o defeito existir, o teste falha como esperado e a suíte continua verde;
 * - se o defeito for corrigido, o teste passa "inesperadamente" e o Playwright acusa erro,
 *   avisando que o bug foi resolvido e que o relatório precisa ser atualizado.
 * Assim o defeito fica registrado, reproduzível e monitorado a cada execução.
 */

test.describe('problem_user', () => {
  test.use({ usuarioLogado: USUARIOS.comProblema });

  test.beforeEach(async ({ inventario }) => {
    await inventario.abrir();
  });

  test.fail('[CT-DEF-01] cada produto tem a sua própria imagem', bug('BUG-01', 'todos os produtos exibem a mesma imagem'), async ({ inventario }) => {
    const imagens = await Promise.all(TODOS_OS_PRODUTOS.map((p) => inventario.imagem(p).getAttribute('src')));

    expect(new Set(imagens).size).toBe(TODOS_OS_PRODUTOS.length);
  });

  test.fail('[CT-DEF-02] ordenar de Z a A reordena a lista', bug('BUG-02', 'a ordenação é ignorada'), async ({ inventario }) => {
    await inventario.ordenarPor('za');

    await expect(inventario.nomes.first()).toHaveText(PRODUTOS.camisetaVermelha.nome);
  });

  test.fail('[CT-DEF-03] adicionar 3 produtos leva o contador a 3', bug('BUG-03', 'alguns botões "Add to cart" não funcionam'), async ({ inventario }) => {
    await inventario.adicionar(PRODUTOS.mochila, PRODUTOS.camiseta, PRODUTOS.jaqueta);

    await expect(inventario.cabecalho.contadorCarrinho).toHaveText('3');
  });

  test.fail('[CT-DEF-04] o sobrenome digitado fica no campo de sobrenome', bug('BUG-04', 'o texto do sobrenome vai para o campo de nome'), async ({ carrinho, checkoutDados }) => {
    await carrinho.abrir();
    await carrinho.finalizarCompra();

    await checkoutDados.preencher(CLIENTE_VALIDO);

    await expect(checkoutDados.campoNome).toHaveValue(CLIENTE_VALIDO.nome);
    await expect(checkoutDados.campoSobrenome).toHaveValue(CLIENTE_VALIDO.sobrenome);
  });
});

test.describe('error_user', () => {
  test.use({ usuarioLogado: USUARIOS.comErro });

  test.beforeEach(async ({ inventario, carrinho }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);
    await carrinho.abrir();
    await carrinho.finalizarCompra();
  });

  test.fail('[CT-DEF-05] checkout sem sobrenome é bloqueado', bug('BUG-05', 'o checkout avança sem o sobrenome obrigatório'), async ({ page, checkoutDados }) => {
    await checkoutDados.continuarCom({ nome: CLIENTE_VALIDO.nome, cep: CLIENTE_VALIDO.cep });

    await expect(checkoutDados.mensagemErro).toHaveText(MENSAGENS.sobrenomeObrigatorio);
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test.fail('[CT-DEF-06] "Finish" conclui o pedido', bug('BUG-06', 'o botão "Finish" não conclui a compra'), async ({ page, checkoutDados, checkoutResumo }) => {
    await checkoutDados.continuarCom(CLIENTE_VALIDO);

    await checkoutResumo.finalizar();

    await expect(page).toHaveURL(/checkout-complete\.html$/);
  });
});

test.describe('visual_user', () => {
  test.use({ usuarioLogado: USUARIOS.visual });

  test.fail('[CT-DEF-07] os preços exibidos batem com o catálogo', bug('BUG-07', 'preços diferentes do catálogo'), async ({ inventario }) => {
    await inventario.abrir();

    const esperados = TODOS_OS_PRODUTOS.map((p) => p.precoCentavos).sort((a, b) => a - b);
    const exibidos = (await inventario.precosExibidosEmCentavos()).sort((a, b) => a - b);
    expect(exibidos).toEqual(esperados);
  });
});

test.describe('performance_glitch_user', () => {
  test.use({ usuarioLogado: null });

  test.fail('[CT-DEF-08] a lista de produtos aparece em até 2 segundos após o login', bug('BUG-08', 'a lista demora ~5 s para carregar'), async ({ login, inventario }) => {
    await login.abrir();
    await login.preencherCredenciais(USUARIOS.lento);

    // Cronômetro explícito: o site trava a página durante o atraso e o próprio clique só "termina"
    // depois dele, então um timeout de asserção começaria a contar tarde demais
    const inicio = Date.now();
    await login.botaoEntrar.click();
    await expect(inventario.lista).toBeVisible({ timeout: 15_000 });
    const duracaoMs = Date.now() - inicio;

    test.info().annotations.push({ type: 'tempo medido', description: `${duracaoMs} ms` });
    expect(duracaoMs).toBeLessThanOrEqual(2_000);
  });
});

test.describe('standard_user', () => {
  test.fail('[CT-DEF-09] não é possível finalizar compra com o carrinho vazio', bug('BUG-09', 'o checkout aceita carrinho vazio e "conclui" o pedido'), async ({ page, carrinho }) => {
    await carrinho.abrir();
    await expect(carrinho.itens).toHaveCount(0);

    await carrinho.finalizarCompra();

    await expect(page).toHaveURL(/\/cart\.html$/);
  });

  test.fail('[CT-DEF-10] "Reset App State" também volta os botões para "Add to cart"', bug('BUG-10', 'o carrinho é esvaziado, mas os botões continuam como "Remove"'), async ({ inventario }) => {
    await inventario.abrir();
    await inventario.adicionar(PRODUTOS.mochila);

    await inventario.cabecalho.resetarEstadoDoApp();

    await expect(inventario.cabecalho.contadorCarrinho).toBeHidden(); // esta parte funciona
    await expect(inventario.botaoAdicionar(PRODUTOS.mochila)).toBeVisible(); // esta não
  });

  test.fail('[CT-DEF-11] produto inexistente não exibe preço nem botão de compra', bug('BUG-11', 'mostra preço "$√-1" e permite adicionar ao carrinho'), async ({ produto }) => {
    await produto.abrir({ id: 999 });

    await expect(produto.nome).toHaveText('ITEM NOT FOUND');
    await expect(produto.preco).toBeHidden();
    await expect(produto.botaoAdicionar).toBeHidden();
  });
});

/**
 * Achados do estudo de QA manual (docs/qa-manual/) marcados como candidatos à automação.
 * Todos com o standard_user, o usuário que deveria funcionar.
 */
test.describe('standard_user: achados do QA manual', () => {
  test.fail('[CT-DEF-12] o carrinho é alcançável pelo teclado (entre as 3 primeiras paradas do Tab)', bug('BUG-13', 'o link do carrinho não tem href e nunca recebe foco'), async ({ page, inventario }) => {
    await inventario.abrir(); // com a lista visível, o 1º Tab parte do início da página

    const paradas = await paradasDoTab(page, 3);

    // O cabeçalho tem 3 controles (menu, carrinho e ordenação): o carrinho precisa ser um deles
    expect(paradas).toContain('shopping-cart-link');
  });

  const SO_ESPACOS = '   ';
  const camposSoComEspacos: { campo: string; cliente: Cliente; mensagem: string }[] = [
    { campo: 'nome', cliente: { ...CLIENTE_VALIDO, nome: SO_ESPACOS }, mensagem: MENSAGENS.nomeObrigatorio },
    { campo: 'sobrenome', cliente: { ...CLIENTE_VALIDO, sobrenome: SO_ESPACOS }, mensagem: MENSAGENS.sobrenomeObrigatorio },
    { campo: 'CEP', cliente: { ...CLIENTE_VALIDO, cep: SO_ESPACOS }, mensagem: MENSAGENS.cepObrigatorio },
  ];
  for (const { campo, cliente, mensagem } of camposSoComEspacos) {
    test.fail(`[CT-DEF-13] ${campo} só com espaços é recusado como campo vazio`, bug('BUG-14', 'valor só com espaços passa pela validação de obrigatório'), async ({ page, inventario, carrinho, checkoutDados }) => {
      await irParaDadosDeEntrega(inventario, carrinho);

      await checkoutDados.continuarCom(cliente);

      await expect(checkoutDados.mensagemErro).toHaveText(mensagem);
      await expect(page).toHaveURL(/checkout-step-one\.html$/);
    });
  }

  test.fail('[CT-DEF-14] CEP com símbolos é recusado', bug('BUG-15', 'o CEP aceita letras e símbolos'), async ({ page, inventario, carrinho, checkoutDados }) => {
    await irParaDadosDeEntrega(inventario, carrinho);

    // Sem regra de formato definida, o oráculo é o que vale para qualquer país: CEP não tem "!@#"
    await checkoutDados.continuarCom({ ...CLIENTE_VALIDO, cep: 'abc!@#' });

    await expect(checkoutDados.mensagemErro).toBeVisible();
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test.fail('[CT-DEF-15] Lazy Load mostra cada produto e tamanho uma vez', bug('BUG-18', 'o tamanho L da camiseta vermelha aparece duas vezes'), async ({ catalogoDinamico }) => {
    await catalogoDinamico.abrirLazyLoad();
    await catalogoDinamico.rolarAteCarregar(CATALOGO_LAZY_LOAD.length);

    // Só as 21 primeiras: a lista recomeçar depois disso (loop) é pergunta de produto, não este defeito
    const primeiras = (await catalogoDinamico.nomesLazyLoad.allInnerTexts()).slice(0, CATALOGO_LAZY_LOAD.length);
    expect(primeiras.sort()).toEqual([...CATALOGO_LAZY_LOAD].sort());
  });

  test.fail('[CT-DEF-16] "Voltar" depois de concluir não oferece Finish para um pedido vazio', bug('BUG-19', 'volta para um resumo zerado ("$0") com Finish ativo'), async ({ page, inventario, carrinho, checkoutDados, checkoutResumo, checkoutConcluido }) => {
    await irParaDadosDeEntrega(inventario, carrinho);
    await checkoutDados.continuarCom(CLIENTE_VALIDO);
    await checkoutResumo.finalizar();
    await expect(checkoutConcluido.titulo).toHaveText(MENSAGENS.pedidoConcluido);

    await page.goBack();
    await esperarPaginaAssentar(page); // sem isso, a ausência do Finish "passaria" antes de a página trocar

    await expect(page.getByRole('button', { name: 'Finish', disabled: false })).toHaveCount(0);
  });

  const autocompletes = [
    { campo: 'firstName', valor: 'given-name' },
    { campo: 'lastName', valor: 'family-name' },
    { campo: 'postalCode', valor: 'postal-code' },
  ];
  for (const { campo, valor } of autocompletes) {
    test.fail(`[CT-DEF-17] ${campo} tem autocomplete="${valor}"`, bug('BUG-21', 'os campos do checkout não têm autocomplete'), async ({ page }) => {
      await page.goto('/checkout-step-one.html');
      await expect(page.getByTestId(campo)).toBeVisible();

      await expect(page.getByTestId(campo)).toHaveAttribute('autocomplete', valor);
    });
  }

  const paginasInternas = [
    { nome: 'lista de produtos', caminho: '/inventory.html', pronto: 'inventory-list' },
    { nome: 'detalhe do produto', caminho: `/inventory-item.html?id=${PRODUTOS.mochila.id}`, pronto: 'back-to-products' },
    { nome: 'carrinho', caminho: '/cart.html', pronto: 'checkout' },
    { nome: 'dados de entrega', caminho: '/checkout-step-one.html', pronto: 'firstName' },
    { nome: 'slider', caminho: '/dynamic-catalog-slider.html', pronto: 'title' },
  ];
  for (const { nome, caminho, pronto } of paginasInternas) {
    test.fail(`[CT-DEF-18] ${nome} tem título próprio e um h1`, bug('BUG-22', 'todas as páginas se chamam "Swag Labs" e não têm h1'), async ({ page }) => {
      await page.goto(caminho);
      await expect(page.getByTestId(pronto)).toBeVisible();

      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page).not.toHaveTitle('Swag Labs');
    });
  }
});

/** Aperta Tab `quantas` vezes e devolve o elemento focado em cada parada (data-test, ou id quando não tem). */
async function paradasDoTab(page: Page, quantas: number): Promise<string[]> {
  const paradas: string[] = [];
  for (let i = 0; i < quantas; i++) {
    await page.keyboard.press('Tab');
    paradas.push(await page.evaluate(() => document.activeElement?.getAttribute('data-test') ?? document.activeElement?.id ?? ''));
  }
  return paradas;
}

async function irParaDadosDeEntrega(inventario: InventarioPage, carrinho: CarrinhoPage): Promise<void> {
  await inventario.abrir();
  await inventario.adicionar(PRODUTOS.mochila);
  await carrinho.abrir();
  await carrinho.finalizarCompra();
}

/** O site troca a URL antes do DOM: espera o título visível (`title`) ser o da página que está na URL. */
const TITULO_POR_PAGINA: Record<string, string> = {
  '/inventory.html': 'Products',
  '/cart.html': 'Your Cart',
  '/checkout-step-two.html': 'Checkout: Overview',
  '/checkout-complete.html': 'Checkout: Complete!',
};
async function esperarPaginaAssentar(page: Page): Promise<void> {
  const titulo = TITULO_POR_PAGINA[new URL(page.url()).pathname];
  expect(titulo, `página inesperada depois de voltar: ${page.url()}`).toBeDefined();
  await expect(page.getByTestId('title')).toHaveText(titulo!);
}
