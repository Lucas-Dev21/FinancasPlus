'use strict';

const CHAVE_METAS = chaveDoUsuario('metas'); // separado por usuário
const USAR_DADOS_DEMO = true; // grava os exemplos abaixo só se ainda não houver metas salvas
// As metas criadas em "Criar nova meta" (Crud-Metas-KauanB) usam esta mesma chave e formato.

const METAS_DEMO = [
  { id: 'meta-1', nome: 'Reserva de emergência', valorAcumulado: 8500, valorDesejado: 10000, prazo: '2026-12-01' },
  { id: 'meta-2', nome: 'Viagem para a Europa', valorAcumulado: 12000, valorDesejado: 12000, prazo: '2026-06-15' },
  { id: 'meta-3', nome: 'Trocar de carro', valorAcumulado: 22000, valorDesejado: 55000, prazo: '2028-11-30' },
  { id: 'meta-4', nome: 'Curso de especialização', valorAcumulado: 1800, valorDesejado: 4500, prazo: '2027-04-10' },
  { id: 'meta-5', nome: 'Montar escritório em casa', valorAcumulado: 950, valorDesejado: 3000, prazo: '2027-09-20' }
];

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const ROTULO_SITUACAO = { concluida: 'Concluída', andamento: 'Em andamento', invalida: 'Dados incompletos' };

// Formatadores criados uma única vez
const moedaInteira = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const moedaDecimal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataCompleta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

const estado = { busca: '', filtro: 'todas', ordem: 'progresso' };
const el = {};
let dados = { status: 'ok', metas: [] };

/* ---------- Utilidades ---------- */

const formatarMoeda = (v) => (Number.isInteger(v) ? moedaInteira : moedaDecimal).format(v);

const formatarPrazo = (d) => (d ? `Prazo: ${MESES[d.getMonth()]}/${d.getFullYear()}` : 'Prazo não informado');

const normalizarTexto = (t) =>
  String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function converterPrazo(texto) {
  const partes = typeof texto === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto.trim());
  if (!partes) return null;

  const [, ano, mes, dia] = partes.map(Number);
  const data = new Date(ano, mes - 1, dia);
  const valida = data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
  return valida ? data : null;
}

function criarElemento(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/* ---------- Dados ---------- */

function inicializarDadosDemo() {
  if (!USAR_DADOS_DEMO || !ehContaDeTeste()) return; // contas novas começam sem metas
  try {
    if (localStorage.getItem(CHAVE_METAS) === null) {
      localStorage.setItem(CHAVE_METAS, JSON.stringify(METAS_DEMO));
    }
  } catch {
    /* sem acesso ao armazenamento: o erro aparece em carregarMetas() */
  }
}

function normalizarMeta(meta, indice) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) meta = {};

  const { valorAcumulado: acumulado, valorDesejado: desejado } = meta;
  const valida = Number.isFinite(acumulado) && Number.isFinite(desejado) && acumulado >= 0 && desejado > 0;
  const progresso = valida ? (acumulado / desejado) * 100 : 0;
  const concluida = valida && acumulado >= desejado;

  return {
    chave: `meta-${indice}`,
    indice, // posição na lista salva (usada para excluir)
    nome: (typeof meta.nome === 'string' && meta.nome.trim()) || 'Meta sem nome',
    acumulado: valida ? acumulado : 0,
    desejado: valida ? desejado : 0,
    valida,
    progresso,
    percentual: Math.min(100, Math.floor(progresso)),
    situacao: !valida ? 'invalida' : concluida ? 'concluida' : 'andamento',
    dataPrazo: converterPrazo(meta.prazo)
  };
}

function carregarMetas() {
  let salvo;
  try {
    salvo = localStorage.getItem(CHAVE_METAS);
  } catch {
    return { status: 'erro', metas: [] };
  }

  if (salvo === null) return { status: 'ok', metas: [] };

  try {
    const lista = JSON.parse(salvo);
    if (!Array.isArray(lista)) throw new Error('formato inválido');
    return { status: 'ok', metas: lista.map(normalizarMeta) };
  } catch {
    return { status: 'corrompido', metas: [] };
  }
}

/* ---------- Busca, filtro e ordenação ---------- */

function filtrarMetas(metas) {
  const termo = normalizarTexto(estado.busca);
  return metas.filter((m) => {
    if (termo && !normalizarTexto(m.nome).includes(termo)) return false;
    if (estado.filtro === 'andamento') return m.situacao === 'andamento';
    if (estado.filtro === 'concluidas') return m.situacao === 'concluida';
    return true;
  });
}

function ordenarMetas(metas) {
  const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

  // Itens sem valor (data ou dados inválidos) sempre vão para o fim
  const comVazioNoFim = (a, b, vazioA, vazioB, comparar) => {
    if (vazioA || vazioB) return vazioA === vazioB ? porNome(a, b) : vazioA ? 1 : -1;
    return comparar() || porNome(a, b);
  };

  return [...metas].sort((a, b) => {
    if (estado.ordem === 'nome') return porNome(a, b);
    if (estado.ordem === 'prazo') {
      return comVazioNoFim(a, b, !a.dataPrazo, !b.dataPrazo, () => a.dataPrazo - b.dataPrazo);
    }
    return comVazioNoFim(a, b, !a.valida, !b.valida, () => b.progresso - a.progresso);
  });
}

/* ---------- Renderização ---------- */

function criarCartao(meta) {
  const item = criarElemento('li');
  const cartao = criarElemento('article', 'meta-cartao');
  const titulo = criarElemento('h2', 'meta-nome', meta.nome);
  titulo.id = `titulo-${meta.chave}`;
  cartao.setAttribute('aria-labelledby', titulo.id);

  const topo = criarElemento('div', 'meta-topo');
  topo.append(titulo);
  if (meta.situacao !== 'andamento') {
    topo.append(criarElemento('span', 'meta-etiqueta', ROTULO_SITUACAO[meta.situacao]));
  }

  const valores = meta.valida
    ? `${formatarMoeda(meta.acumulado)} de ${formatarMoeda(meta.desejado)}`
    : 'Não foi possível calcular o progresso.';

  const barra = criarElemento('div', 'barra');
  const preenchimento = criarElemento('div', 'barra-preenchimento');
  preenchimento.style.width = `${meta.percentual}%`;
  barra.append(preenchimento);

  if (meta.valida) {
    barra.setAttribute('role', 'progressbar');
    barra.setAttribute('aria-label', `Progresso de ${meta.nome}`);
    barra.setAttribute('aria-valuemin', '0');
    barra.setAttribute('aria-valuemax', '100');
    barra.setAttribute('aria-valuenow', meta.percentual);
    barra.setAttribute('aria-valuetext', `${meta.percentual}% concluído`);
  } else {
    barra.setAttribute('aria-hidden', 'true');
  }

  const linhaProgresso = criarElemento('div', 'meta-progresso');
  linhaProgresso.append(barra, criarElemento('span', 'percentual', meta.valida ? `${meta.percentual}%` : '—'));

  const botao = criarElemento('button', 'botao-detalhes', 'Detalhes ›');
  botao.type = 'button';
  botao.setAttribute('aria-label', `Ver detalhes de ${meta.nome}`);
  botao.addEventListener('click', () => abrirDetalhes(meta));

  const rodape = criarElemento('div', 'meta-rodape');
  rodape.append(criarElemento('span', 'meta-prazo', formatarPrazo(meta.dataPrazo)), botao);

  cartao.append(topo, criarElemento('p', 'meta-valores', valores), linhaProgresso, rodape);
  item.append(cartao);
  return item;
}

function criarEstado(titulo, mensagem, comBotao = false) {
  const caixa = criarElemento('div', 'estado');
  caixa.append(criarElemento('h2', 'estado-titulo', titulo), criarElemento('p', 'estado-texto', mensagem));

  if (comBotao) {
    const botao = criarElemento('button', 'botao-secundario', 'Tentar novamente');
    botao.type = 'button';
    botao.addEventListener('click', recarregar);
    caixa.append(botao);
  }
  return caixa;
}

function criarEstadoVazio() {
  if (dados.status === 'erro') {
    return criarEstado('Não foi possível acessar suas metas', 'Verifique se o navegador permite o uso do armazenamento local.', true);
  }
  if (dados.status === 'corrompido') {
    return criarEstado('Não foi possível ler as metas', 'Os dados salvos estão em um formato inválido.');
  }
  if (dados.metas.length === 0) {
    return criarEstado('Você ainda não tem metas', 'Crie sua primeira meta para acompanhar seu progresso.');
  }
  return criarEstado('Nenhuma meta encontrada', 'Tente mudar a busca ou o filtro.');
}

function renderizar() {
  el.lista.replaceChildren();
  el.estado.replaceChildren();

  const visiveis = dados.status === 'ok' ? ordenarMetas(filtrarMetas(dados.metas)) : [];

  if (visiveis.length === 0) {
    el.estado.append(criarEstadoVazio());
    el.resumo.textContent = dados.status === 'ok' ? '0 metas exibidas.' : '';
    return;
  }

  el.lista.append(...visiveis.map(criarCartao));
  el.resumo.textContent = visiveis.length === 1 ? '1 meta exibida.' : `${visiveis.length} metas exibidas.`;
}

function recarregar() {
  dados = carregarMetas();
  renderizar();
}

/* ---------- Diálogo de detalhes ---------- */

function criarLinhaDetalhe(rotulo, valor) {
  const linha = criarElemento('div', 'dialogo-item');
  linha.append(criarElemento('dt', null, rotulo), criarElemento('dd', null, valor));
  return linha;
}

let metaAberta = null;

function excluirMetaAberta() {
  if (!metaAberta || !confirm(`Deseja excluir a meta "${metaAberta.nome}"?`)) return;
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_METAS)) || [];
    lista.splice(metaAberta.indice, 1);
    localStorage.setItem(CHAVE_METAS, JSON.stringify(lista));
  } catch {
    alert('Não foi possível excluir a meta.');
    return;
  }
  el.dialogo.close();
  recarregar();
}

function abrirDetalhes(meta) {
  metaAberta = meta;
  const linhas = [];

  if (meta.valida) {
    linhas.push(
      criarLinhaDetalhe('Valor acumulado', formatarMoeda(meta.acumulado)),
      criarLinhaDetalhe('Valor desejado', formatarMoeda(meta.desejado)),
      criarLinhaDetalhe('Falta guardar', formatarMoeda(Math.max(meta.desejado - meta.acumulado, 0))),
      criarLinhaDetalhe('Progresso', `${meta.percentual}%`)
    );
  } else {
    linhas.push(criarLinhaDetalhe('Valores', 'Dados incompletos ou inválidos'));
  }

  linhas.push(
    criarLinhaDetalhe('Prazo', meta.dataPrazo ? dataCompleta.format(meta.dataPrazo) : 'Não informado'),
    criarLinhaDetalhe('Situação', ROTULO_SITUACAO[meta.situacao])
  );

  el.dialogoTitulo.textContent = meta.nome;
  el.dialogoLista.replaceChildren(...linhas);
  el.dialogo.showModal();
}

/* ---------- Início ---------- */

function iniciar() {
  const ids = {
    lista: 'lista-metas', estado: 'estado-lista', resumo: 'resumo-lista',
    busca: 'busca-meta', filtro: 'filtro-situacao', ordenacao: 'ordenacao-metas',
    dialogo: 'dialogo-detalhes', dialogoTitulo: 'dialogo-titulo',
    dialogoLista: 'dialogo-lista', dialogoFechar: 'dialogo-fechar', dialogoExcluir: 'dialogo-excluir'
  };

  for (const [chave, id] of Object.entries(ids)) {
    el[chave] = document.getElementById(id);
    if (!el[chave]) {
      console.error(`Elemento #${id} não encontrado. Confira os IDs do HTML.`);
      return;
    }
  }

  el.busca.addEventListener('input', () => { estado.busca = el.busca.value; renderizar(); });
  el.filtro.addEventListener('change', () => { estado.filtro = el.filtro.value; renderizar(); });
  el.ordenacao.addEventListener('change', () => { estado.ordem = el.ordenacao.value; renderizar(); });

  el.dialogoFechar.addEventListener('click', () => el.dialogo.close());
  el.dialogoExcluir.addEventListener('click', excluirMetaAberta);
  el.dialogo.addEventListener('click', (e) => { if (e.target === el.dialogo) el.dialogo.close(); });

  // Atualiza se as metas mudarem em outra aba ou ao voltar para a página
  window.addEventListener('storage', (e) => { if (e.key === null || e.key === CHAVE_METAS) recarregar(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) recarregar(); });

  inicializarDadosDemo();
  recarregar();
}

iniciar();