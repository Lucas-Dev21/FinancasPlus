const CHAVE_GASTOS = chaveDoUsuario("gastos"); // separado por usuário

function lerGastos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_GASTOS));
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    return [];
  }
}

function salvarGastos(lista) {
  localStorage.setItem(CHAVE_GASTOS, JSON.stringify(lista));
}

function adicionarGasto(dados) {
  const lista = lerGastos();
  const novo = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    categoria: dados.categoria,
    valor: dados.valor,
    data: dados.data,
    descricao: dados.descricao,
    criadoEm: new Date().toISOString()
  };
  lista.push(novo);
  salvarGastos(lista);
  return novo;
}

function buscarGasto(id) {
  const encontrado = lerGastos().find(function (gasto) {
    return gasto.id === id;
  });
  return encontrado || null;
}

function atualizarGasto(id, dados) {
  const lista = lerGastos();
  const posicao = lista.findIndex(function (gasto) {
    return gasto.id === id;
  });
  if (posicao === -1) {
    return null;
  }
  lista[posicao] = Object.assign({}, lista[posicao], {
    categoria: dados.categoria,
    valor: dados.valor,
    data: dados.data,
    descricao: dados.descricao,
    atualizadoEm: new Date().toISOString()
  });
  salvarGastos(lista);
  return lista[posicao];
}

function removerGasto(id) {
  salvarGastos(lerGastos().filter(function (gasto) {
    return gasto.id !== id;
  }));
}

function formatarMoeda(numero) {
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarData(iso) {
  const partes = iso.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return agora.getFullYear() + "-" + mes + "-" + dia;
}

const telaLista = document.getElementById("tela-lista");
const telaForm = document.getElementById("tela-form");
const cabecalhoLista = document.getElementById("cabecalho-lista");
const listaGastos = document.getElementById("lista-gastos");
const mensagemVazia = document.getElementById("mensagem-vazia");
const totalMes = document.getElementById("total-mes");
const tituloMes = document.getElementById("mes-titulo");
const tabelaGastos = document.getElementById("tabela-gastos");

const formulario = document.getElementById("form-gasto");
const tituloForm = document.getElementById("titulo");
const campoCategoria = document.getElementById("categoria");
const campoValor = document.getElementById("valor");
const campoData = document.getElementById("data");
const campoDescricao = document.getElementById("descricao");
const botaoSalvar = document.getElementById("botao-salvar");
const aviso = document.getElementById("aviso");

const hoje = new Date();
let periodo = { ano: hoje.getFullYear(), mes: hoje.getMonth() };
let gastoEdicao = null;
let centavos = 0;
let temporizador = null;

function prefixoDoMes() {
  return periodo.ano + "-" + String(periodo.mes + 1).padStart(2, "0");
}

function nomeDoMes() {
  const texto = new Date(periodo.ano, periodo.mes, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric"
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function criarLinha(gasto) {
  const linha = document.createElement("tr");

  const celulaData = document.createElement("td");
  celulaData.textContent = formatarData(gasto.data).slice(0, 5);

  const celulaDesc = document.createElement("td");
  celulaDesc.className = "celula-desc";
  const titulo = document.createElement("strong");
  titulo.textContent = gasto.descricao || gasto.categoria;
  const categoria = document.createElement("small");
  categoria.textContent = gasto.categoria;
  celulaDesc.appendChild(titulo);
  celulaDesc.appendChild(categoria);

  const celulaValor = document.createElement("td");
  celulaValor.className = "celula-valor";
  celulaValor.textContent = formatarMoeda(Number(gasto.valor) || 0);

  const celulaAcoes = document.createElement("td");
  celulaAcoes.className = "acoes";

  const editar = document.createElement("a");
  editar.className = "acao editar";
  editar.href = "#/editar/" + encodeURIComponent(gasto.id);
  editar.setAttribute("aria-label", "Editar gasto");
  editar.title = "Editar";
  editar.textContent = "✎";

  const excluir = document.createElement("button");
  excluir.type = "button";
  excluir.className = "acao excluir";
  excluir.setAttribute("aria-label", "Excluir gasto");
  excluir.title = "Excluir";
  excluir.textContent = "×";
  excluir.addEventListener("click", function () {
    if (window.confirm("Deseja remover este gasto?")) {
      removerGasto(gasto.id);
      renderizar();
    }
  });

  celulaAcoes.appendChild(editar);
  celulaAcoes.appendChild(excluir);

  linha.appendChild(celulaData);
  linha.appendChild(celulaDesc);
  linha.appendChild(celulaValor);
  linha.appendChild(celulaAcoes);
  return linha;
}

function renderizar() {
  const prefixo = prefixoDoMes();
  const gastos = lerGastos()
    .filter(function (gasto) {
      return typeof gasto.data === "string" && gasto.data.indexOf(prefixo) === 0;
    })
    .sort(function (a, b) {
      if (a.data !== b.data) {
        return a.data < b.data ? 1 : -1;
      }
      return a.criadoEm < b.criadoEm ? 1 : -1;
    });

  tituloMes.textContent = nomeDoMes();
  listaGastos.innerHTML = "";

  let total = 0;
  gastos.forEach(function (gasto) {
    total += Number(gasto.valor) || 0;
    listaGastos.appendChild(criarLinha(gasto));
  });

  totalMes.textContent = formatarMoeda(total);

  const vazio = gastos.length === 0;
  mensagemVazia.style.display = vazio ? "block" : "none";
  tabelaGastos.style.display = vazio ? "none" : "table";
}

function mudarMes(delta) {
  const data = new Date(periodo.ano, periodo.mes + delta, 1);
  periodo = { ano: data.getFullYear(), mes: data.getMonth() };
  renderizar();
}

document.getElementById("mes-anterior").addEventListener("click", function () {
  mudarMes(-1);
});

document.getElementById("mes-proximo").addEventListener("click", function () {
  mudarMes(1);
});

function atualizarCampoValor() {
  campoValor.value = formatarMoeda(centavos / 100);
}

campoValor.addEventListener("input", function () {
  const digitos = campoValor.value.replace(/\D/g, "").slice(0, 11);
  centavos = parseInt(digitos || "0", 10);
  atualizarCampoValor();
});

campoValor.addEventListener("focus", function () {
  window.setTimeout(function () {
    const fim = campoValor.value.length;
    campoValor.setSelectionRange(fim, fim);
  }, 0);
});

function mostrarErro(nome, mensagem) {
  document.getElementById("erro-" + nome).textContent = mensagem;
  document.getElementById("campo-" + nome).classList.toggle("invalido", mensagem !== "");
}

function limparErros() {
  ["categoria", "valor", "data", "descricao"].forEach(function (nome) {
    mostrarErro(nome, "");
  });
}

function validar() {
  limparErros();
  let valido = true;

  if (!campoCategoria.value) {
    mostrarErro("categoria", "Selecione uma categoria.");
    valido = false;
  }

  if (centavos <= 0) {
    mostrarErro("valor", "Informe um valor maior que zero.");
    valido = false;
  }

  if (!campoData.value) {
    mostrarErro("data", "Informe a data do gasto.");
    valido = false;
  } else if (isNaN(new Date(campoData.value + "T00:00:00").getTime())) {
    mostrarErro("data", "Data inválida.");
    valido = false;
  }

  if (campoDescricao.value.trim().length > 60) {
    mostrarErro("descricao", "A descrição deve ter no máximo 60 caracteres.");
    valido = false;
  }

  return valido;
}

function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visivel");
}

function esconderAviso() {
  aviso.classList.remove("visivel");
}

["input", "change"].forEach(function (evento) {
  formulario.addEventListener(evento, function (e) {
    const nome = e.target.name;
    if (nome) {
      mostrarErro(nome, "");
    }
  });
});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (!validar()) {
    const primeiroInvalido = document.querySelector(".campo.invalido input, .campo.invalido select");
    if (primeiroInvalido) {
      primeiroInvalido.focus();
    }
    return;
  }

  const dados = {
    categoria: campoCategoria.value,
    valor: centavos / 100,
    data: campoData.value,
    descricao: campoDescricao.value.trim()
  };

  if (gastoEdicao) {
    atualizarGasto(gastoEdicao.id, dados);
    mostrarAviso("Gasto atualizado com sucesso!");
  } else {
    adicionarGasto(dados);
    mostrarAviso("Gasto salvo com sucesso!");
  }

  botaoSalvar.disabled = true;

  const partes = campoData.value.split("-");
  periodo = { ano: Number(partes[0]), mes: Number(partes[1]) - 1 };

  temporizador = window.setTimeout(function () {
    window.location.hash = "#/";
  }, 900);
});

function abrirLista() {
  window.clearTimeout(temporizador);
  esconderAviso();
  telaForm.hidden = true;
  telaLista.hidden = false;
  cabecalhoLista.hidden = false;
  document.title = "FINANÇAS+ - Gastos do mês";
  renderizar();
  window.scrollTo(0, 0);
}

function abrirFormulario(gasto) {
  window.clearTimeout(temporizador);
  esconderAviso();
  gastoEdicao = gasto;
  limparErros();

  tituloForm.textContent = gasto ? "Editar gasto" : "Adicionar gasto";
  document.title = "FINANÇAS+ - " + tituloForm.textContent;

  campoCategoria.selectedIndex = 0;
  centavos = 0;
  campoData.value = hojeISO();
  campoDescricao.value = "";

  if (gasto) {
    campoCategoria.value = gasto.categoria;
    centavos = Math.round(Number(gasto.valor) * 100);
    campoData.value = gasto.data;
    campoDescricao.value = gasto.descricao || "";
  }

  atualizarCampoValor();
  botaoSalvar.disabled = false;
  telaLista.hidden = true;
  cabecalhoLista.hidden = true;
  telaForm.hidden = false;
  window.scrollTo(0, 0);
}

function rotear() {
  const hash = window.location.hash;
  const edicao = /^#\/editar\/(.+)$/.exec(hash);

  if (hash === "#/adicionar") {
    abrirFormulario(null);
  } else if (edicao) {
    const gasto = buscarGasto(decodeURIComponent(edicao[1]));
    if (gasto) {
      abrirFormulario(gasto);
    } else {
      window.location.hash = "#/";
    }
  } else {
    abrirLista();
  }
}

window.addEventListener("hashchange", rotear);
rotear();
