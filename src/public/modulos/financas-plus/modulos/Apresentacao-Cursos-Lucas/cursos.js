'use strict';

/* ============================================================
   VISUALIZAÇÃO DE CURSOS — SPRINT 2
   Filtro por Select, pesquisa em tempo real, ordenação
   e 14 exemplos distribuídos entre categorias e progressos.
   Mantém 100% o padrão da Sprint 1.
   ============================================================ */

const CHAVE_CURSOS = 'financas_cursos';
// Cursos cadastrados no painel administrativo (Crud-Cursos-Maria).
// Os que estiverem com status "Publicado" aparecem aqui junto com os exemplos.
const CHAVE_CURSOS_ADMIN = 'cursos_financeiros_v2';
// Cursos que cada usuário marcou como concluídos: { "<login>": ["id", ...] }
const CHAVE_CONCLUIDOS = 'cursos_concluidos';

// Ícones SVG minimalistas
const ICONES = {
  documento: `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 6h18l10 10v26H12z"/>
      <path d="M30 6v10h10M18 18h8M18 24h8M18 30h5"/>
      <circle cx="34" cy="34" r="7" fill="white" stroke="currentColor" stroke-width="2.2"/>
      <text x="34" y="37" font-size="8" font-family="sans-serif" font-weight="bold" fill="currentColor" text-anchor="middle">$</text>
    </svg>`,
  cartao: `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6" y="10" width="36" height="24" rx="4"/>
      <path d="M6 18h36M12 26h6"/>
      <circle cx="36" cy="32" r="7" fill="white" stroke="currentColor" stroke-width="2.2"/>
      <path d="M33 29l6 6M39 29l-6 6"/>
    </svg>`,
  grafico: `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 26c10-10 18-14 28-16m-6 0h6v6"/>
      <rect x="8" y="30" width="6" height="12" rx="1"/>
      <rect x="18" y="24" width="6" height="18" rx="1"/>
      <rect x="28" y="18" width="6" height="24" rx="1"/>
    </svg>`
};

const CATEGORIAS_CURSOS = [
  { id: 'orcamento', nome: 'Orçamento' },
  { id: 'economia', nome: 'Economia' },
  { id: 'investimentos', nome: 'Investimentos' }
];

// 14 Exemplos variados para testes
const CURSOS_EXEMPLO = [
  {
    id: 'c01',
    titulo: 'Organização financeira',
    descricao: 'Aprenda a organizar sua renda e despesas.',
    categoriaId: 'orcamento',
    progresso: 0,
    icone: 'documento'
  },
  {
    id: 'c02',
    titulo: 'Como sair das dívidas',
    descricao: 'Estratégias para negociar e recuperar o controle.',
    categoriaId: 'economia',
    progresso: 0,
    icone: 'cartao'
  },
  {
    id: 'c03',
    titulo: 'Primeiros passos nos investimentos',
    descricao: 'Conheça os conceitos básicos para começar.',
    categoriaId: 'investimentos',
    progresso: 0,
    icone: 'grafico'
  },
  {
    id: 'c04',
    titulo: 'Planejamento de orçamento familiar',
    descricao: 'Como envolver a família e equilibrar os custos da casa.',
    categoriaId: 'orcamento',
    progresso: 50,
    icone: 'documento'
  },
  {
    id: 'c05',
    titulo: 'Economia doméstica no dia a dia',
    descricao: 'Técnicas práticas para cortar gastos supérfluos no mercado e serviços.',
    categoriaId: 'economia',
    progresso: 100,
    icone: 'cartao'
  },
  {
    id: 'c06',
    titulo: 'Renda Fixa: Tesouro Direto e CDB',
    descricao: 'Aprenda a rentabilizar com segurança e previsibilidade.',
    categoriaId: 'investimentos',
    progresso: 25,
    icone: 'grafico'
  },
  {
    id: 'c07',
    titulo: 'Método 50-30-20 na prática',
    descricao: 'Distribua seus ganhos entre necessidades, desejos e poupança.',
    categoriaId: 'orcamento',
    progresso: 80,
    icone: 'documento'
  },
  {
    id: 'c08',
    titulo: 'Reserva de emergência blindada',
    descricao: 'Onde guardar seu dinheiro para imprevistos com liquidez diária.',
    categoriaId: 'economia',
    progresso: 10,
    icone: 'cartao'
  },
  {
    id: 'c09',
    titulo: 'Introdução ao Mercado de Ações',
    descricao: 'Fundamentos de renda variável, dividendos e riscos para iniciantes.',
    categoriaId: 'investimentos',
    progresso: 0,
    icone: 'grafico'
  },
  {
    id: 'c10',
    titulo: 'Controle de fluxo de caixa pessoal',
    descricao: 'Domine entradas, saídas e previsões futuras sem estresse.',
    categoriaId: 'orcamento',
    progresso: 35,
    icone: 'documento'
  },
  {
    id: 'c11',
    titulo: 'Consumo consciente e compras inteligentes',
    descricao: 'Evite compras por impulso e domine o uso das faturas de cartão.',
    categoriaId: 'economia',
    progresso: 70,
    icone: 'cartao'
  },
  {
    id: 'c12',
    titulo: 'Fundos Imobiliários (FIIs)',
    descricao: 'Como receber renda mensal e investir no setor imobiliário com pouco capital.',
    categoriaId: 'investimentos',
    progresso: 90,
    icone: 'grafico'
  },
  {
    id: 'c13',
    titulo: 'Negociação de juros e tarifas bancárias',
    descricao: 'Passo a passo para reduzir encargos e economizar nas taxas de conta.',
    categoriaId: 'economia',
    progresso: 45,
    icone: 'cartao'
  },
  {
    id: 'c14',
    titulo: 'Planejamento para metas e aposentadoria',
    descricao: 'Crie um plano financeiro estruturado de curto, médio e longo prazo.',
    categoriaId: 'orcamento',
    progresso: 15,
    icone: 'documento'
  }
];

const estadoCursos = {
  cursos: []
};

/* ---------- Utilidades ---------- */
const $ = (id) => document.getElementById(id);

function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Evita que textos digitados no cadastro quebrem o HTML do card
function escaparHTML(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- Cursos concluídos (por usuário) ---------- */
function lerConcluidos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CONCLUIDOS));
    return dados && typeof dados === 'object' ? dados : {};
  } catch {
    return {};
  }
}

// Conclusão por módulo: { "<login>": { "<idDoCurso>": ["idModulo", ...] } }
const CHAVE_MODULOS_CONCLUIDOS = 'modulos_concluidos';

function lerModulosConcluidos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_MODULOS_CONCLUIDOS));
    return dados && typeof dados === 'object' ? dados : {};
  } catch {
    return {};
  }
}

function modulosFeitos(curso) {
  const doUsuario = lerModulosConcluidos()[usuarioCorrente.login] || {};
  return (doUsuario[String(curso.id)] || []).map(String);
}

function gravarModulosFeitos(curso, ids) {
  const todos = lerModulosConcluidos();
  todos[usuarioCorrente.login] = { ...(todos[usuarioCorrente.login] || {}), [String(curso.id)]: ids };
  localStorage.setItem(CHAVE_MODULOS_CONCLUIDOS, JSON.stringify(todos));
}

function definirModulo(curso, moduloId, feito) {
  const ids = new Set(modulosFeitos(curso));
  if (feito) ids.add(String(moduloId)); else ids.delete(String(moduloId));
  gravarModulosFeitos(curso, [...ids]);
}

// Marca ou desmarca todos os módulos de uma vez
function definirTodosModulos(curso, feito) {
  gravarModulosFeitos(curso, feito ? (curso.modulos || []).map((m) => String(m.id)) : []);
}

// Cursos sem módulos (exemplos) usam só a marcação do curso inteiro
function definirConcluido(id, concluido) {
  const todos = lerConcluidos();
  const lista = new Set(todos[usuarioCorrente.login] || []);
  if (concluido) lista.add(String(id)); else lista.delete(String(id));
  todos[usuarioCorrente.login] = [...lista];
  localStorage.setItem(CHAVE_CONCLUIDOS, JSON.stringify(todos));
}

function totalModulosFeitos(curso) {
  const feitos = modulosFeitos(curso);
  return (curso.modulos || []).filter((m) => feitos.includes(String(m.id))).length;
}

function cursoConcluido(curso) {
  const total = (curso.modulos || []).length;
  if (total) return totalModulosFeitos(curso) === total;
  return (lerConcluidos()[usuarioCorrente.login] || []).includes(String(curso.id));
}

// Com módulos: progresso = módulos concluídos / total. Sem módulos: 100% se concluído, senão o valor base
function progressoDe(curso) {
  const total = (curso.modulos || []).length;
  if (total) return Math.round((totalModulosFeitos(curso) / total) * 100);
  return cursoConcluido(curso) ? 100 : curso.progresso;
}

/* ---------- Tela do curso ---------- */
let cursoAberto = null;

function conteudoDaAula(texto) {
  const t = String(texto || '').trim();
  if (/^https?:\/\//i.test(t)) {
    return `<a href="${escaparHTML(t)}" target="_blank" rel="noopener noreferrer">Abrir conteúdo</a>`;
  }
  return t ? `<span>${escaparHTML(t)}</span>` : '';
}

function abrirCurso(curso) {
  cursoAberto = curso;
  $('curso-titulo').textContent = curso.titulo;
  $('curso-descricao').textContent = curso.descricao;

  const modulos = curso.modulos || [];
  const feitos = modulosFeitos(curso);
  $('curso-conteudo').innerHTML = modulos.length
    ? '<p class="curso-progresso" id="curso-progresso" aria-live="polite"></p>' + modulos.map((m, i) => `
        <section class="curso-modulo">
          <h3>Módulo ${i + 1}: ${escaparHTML(m.nome)}</h3>
          <ul>${(m.aulas || []).map((a) => `
            <li><strong>${escaparHTML(a.nome)}</strong> <small>(${escaparHTML(a.formato || 'Texto')})</small>
              <div>${conteudoDaAula(a.conteudo)}</div></li>`).join('')}</ul>
          <label class="modulo-check">
            <input type="checkbox" data-modulo="${escaparHTML(m.id)}" ${feitos.includes(String(m.id)) ? 'checked' : ''}>
            Marcar módulo como concluído
          </label>
        </section>`).join('')
    : '<p class="texto-suave">O conteúdo deste curso será liberado em breve.</p>';

  atualizarBotaoConcluir();
  $('dialogo-curso').showModal();
}

function atualizarBotaoConcluir() {
  const temModulos = (cursoAberto.modulos || []).length > 0;
  const concluido = cursoConcluido(cursoAberto);
  $('curso-concluir').textContent = temModulos
    ? (concluido ? '✓ Tudo concluído (desmarcar)' : 'Concluir todos os módulos')
    : (concluido ? '✓ Concluído (desmarcar)' : 'Marcar como concluído');

  const info = $('curso-progresso');
  if (info) {
    const total = cursoAberto.modulos.length;
    info.textContent = `Progresso: ${totalModulosFeitos(cursoAberto)} de ${total} módulo(s) concluído(s) (${progressoDe(cursoAberto)}%)`;
  }
}

function nomeDaCategoria(id) {
  const cat = CATEGORIAS_CURSOS.find((c) => c.id === id);
  return cat ? cat.nome : 'Sem categoria';
}

function criar(tag, texto, atributos) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (atributos) Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

/* ---------- Cursos publicados no painel administrativo ---------- */
function iconeDaCategoria(nome) {
  const n = normalizarTexto(nome);
  if (n.includes('invest') || n.includes('renda')) return 'grafico';
  if (n.includes('divida') || n.includes('credito') || n.includes('consumo')) return 'cartao';
  return 'documento';
}

function cursosPublicados() {
  // Cursos padrão (arquivo do projeto, iguais para todos) + cursos criados neste navegador pelo administrador
  let lista = Array.isArray(window.CURSOS_PADRAO) ? [...window.CURSOS_PADRAO] : [];
  try {
    const doAdmin = JSON.parse(localStorage.getItem(CHAVE_CURSOS_ADMIN) || '[]');
    if (Array.isArray(doAdmin)) lista = lista.concat(doAdmin);
  } catch {
    /* dados do painel ilegíveis: segue só com os cursos padrão */
  }

  return lista
    .filter((c) => c && c.status === 'Publicado')
    .map((c) => {
      const categoriaId = normalizarTexto(c.categoria).replace(/\s+/g, '-') || 'sem-categoria';
      // Categoria nova (ex.: "Dívidas") entra no filtro automaticamente
      if (!CATEGORIAS_CURSOS.some((cat) => cat.id === categoriaId)) {
        CATEGORIAS_CURSOS.push({ id: categoriaId, nome: c.categoria || 'Sem categoria' });
      }
      return {
        id: String(c.id),
        titulo: c.nome,
        descricao: c.descricao,
        categoriaId,
        progresso: 0,
        modulos: Array.isArray(c.modulos) ? c.modulos : [],
        icone: iconeDaCategoria(c.categoria)
      };
    });
}

function carregarCursos() {
  carregarCursosExemplo();
  estadoCursos.cursos = [...estadoCursos.cursos, ...cursosPublicados()];
}

function carregarCursosExemplo() {
  const dados = localStorage.getItem(CHAVE_CURSOS);
  if (!dados) {
    gravarExemplosCursos();
  } else {
    try {
      const lista = JSON.parse(dados);
      if (Array.isArray(lista) && lista.length > 0) {
        estadoCursos.cursos = lista;
      } else {
        gravarExemplosCursos();
      }
    } catch {
      gravarExemplosCursos();
    }
  }
}

function gravarExemplosCursos() {
  localStorage.setItem(CHAVE_CURSOS, JSON.stringify(CURSOS_EXEMPLO));
  estadoCursos.cursos = [...CURSOS_EXEMPLO];
}

/* ---------- Filtro por Categoria: Select Dinâmico (Padrão Sprint 1) ---------- */
function renderizarOpcoesDeCategoria() {
  const filtro = $('filtro-categoria');
  filtro.replaceChildren(criar('option', 'Todas as categorias', { value: 'todas' }));
  CATEGORIAS_CURSOS.forEach((c) => filtro.append(criar('option', c.nome, { value: c.id })));
}

/* ---------- Ordenação ---------- */
const COMPARADORES = {
  'padrao': (a, b) => a.id.localeCompare(b.id),
  'titulo-asc': (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR', { sensitivity: 'base' }),
  'titulo-desc': (a, b) => b.titulo.localeCompare(a.titulo, 'pt-BR', { sensitivity: 'base' }),
  'progresso-desc': (a, b) => b.progresso - a.progresso,
  'progresso-asc': (a, b) => a.progresso - b.progresso
};

/* ---------- Renderização da Lista de Cursos ---------- */
function renderizarListaCursos() {
  const busca = normalizarTexto($('busca-cursos').value);
  const categoria = $('filtro-categoria').value;
  const criterio = $('ordenacao-cursos').value;

  const resultado = estadoCursos.cursos
    .filter((c) => categoria === 'todas' || c.categoriaId === categoria)
    .filter((c) => {
      if (!busca) return true;
      const campos = [c.titulo, c.descricao, nomeDaCategoria(c.categoriaId)];
      return campos.some((campo) => normalizarTexto(campo).includes(busca));
    })
    .map((c) => ({ ...c, progresso: progressoDe(c) }))
    .sort(COMPARADORES[criterio] || COMPARADORES['padrao']);

  const container = $('lista-cards-cursos');
  container.replaceChildren();

  resultado.forEach((curso) => {
    const card = document.createElement('article');
    card.className = 'card-curso';
    card.setAttribute('data-id', curso.id);

    card.innerHTML = `
      <div class="card-icone" aria-hidden="true">
        ${ICONES[curso.icone] || ICONES.documento}
      </div>
      <div class="card-conteudo">
        <h3>${escaparHTML(curso.titulo)}</h3>
        <p>${escaparHTML(curso.descricao)}</p>
      </div>
      <div class="card-rodape">
        <div class="progresso-container">
          <div class="barra-progresso" role="progressbar" aria-label="Progresso de ${escaparHTML(curso.titulo)}" aria-valuenow="${curso.progresso}" aria-valuemin="0" aria-valuemax="100">
            <div class="barra-preenchimento" style="width: ${curso.progresso}%"></div>
          </div>
          <span class="progresso-texto">${curso.progresso}% concluído</span>
        </div>
        <button type="button" class="btn-ver-curso">${cursoConcluido(curso) ? 'Revisar' : 'Ver curso'}</button>
      </div>
    `;

    // addEventListener em vez de onclick no HTML: títulos com aspas (ex.: "Investir d'água") quebravam o alert
    card.querySelector('.btn-ver-curso').addEventListener('click', () => abrirCurso(curso));

    container.appendChild(card);
  });

  $('contagem-cursos').textContent = `${resultado.length} de ${estadoCursos.cursos.length} curso(s) exibido(s).`;
  $('msg-vazio-cursos').hidden = resultado.length > 0;
}

/* ---------- Limpar Filtros e Restaurar ---------- */
function limparFiltros() {
  $('busca-cursos').value = '';
  $('filtro-categoria').value = 'todas';
  $('ordenacao-cursos').value = 'padrao';
  renderizarListaCursos();
  $('busca-cursos').focus();
}

/* ---------- Inicialização e Eventos ---------- */
function iniciarCursos() {
  // Administração de cursos: só para administradores
  $('link-admin-cursos').hidden = !ehAdmin();
  $('btn-restaurar-cursos').hidden = !ehAdmin();

  $('curso-fechar').addEventListener('click', () => $('dialogo-curso').close());
  $('curso-concluir').addEventListener('click', () => {
    const concluir = !cursoConcluido(cursoAberto);
    if ((cursoAberto.modulos || []).length) {
      definirTodosModulos(cursoAberto, concluir);
      // Atualiza as caixas de seleção já exibidas
      document.querySelectorAll('#curso-conteudo input[data-modulo]').forEach((c) => { c.checked = concluir; });
    } else {
      definirConcluido(cursoAberto.id, concluir);
    }
    atualizarBotaoConcluir();
    renderizarListaCursos();
  });

  // Marcar/desmarcar um módulo
  $('curso-conteudo').addEventListener('change', (e) => {
    const caixa = e.target.closest('input[data-modulo]');
    if (!caixa) return;
    definirModulo(cursoAberto, caixa.dataset.modulo, caixa.checked);
    atualizarBotaoConcluir();
    renderizarListaCursos();
  });

  carregarCursos();
  renderizarOpcoesDeCategoria();
  renderizarListaCursos();

  $('busca-cursos').addEventListener('input', renderizarListaCursos);
  $('filtro-categoria').addEventListener('change', renderizarListaCursos);
  $('ordenacao-cursos').addEventListener('change', renderizarListaCursos);
  $('btn-limpar-filtros').addEventListener('click', limparFiltros);

  $('btn-restaurar-cursos').addEventListener('click', () => {
    gravarExemplosCursos();
    estadoCursos.cursos = [...estadoCursos.cursos, ...cursosPublicados()];
    limparFiltros();
  });
}

document.addEventListener('DOMContentLoaded', iniciarCursos);
