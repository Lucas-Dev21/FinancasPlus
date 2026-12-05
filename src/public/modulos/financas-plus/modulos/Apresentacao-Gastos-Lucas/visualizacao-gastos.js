'use strict';

/* ============================================================
   PESQUISA E FILTRO POR CATEGORIA
   Os gastos vêm da tela "Gastos do mês" (Crud-Gastos-KauanG), que salva
   no localStorage na chave "gastos" com o formato:
     { id, categoria (nome), valor (reais), data, descricao, criadoEm }
   Aqui eles são convertidos para o formato desta tela (valores em CENTAVOS).
   ============================================================ */

const CHAVE_LANCAMENTOS = chaveDoUsuario('gastos');   // mesma chave do cadastro de gastos (separada por usuário)
// Renda mensal informada no Início (em reais, por usuário); 0 se ainda não informada
function receitaMensal() {
  const v = Number(localStorage.getItem('renda_mensal_' + (usuarioCorrente.login || '')));
  return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : 0; // centavos
}

const formatadorReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// ---------- DADOS DE EXEMPLO (usados só quando o armazenamento está vazio) ----------
const CATEGORIAS_EXEMPLO = [
  { id: 'cat-alimentacao', nome: 'Alimentação' },
  { id: 'cat-transporte', nome: 'Transporte' },
  { id: 'cat-moradia', nome: 'Moradia' },
  { id: 'cat-lazer', nome: 'Lazer' },
  { id: 'cat-saude', nome: 'Saúde' },
  { id: 'cat-educacao', nome: 'Educação' },
  { id: 'cat-vestuario', nome: 'Vestuário' },
  { id: 'cat-compras', nome: 'Compras' },
  { id: 'cat-contas', nome: 'Contas e serviços' },
  { id: 'cat-outros', nome: 'Outros' }
];

// valor em centavos: 12550 = R$ 125,50
// As datas são trazidas para o mês atual ao gravar os exemplos (veja gravarExemplos)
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

function hojeISO() {
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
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

/* ---------- Conversão entre o formato do cadastro e o desta tela ---------- */

function idDaCategoria(nome) {
  const cat = estado.categorias.find((c) => c.nome === nome);
  if (cat) return cat.id;
  // Categoria que não está na lista: cria uma nova opção no filtro
  const nova = { id: `cat-${normalizarTexto(nome).replace(/\s+/g, '-')}`, nome: String(nome) };
  estado.categorias.push(nova);
  return nova.id;
}

// gasto do cadastro (reais) -> lançamento desta tela (centavos)
function paraLancamento(gasto) {
  if (!gasto || typeof gasto !== 'object') return null;
  return {
    id: String(gasto.id),
    descricao: gasto.descricao || gasto.categoria || 'Gasto',
    valor: Math.round((Number(gasto.valor) || 0) * 100),
    categoriaId: idDaCategoria(gasto.categoria || 'Outros'),
    data: gasto.data,
    tipo: 'despesa',
    situacao: gasto.data > hojeISO() ? 'prevista' : 'realizada'
  };
}

// lançamento de exemplo (centavos) -> gasto no formato do cadastro (reais), no mês atual
function paraGasto(lancamento) {
  const mesAtual = hojeISO().slice(0, 7);
  const cat = CATEGORIAS_EXEMPLO.find((c) => c.id === lancamento.categoriaId);
  return {
    id: lancamento.id,
    categoria: cat ? cat.nome : 'Outros',
    valor: lancamento.valor / 100,
    data: `${mesAtual}-${lancamento.data.slice(8, 10)}`,
    descricao: lancamento.descricao,
    criadoEm: new Date().toISOString()
  };
}

function gravarExemplos() {
  salvarLista(CHAVE_LANCAMENTOS, LANCAMENTOS_EXEMPLO.map(paraGasto));
}

function carregarDados() {
  // Só cria os exemplos se não houver nada salvo (não sobrescreve dados existentes)
  if (localStorage.getItem(CHAVE_LANCAMENTOS) === null) {
    if (ehContaDeTeste()) gravarExemplos();
    else salvarLista(CHAVE_LANCAMENTOS, []); // conta nova começa sem gastos
  }
  estado.categorias = CATEGORIAS_EXEMPLO.filter(categoriaValida).map((c) => ({ ...c }));
  estado.lancamentos = (carregarLista(CHAVE_LANCAMENTOS) || []).map(paraLancamento).filter(lancamentoValido);
}

/* ---------- Resumo do mês (receita fixa, despesas = gastos do mês atual) ---------- */

function atualizarResumo() {
  const mesAtual = hojeISO().slice(0, 7);
  const despesas = estado.lancamentos
    .filter((l) => l.data.startsWith(mesAtual))
    .reduce((soma, l) => soma + l.valor, 0);
  const RECEITA_MENSAL = receitaMensal();
  $('resumo-receita').textContent = formatarMoeda(RECEITA_MENSAL);
  $('resumo-despesas').textContent = formatarMoeda(despesas);
  $('resumo-saldo').textContent = formatarMoeda(RECEITA_MENSAL - despesas);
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
  atualizarResumo();

  $('busca-texto').addEventListener('input', renderizarLancamentos);        // pesquisa enquanto digita
  $('filtro-categoria').addEventListener('change', renderizarLancamentos);  // filtra ao trocar a categoria
  $('ordenacao').addEventListener('change', renderizarLancamentos);        // reordena ao trocar o critério
  $('btn-limpar-filtros').addEventListener('click', limparFiltros);

  $('btn-restaurar-exemplos').addEventListener('click', () => {
    if (!window.confirm('Isso substitui os gastos cadastrados pelos exemplos. Deseja continuar?')) return;
    mostrarMensagem('');
    gravarExemplos();
    carregarDados();
    renderizarOpcoesDeCategoria();
    limparFiltros();
    atualizarResumo();
  });

  // Ao voltar do cadastro pelo botão "voltar" do navegador, recarrega os dados
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    carregarDados();
    renderizarOpcoesDeCategoria();
    renderizarLancamentos();
    atualizarResumo();
  });
}

document.addEventListener('DOMContentLoaded', iniciar);