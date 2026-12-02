/**
 * Anotação de defeito conhecido do site para `test.fail`: aparece no relatório e liga o teste ao BUG-NN de
 * docs/relatorio-de-defeitos.md (o `npm run docs:verificar` confere os dois lados).
 */
export const bug = (id: `BUG-${string}`, descricao: string) => ({ annotation: { type: 'defeito', description: `${id}: ${descricao}` } });
