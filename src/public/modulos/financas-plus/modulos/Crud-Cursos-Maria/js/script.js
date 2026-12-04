(() => {
  const STORAGE_KEY = 'cursos_financeiros_v2';
  let cursos = [], cursoEmEdicao = null;
  const el = id => document.getElementById(id);
  const escapar = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const idNovo = prefixo => prefixo + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

  function notificar(mensagem) {
    const toast = el('toast');
    toast.textContent = mensagem;
    toast.classList.add('show');
    clearTimeout(notificar.timer);
    notificar.timer = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function obterModulos() {
    return [...el('modulos').querySelectorAll('.modulo')].map(modulo => ({
      id: modulo.dataset.id,
      nome: modulo.querySelector('.nome-modulo').value.trim(),
      aulas: [...modulo.querySelectorAll('.aula')].map(aula => ({
        id: aula.dataset.id,
        nome: aula.querySelector('.nome-aula').value.trim(),
        formato: aula.querySelector('.formato-aula').value,
        conteudo: aula.querySelector('.conteudo-aula').value.trim() // Corrigido aqui para .conteudo-aula
      }))
    }));
  }

  function adicionarAula(container, aula = {}) {
    const bloco = document.createElement('div');
    bloco.className = 'aula';
    bloco.dataset.id = aula.id || idNovo('aula');

    bloco.innerHTML = `
      <div class="aula-topo">
        <span>Aula</span>
        <button type="button" class="botao botao-perigo botao-menor remover-aula">Remover</button>
      </div>
      <div class="campo">
        <label class="rotulo">Título da aula *</label>
        <input class="input nome-aula" maxlength="100" placeholder="Ex.: Como organizar o orçamento" value="${escapar(aula.nome)}">
      </div>
      <div class="campo">
        <label class="rotulo">Formato</label>
        <select class="select formato-aula">
          <option>Texto</option>
          <option>Vídeo</option>
          <option>Material complementar</option>
        </select>
      </div>
      <div class="campo">
        <label class="rotulo">Conteúdo ou link</label>
        <textarea class="textarea conteudo-aula" placeholder="Digite o texto da aula ou informe o link do conteúdo.">${escapar(aula.conteudo)}</textarea>
      </div>`;

    bloco.querySelector('.formato-aula').value = aula.formato || 'Texto';
    container.appendChild(bloco);
  }

  function renderizarModulos(modulos = []) {
    el('modulos').innerHTML = '';

    modulos.forEach((modulo, index) => {
      const bloco = document.createElement('div');
      bloco.className = 'modulo';
      bloco.dataset.id = modulo.id || idNovo('modulo');

      bloco.innerHTML = `
        <div class="modulo-topo">
          <span class="modulo-titulo">Módulo ${index + 1}</span>
          <button type="button" class="botao botao-perigo botao-menor remover-modulo">Remover</button>
        </div>
        <div class="campo modulo-nome">
          <label class="rotulo">Nome do módulo *</label>
          <input class="input nome-modulo" maxlength="100" placeholder="Ex.: Introdução à educação financeira" value="${escapar(modulo.nome)}">
        </div>
        <div class="aulas"></div>
        <button type="button" class="botao botao-menor adicionar-aula" style="margin-top:10px">Adicionar aula</button>`;

      modulo.aulas?.forEach(aula => adicionarAula(bloco.querySelector('.aulas'), aula));
      el('modulos').appendChild(bloco);
    });
  }

  function atualizarNumeracao() {
    [...el('modulos').children].forEach((modulo, index) => {
      modulo.querySelector('.modulo-titulo').textContent = 'Módulo ' + (index + 1);
    });
  }

  function limparFormulario() {
    cursoEmEdicao = null;

    ['nomeCurso', 'descricaoCurso', 'categoria', 'cargaHoraria', 'instrutor'].forEach(id => {
      el(id).value = '';
    });

    el('nivel').value = 'Iniciante';
    el('status').value = 'Rascunho';

    renderizarModulos();

    el('tituloFormulario').textContent = 'Cadastrar curso';
    el('salvarCurso').textContent = 'Salvar curso';
    el('cancelarEdicao').hidden = true;
    el('erroNome').textContent = '';
    el('erroDescricao').textContent = '';
  }

  function renderizarLista() {
    el('quantidade').textContent = cursos.length + ' ' + (cursos.length === 1 ? 'curso' : 'cursos');

    if (!cursos.length) {
      el('listaCursos').innerHTML = '<li class="vazio">Nenhum curso cadastrado até o momento.</li>';
      return;
    }

    el('listaCursos').innerHTML = cursos.slice().sort((a, b) => b.atualizadoEm - a.atualizadoEm).map(curso => {
      const quantidadeAulas = (curso.modulos || []).reduce((total, m) => total + (m.aulas || []).length, 0);

      return `
        <li class="curso">
          <div class="curso-topo">
            <div style="min-width:0">
              <h3 class="curso-nome">${escapar(curso.nome)}</h3>
              <p class="curso-descricao">${escapar(curso.descricao)}</p>
            </div>
            <span class="etiqueta ${curso.status === 'Publicado' ? 'publicado' : ''}">${escapar(curso.status)}</span>
          </div>
          <div class="curso-meta">
            ${escapar(curso.categoria)} · ${escapar(curso.nivel)}<br>
            ${curso.modulos.length} módulo(s) · ${quantidadeAulas} aula(s)
            ${curso.cargaHoraria ? ' · ' + escapar(curso.cargaHoraria) + 'h' : ''}
          </div>
          <div class="curso-acoes">
            <button type="button" class="botao editar-curso" data-id="${escapar(curso.id)}">Editar</button>
            <button type="button" class="botao botao-perigo excluir-curso" data-id="${escapar(curso.id)}">Excluir</button>
          </div>
        </li>`;
    }).join('');
  }

  function persistir() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cursos));
  }

  function salvar() {
    el('erroNome').textContent = '';
    el('erroDescricao').textContent = '';

    const nome = el('nomeCurso').value.trim();
    const descricao = el('descricaoCurso').value.trim();
    const categoria = el('categoria').value;

    let valido = true;

    if (nome.length < 3) {
      el('erroNome').textContent = 'Informe um nome com pelo menos 3 caracteres.';
      valido = false;
    }

    if (descricao.length < 10) {
      el('erroDescricao').textContent = 'A descrição deve ter pelo menos 10 caracteres.';
      valido = false;
    }

    if (!categoria) {
      notificar('Selecione uma categoria.');
      valido = false;
    }

    if (cursos.some(c => c.id !== cursoEmEdicao && c.nome.toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR'))) {
      el('erroNome').textContent = 'Já existe um curso com esse nome.';
      valido = false;
    }

    const modulos = obterModulos();

    if (modulos.some(m => !m.nome)) {
      notificar('Preencha o nome de todos os módulos.');
      valido = false;
    }

    if (modulos.some(m => m.aulas.some(a => !a.nome))) {
      notificar('Preencha o título de todas as aulas.');
      valido = false;
    }

    if (!valido) return;

    const anterior = cursos.find(c => c.id === cursoEmEdicao);

    const curso = {
      id: cursoEmEdicao || idNovo('curso'),
      nome,
      descricao,
      categoria,
      nivel: el('nivel').value,
      cargaHoraria: el('cargaHoraria').value ? Number(el('cargaHoraria').value) : null,
      instrutor: el('instrutor').value.trim(),
      status: el('status').value,
      modulos,
      criadoEm: anterior ? anterior.criadoEm : Date.now(),
      atualizadoEm: Date.now()
    };

    if (anterior) {
      cursos = cursos.map(c => c.id === cursoEmEdicao ? curso : c);
    } else {
      cursos.push(curso);
    }

    persistir();
    limparFormulario();
    renderizarLista();
    notificar(anterior ? 'Curso atualizado.' : 'Curso cadastrado.');
  }

  el('adicionarModulo').addEventListener('click', () => {
    const modulos = obterModulos();
    modulos.push({ id: idNovo('modulo'), nome: '', aulas: [] });
    renderizarModulos(modulos);
  });

  el('modulos').addEventListener('click', evento => {
    const modulo = evento.target.closest('.modulo');

    if (evento.target.closest('.remover-modulo')) {
      modulo.remove();
      atualizarNumeracao();
    }

    if (evento.target.closest('.adicionar-aula')) {
      adicionarAula(modulo.querySelector('.aulas'));
    }

    if (evento.target.closest('.remover-aula')) {
      evento.target.closest('.aula').remove();
    }
  });

  el('salvarCurso').addEventListener('click', salvar);
  el('cancelarEdicao').addEventListener('click', limparFormulario);

  el('listaCursos').addEventListener('click', evento => {
    const editar = evento.target.closest('.editar-curso');
    const excluir = evento.target.closest('.excluir-curso');

    if (editar) {
      const curso = cursos.find(c => c.id === editar.dataset.id);
      if (!curso) return;

      cursoEmEdicao = curso.id;

      el('nomeCurso').value = curso.nome;
      el('descricaoCurso').value = curso.descricao;
      el('categoria').value = curso.categoria;
      el('nivel').value = curso.nivel;
      el('cargaHoraria').value = curso.cargaHoraria || '';
      el('instrutor').value = curso.instrutor || '';
      el('status').value = curso.status;

      renderizarModulos(curso.modulos || []);

      el('tituloFormulario').textContent = 'Editar curso';
      el('salvarCurso').textContent = 'Salvar alterações';
      el('cancelarEdicao').hidden = false;

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (excluir) {
      const curso = cursos.find(c => c.id === excluir.dataset.id);

      if (!curso || !confirm('Deseja excluir o curso "' + curso.nome + '"?')) return;

      cursos = cursos.filter(c => c.id !== curso.id);

      if (cursoEmEdicao === curso.id) {
        limparFormulario();
      }

      persistir();
      renderizarLista();
      notificar('Curso excluído.');
    }
  });

  try {
    const dados = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    cursos = Array.isArray(dados) ? dados : [];
  } catch {
    cursos = [];
  }

  renderizarLista();
})();