'use strict';

/* ============================================================
   PESQUISA E FILTRO POR CATEGORIA
   Dados em localStorage (JSON). Valores em CENTAVOS inteiros.
   ============================================================ */

const CHAVE_LANCAMENTOS = 'financas_lancamentos';
const CHAVE_CATEGORIAS = 'financas_categorias';

const formatadorReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// ---------- DADOS DE EXEMPLO (usados só quando o armazenamento está vazio) ----------
const CATEGORIAS_EXEMPLO = [
  { id: 'cat-alimentacao', nome: 'Alimentação' },
  { id: 'cat-transporte', nome: 'Transporte' },
  { id: 'cat-moradia', nome: 'Moradia' },
  { id: 'cat-lazer', nome: 'Lazer' },
  { id: 'cat-saude', nome: 'Saúde' },
  { id: 'cat-educacao', nome: 'Educação' },
  { id: 'cat-compras', nome: 'Compras' },
  { id: 'cat-contas', nome: 'Contas e serviços' },
  { id: 'cat-outros', nome: 'Outros' }
];

// valor em centavos: 12550 = R$ 125,50
const LANCAMENTOS_EXEMPLO = [
  { id: 'l01', descricao: 'Mercado do mês',        valor: 45890, categoriaId: 'cat-alimentacao', data: '2026-10-02', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l02', descricao: 'Almoço no restaurante', valor: 3500,  categoriaId: 'cat-alimentacao', data: '2026-10-05', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l03', descricao: 'Padaria',               valor: 1275,  categoriaId: 'cat-alimentacao', data: '2026-10-07', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l04', descricao: 'Combustível',           valor: 22000, categoriaId: 'cat-transporte',  data: '2026-10-03', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l05', descricao: 'Passagem de ônibus',    valor: 580,   categoriaId: 'cat-transporte',  data: '2026-10-06', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l06', descricao: 'Aluguel',               valor: 90000, categoriaId: 'cat-moradia',     data: '2026-10-05', tipo: 'despesa', situacao: 'prevista' },
  { id: 'l07', descricao: 'Cinema com amigos',     valor: 4800,  categoriaId: 'cat-lazer',       data: '2026-10-04', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l08', descricao: 'Consulta médica',       valor: 15000, categoriaId: 'cat-saude',       data: '2026-10-08', tipo: 'despesa', situacao: 'prevista' },
  { id: 'l09', descricao: 'Curso de inglês',       valor: 18900, categoriaId: 'cat-educacao',    data: '2026-10-10', tipo: 'despesa', situacao: 'prevista' },
  { id: 'l10', descricao: 'Camiseta',              valor: 7990,  categoriaId: 'cat-compras',     data: '2026-10-01', tipo: 'despesa', situacao: 'realizada' },
  { id: 'l11', descricao: 'Conta de internet',     valor: 9990,  categoriaId: 'cat-contas',      data: '2026-10-09', tipo: 'despesa', situacao: 'prevista' },
  { id: 'l12', descricao: 'Presente de aniversário', valor: 6000, categoriaId: 'cat-outros',     data: '2026-10-06', tipo: 'despesa', situacao: 'realizada' }
];

// Estado em memória
const estado = { lancamentos: [], categorias: [] };

/* ---------- Utilidades ---------- */

const $ = (id) => document.getElementById(id);

// Remove acentos, ignora maiúsculas/minúsculas e espaços nas pontas.
// Assim "alimentacao" encontra "Alimentação".
function normalizarTexto(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function formatarMoeda(centavos) {
  return formatadorReal.format((Number.isFinite(centavos) ? centavos : 0) / 100);
}

function centavosParaCampo(centavos) {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

function formatarData(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function mostrarMensagem(texto) {
  const el = $('mensagem-global');
  el.textContent = texto;
  el.hidden = !texto;
}

function nomeDaCategoria(id) {
  const cat = estado.categorias.find((c) => c.id === id);
  return cat ? cat.nome : 'Sem categoria';
}

function criar(tag, texto, atributos) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (atributos) Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

/* ---------- Local Storage ---------- */

// Retorna null se a chave não existe; [] se os dados estão inválidos.
function carregarLista(chave) {
  try {
    const bruto = localStorage.getItem(chave);
    if (bruto === null) return null;
    const dados = JSON.parse(bruto);
    if (!Array.isArray(dados)) throw new Error('Formato inesperado');
    return dados;
  } catch (erro) {
    console.error(`Erro ao ler "${chave}":`, erro);
    mostrarMensagem('Não foi possível ler os dados salvos. Use "Restaurar exemplos" para recomeçar.');
    return [];
  }
}

function salvarLista(chave, lista) {
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
    return true;
  } catch (erro) {
    console.error(`Erro ao gravar "${chave}":`, erro);
    mostrarMensagem('Não foi possível salvar os dados no navegador.');
    return false;
  }
}

const lancamentoValido = (l) => l && typeof l.id === 'string' && typeof l.descricao === 'string'
  && Number.isInteger(l.valor) && typeof l.categoriaId === 'string'
  && /^\d{4}-\d{2}-\d{2}$/.test(l.data);

const categoriaValida = (c) => c && typeof c.id === 'string' && typeof c.nome === 'string';

function gravarExemplos() {
  salvarLista(CHAVE_CATEGORIAS, CATEGORIAS_EXEMPLO);
  salvarLista(CHAVE_LANCAMENTOS, LANCAMENTOS_EXEMPLO);
}

function carregarDados() {
  // Só cria os exemplos se não houver nada salvo (não sobrescreve dados existentes)
  if (localStorage.getItem(CHAVE_LANCAMENTOS) === null || localStorage.getItem(CHAVE_CATEGORIAS) === null) {
    gravarExemplos();
  }
  estado.categorias = (carregarLista(CHAVE_CATEGORIAS) || []).filter(categoriaValida);
  estado.lancamentos = (carregarLista(CHAVE_LANCAMENTOS) || []).filter(lancamentoValido);
}

/* ---------- Filtro por categoria: opções geradas dinamicamente ---------- */

function renderizarOpcoesDeCategoria() {
  const filtro = $('filtro-categoria');
  filtro.replaceChildren(criar('option', 'Todas as categorias', { value: 'todas' }));
  estado.categorias.forEach((c) => filtro.append(criar('option', c.nome, { value: c.id })));
}

/* ---------- Pesquisa + filtro ---------- */

// Procura o texto em descrição, categoria, valor e data
function combinaComBusca(l, busca) {
  if (busca === '') return true;
  const campos = [
    l.descricao,
    nomeDaCategoria(l.categoriaId),
    centavosParaCampo(l.valor),   // 458,90
    formatarMoeda(l.valor),       // R$ 458,90
    formatarData(l.data),         // 02/10/2026
    l.data                        // 2026-10-02
  ];
  return campos.some((c) => normalizarTexto(String(c).replace(/\s/g, ' ')).includes(busca));
}

/* ---------- Ordenação ---------- */

// Compara dois textos ignorando acentos e maiúsculas (ordem alfabética em português)
const compararTexto = (a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });

// Cada opção do select #ordenacao corresponde a uma função de comparação.
// Em caso de empate, desempata pela descrição para a ordem ficar sempre igual.
const COMPARADORES = {
  'data-desc':      (a, b) => b.data.localeCompare(a.data),
  'data-asc':       (a, b) => a.data.localeCompare(b.data),
  'valor-desc':     (a, b) => b.valor - a.valor,
  'valor-asc':      (a, b) => a.valor - b.valor,
  'descricao-asc':  (a, b) => compararTexto(a.descricao, b.descricao),
  'categoria-asc':  (a, b) => compararTexto(nomeDaCategoria(a.categoriaId), nomeDaCategoria(b.categoriaId))
};

function obterComparador(criterio) {
  const principal = COMPARADORES[criterio] || COMPARADORES['data-desc'];
  return (a, b) => principal(a, b) || compararTexto(a.descricao, b.descricao);
}

function renderizarLancamentos() {
  const busca = normalizarTexto($('busca-texto').value);
  const categoria = $('filtro-categoria').value;

  // Os dois critérios funcionam juntos (E): precisa combinar com a pesquisa E com a categoria
  const resultado = estado.lancamentos
    .filter((l) => categoria === 'todas' || l.categoriaId === categoria)
    .filter((l) => combinaComBusca(l, busca))
    .sort(obterComparador($('ordenacao').value));

  const lista = $('lista-lancamentos');
  lista.replaceChildren();
  resultado.forEach((l) => {
    const item = criar('li', undefined, { 'data-id': l.id });
    item.append(
      criar('strong', l.descricao),
      criar('span', ` — ${nomeDaCategoria(l.categoriaId)} · ${formatarData(l.data)} · ${l.situacao} · ${formatarMoeda(l.valor)}`)
    );
    lista.append(item);
  });

  $('contagem-lancamentos').textContent = `${resultado.length} de ${estado.lancamentos.length} gasto(s) exibido(s).`;
  $('msg-vazio').hidden = resultado.length > 0;
}

/* ---------- Inicialização e eventos ---------- */

function limparFiltros() {
  $('busca-texto').value = '';
  $('filtro-categoria').value = 'todas';
  $('ordenacao').value = 'data-desc';   // ordenação inicial: data, mais recente primeiro
  renderizarLancamentos();
  $('busca-texto').focus();
}

function iniciar() {
  carregarDados();
  renderizarOpcoesDeCategoria();
  renderizarLancamentos();

  $('busca-texto').addEventListener('input', renderizarLancamentos);        // pesquisa enquanto digita
  $('filtro-categoria').addEventListener('change', renderizarLancamentos);  // filtra ao trocar a categoria
  $('ordenacao').addEventListener('change', renderizarLancamentos);        // reordena ao trocar o critério
  $('btn-limpar-filtros').addEventListener('click', limparFiltros);

  $('btn-restaurar-exemplos').addEventListener('click', () => {
    mostrarMensagem('');
    gravarExemplos();
    carregarDados();
    renderizarOpcoesDeCategoria();
    limparFiltros();
  });
}

document.addEventListener('DOMContentLoaded', iniciar);