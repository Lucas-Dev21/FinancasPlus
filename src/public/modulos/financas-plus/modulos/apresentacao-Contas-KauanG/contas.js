// As contas ficam salvas no localStorage (igual às outras telas).
// Formato salvo: { id, nome, valor (número), data ("AAAA-MM-DD"), status ("pendente" | "paga") }
const CHAVE_CONTAS = chaveDoUsuario("contas"); // separado por usuário
const CHAVE_STATUS = "contas-status"; // usada pela versão antiga (com contas.json); só é lida para migrar
const URL_FERIADOS = "https://brasilapi.com.br/api/feriados/v1/";

// Dados de exemplo: gravados na primeira vez que a tela é aberta
const CONTAS_EXEMPLO = [
  { id: 1, nome: "Conta de luz", valor: "180,00 R$", vencimento: "05/11/2026", status: "pendente" },
  { id: 2, nome: "Internet", valor: "99,00 R$", vencimento: "10/11/2026", status: "pendente" },
  { id: 3, nome: "Água", valor: "85,50 R$", vencimento: "12/11/2026", status: "pendente" },
  { id: 4, nome: "Cartão de Crédito", valor: "480,00 R$", vencimento: "15/11/2026", status: "pendente" },
  { id: 5, nome: "Aluguel", valor: "1.200,00 R$", vencimento: "05/12/2026", status: "pendente" },
  { id: 6, nome: "Condomínio", valor: "450,00 R$", vencimento: "28/10/2026", status: "pendente" },
  { id: 7, nome: "Plano de saúde", valor: "320,00 R$", vencimento: "25/10/2026", status: "paga" },
  { id: 8, nome: "Streaming", valor: "39,90 R$", vencimento: "08/11/2026", status: "paga" }
];

const listaContas = document.getElementById("lista-contas");
const mensagemVazia = document.getElementById("mensagem-vazia");
const totalPendente = document.getElementById("total-pendente");
const barra = document.getElementById("barra");
const resumoTexto = document.getElementById("resumo-texto");
const campoBusca = document.getElementById("busca");
const campoOrdem = document.getElementById("ordem");
const botoesFiltro = document.querySelectorAll(".filtro");
const relogio = document.getElementById("relogio");
const aviso = document.getElementById("aviso");
const telaLista = document.getElementById("tela-lista");
const telaForm = document.getElementById("tela-form");
const cabecalhoLista = document.getElementById("cabecalho-lista");
const formulario = document.getElementById("form-conta");
const tituloForm = document.getElementById("titulo");
const campoNome = document.getElementById("nome");
const campoValor = document.getElementById("valor");
const campoData = document.getElementById("data");
const campoStatus = document.getElementById("status");
const botaoSalvar = document.getElementById("botao-salvar");

let contas = [];
let feriados = {};
let filtroAtual = "todas";
let temporizadorAviso = null;
let contaEdicao = null;
let centavos = 0;
let temporizadorForm = null;

/* ---------- Utilitários ---------- */

function converterValor(texto) {
  const limpo = String(texto).replace(/[^\d,]/g, "").replace(",", ".");
  return Number(limpo) || 0;
}

function converterData(texto) {
  const p = texto.split("/");
  return p[2] + "-" + p[1] + "-" + p[0];
}

function formatarMoeda(numero) {
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return agora.getFullYear() + "-" + mes + "-" + dia;
}

function diasAte(iso) {
  const alvo = new Date(iso + "T00:00:00");
  const hoje = new Date(hojeISO() + "T00:00:00");
  return Math.round((alvo - hoje) / 86400000);
}

function fimDeSemana(iso) {
  const dia = new Date(iso + "T00:00:00").getDay();
  return dia === 0 || dia === 6;
}

/* ---------- Dados (Local Storage) ---------- */

function lerStatusSalvos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_STATUS));
    return dados && typeof dados === "object" ? dados : {};
  } catch (erro) {
    return {};
  }
}

function lerContasSalvas() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CONTAS));
    return Array.isArray(dados) ? dados : null;
  } catch (erro) {
    return null;
  }
}

function salvarContas() {
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas));
}

// Converte os exemplos ("180,00 R$", "05/11/2026") para o formato salvo
function prepararContas(lista) {
  const salvos = lerStatusSalvos();
  return lista.map(function (c) {
    return {
      id: c.id,
      nome: c.nome,
      valor: converterValor(c.valor),
      data: converterData(c.vencimento),
      status: salvos[c.id] || c.status
    };
  });
}

// Continua async para facilitar a troca por uma chamada ao banco (fetch) no futuro
async function carregarContas() {
  const salvas = lerContasSalvas();
  if (salvas) {
    return salvas;
  }

  // Primeira vez: grava os exemplos (aproveitando status marcados na versão antiga)
  const iniciais = prepararContas(CONTAS_EXEMPLO);
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify(iniciais));
  localStorage.removeItem(CHAVE_STATUS);
  return iniciais;
}

async function carregarFeriados() {
  const anos = [];
  contas.forEach(function (c) {
    const ano = c.data.slice(0, 4);
    if (anos.indexOf(ano) === -1) {
      anos.push(ano);
    }
  });
  for (const ano of anos) {
    try {
      const resposta = await fetch(URL_FERIADOS + ano);
      if (!resposta.ok) {
        continue;
      }
      const lista = await resposta.json();
      lista.forEach(function (f) {
        feriados[f.date] = f.name;
      });
    } catch (erro) {
      // Sem internet: a tela continua funcionando sem os avisos de feriado
    }
  }
}

/* ---------- Regras de exibição ---------- */

function ordenar(lista) {
  const criterio = campoOrdem.value;
  return lista.slice().sort(function (a, b) {
    if (criterio === "data-desc") {
      return a.data < b.data ? 1 : a.data > b.data ? -1 : 0;
    }
    if (criterio === "valor-desc") {
      return b.valor - a.valor;
    }
    if (criterio === "valor-asc") {
      return a.valor - b.valor;
    }
    if (criterio === "nome") {
      return a.nome.localeCompare(b.nome, "pt-BR");
    }
    return a.data < b.data ? -1 : a.data > b.data ? 1 : 0;
  });
}

function idsProximasDoVencimento() {
  return contas
    .filter(function (c) {
      return c.status === "pendente" && diasAte(c.data) >= 0;
    })
    .sort(function (a, b) {
      return a.data < b.data ? -1 : 1;
    })
    .slice(0, 2)
    .map(function (c) {
      return c.id;
    });
}

function textoDoPrazo(conta) {
  const dias = diasAte(conta.data);
  if (conta.status === "paga") {
    return "";
  }
  if (dias < 0) {
    return "Atrasada há " + Math.abs(dias) + (Math.abs(dias) === 1 ? " dia" : " dias");
  }
  if (dias === 0) {
    return "Vence hoje";
  }
  if (dias === 1) {
    return "Vence amanhã";
  }
  return "Vence em " + dias + " dias";
}

function textoDoAlerta(conta) {
  if (conta.status === "paga") {
    return "";
  }
  if (feriados[conta.data]) {
    return "Feriado: " + feriados[conta.data];
  }
  if (fimDeSemana(conta.data)) {
    return "Vence em fim de semana";
  }
  return "";
}

/* ---------- Montagem dinâmica da tela (DOM) ---------- */

function criarCard(conta, proximas) {
  const item = document.createElement("li");
  const atrasada = conta.status === "pendente" && diasAte(conta.data) < 0;
  item.className = "card" + (conta.status === "paga" ? " paga" : "") + (atrasada ? " atrasada" : "") +
    (proximas.indexOf(conta.id) !== -1 ? " proxima" : "");

  const etiqueta = document.createElement("span");
  if (atrasada) {
    etiqueta.className = "etiqueta vermelha";
    etiqueta.textContent = "Vencida";
  } else if (proximas.indexOf(conta.id) !== -1) {
    etiqueta.className = "etiqueta";
    etiqueta.textContent = "Próxima do vencimento";
  }

  const linhaTopo = document.createElement("div");
  linhaTopo.className = "card-topo";
  const nome = document.createElement("strong");
  nome.className = "card-nome";
  nome.textContent = conta.nome;
  const status = document.createElement("span");
  status.className = "status " + conta.status;
  status.textContent = conta.status === "paga" ? "Paga" : "Pendente";
  const acoes = document.createElement("span");
  acoes.className = "card-acoes";
  const editar = document.createElement("a");
  editar.className = "acao";
  editar.href = "#/editar/" + encodeURIComponent(conta.id);
  editar.setAttribute("aria-label", "Editar " + conta.nome);
  editar.textContent = "✎";
  const excluir = document.createElement("button");
  excluir.type = "button";
  excluir.className = "acao excluir";
  excluir.setAttribute("aria-label", "Excluir " + conta.nome);
  excluir.textContent = "×";
  excluir.addEventListener("click", function () {
    excluirConta(conta.id);
  });
  acoes.appendChild(editar);
  acoes.appendChild(excluir);

  linhaTopo.appendChild(nome);
  linhaTopo.appendChild(status);
  linhaTopo.appendChild(acoes);

  const detalhe = document.createElement("small");
  detalhe.className = "card-detalhe";
  const partes = conta.data.split("-");
  const anoAtual = String(new Date().getFullYear());
  const dataCurta = partes[2] + "/" + partes[1] + (partes[0] === anoAtual ? "" : "/" + partes[0]);
  detalhe.textContent = formatarMoeda(conta.valor) + " · Vence em " + dataCurta;

  const rodape = document.createElement("div");
  rodape.className = "card-rodape";
  const notas = document.createElement("div");
  notas.className = "card-notas";
  [textoDoPrazo(conta), textoDoAlerta(conta)].forEach(function (t) {
    if (t) {
      const p = document.createElement("span");
      p.textContent = t;
      notas.appendChild(p);
    }
  });

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao-pagar";
  botao.textContent = conta.status === "paga" ? "Desfazer" : "Marcar como paga";
  botao.addEventListener("click", function () {
    alternarStatus(conta.id);
  });

  rodape.appendChild(notas);
  rodape.appendChild(botao);

  if (etiqueta.textContent) {
    item.appendChild(etiqueta);
  }
  item.appendChild(linhaTopo);
  item.appendChild(detalhe);
  item.appendChild(rodape);
  return item;
}

function atualizarResumo() {
  const pendentes = contas.filter(function (c) {
    return c.status === "pendente";
  });
  const total = pendentes.reduce(function (soma, c) {
    return soma + c.valor;
  }, 0);
  const geral = contas.reduce(function (soma, c) {
    return soma + c.valor;
  }, 0);
  const pagas = contas.length - pendentes.length;

  totalPendente.textContent = formatarMoeda(total);
  resumoTexto.textContent = pagas + " de " + contas.length + " contas pagas";
  barra.style.width = (geral > 0 ? ((geral - total) / geral) * 100 : 0) + "%";
}

function renderizar() {
  const busca = campoBusca.value.trim().toLowerCase();
  const filtradas = contas.filter(function (c) {
    const okStatus = filtroAtual === "todas" || c.status === filtroAtual;
    const okBusca = c.nome.toLowerCase().indexOf(busca) !== -1;
    return okStatus && okBusca;
  });

  const proximas = idsProximasDoVencimento();
  listaContas.innerHTML = "";
  ordenar(filtradas).forEach(function (c) {
    listaContas.appendChild(criarCard(c, proximas));
  });

  mensagemVazia.hidden = filtradas.length !== 0;
  atualizarResumo();
}

/* ---------- Interações do usuário ---------- */

function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  window.clearTimeout(temporizadorAviso);
  temporizadorAviso = window.setTimeout(function () {
    aviso.classList.remove("visivel");
  }, 1800);
}

/* ---------- Criar, editar e excluir contas ---------- */

function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function buscarConta(id) {
  return contas.find(function (c) {
    return String(c.id) === String(id);
  }) || null;
}

function excluirConta(id) {
  const conta = buscarConta(id);
  if (!conta || !window.confirm('Deseja excluir a conta "' + conta.nome + '"?')) {
    return;
  }
  contas = contas.filter(function (c) {
    return String(c.id) !== String(id);
  });
  salvarContas();
  renderizar();
  mostrarAviso("Conta excluída.");
}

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
  ["nome", "valor", "data", "status"].forEach(function (nome) {
    mostrarErro(nome, "");
  });
}

function validar() {
  limparErros();
  let valido = true;

  if (!campoNome.value.trim()) {
    mostrarErro("nome", "Informe o nome da conta.");
    valido = false;
  }
  if (centavos <= 0) {
    mostrarErro("valor", "Informe um valor maior que zero.");
    valido = false;
  }
  if (!campoData.value || isNaN(new Date(campoData.value + "T00:00:00").getTime())) {
    mostrarErro("data", "Informe a data de vencimento.");
    valido = false;
  }
  return valido;
}

["input", "change"].forEach(function (evento) {
  formulario.addEventListener(evento, function (e) {
    if (e.target.name) {
      mostrarErro(e.target.name, "");
    }
  });
});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (!validar()) {
    const primeiro = document.querySelector(".campo.invalido input, .campo.invalido select");
    if (primeiro) {
      primeiro.focus();
    }
    return;
  }

  const dados = {
    nome: campoNome.value.trim(),
    valor: centavos / 100,
    data: campoData.value,
    status: campoStatus.value
  };

  if (contaEdicao) {
    Object.assign(contaEdicao, dados);
    mostrarAviso("Conta atualizada com sucesso!");
  } else {
    contas.push(Object.assign({ id: novoId() }, dados));
    mostrarAviso("Conta salva com sucesso!");
  }
  salvarContas();
  botaoSalvar.disabled = true;

  // Pode ter entrado um ano novo: busca os feriados dele (sem travar a tela)
  carregarFeriados().then(renderizar);

  temporizadorForm = window.setTimeout(function () {
    window.location.hash = "#/";
  }, 900);
});

function abrirLista() {
  window.clearTimeout(temporizadorForm);
  telaForm.hidden = true;
  telaLista.hidden = false;
  cabecalhoLista.hidden = false;
  document.title = "FINANÇAS+ - Contas e vencimentos";
  renderizar();
  window.scrollTo(0, 0);
}

function abrirFormulario(conta) {
  window.clearTimeout(temporizadorForm);
  contaEdicao = conta;
  limparErros();

  tituloForm.textContent = conta ? "Editar conta" : "Adicionar conta";
  document.title = "FINANÇAS+ - " + tituloForm.textContent;

  campoNome.value = conta ? conta.nome : "";
  centavos = conta ? Math.round(Number(conta.valor) * 100) : 0;
  campoData.value = conta ? conta.data : hojeISO();
  campoStatus.value = conta ? conta.status : "pendente";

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
    const conta = buscarConta(decodeURIComponent(edicao[1]));
    if (conta) {
      abrirFormulario(conta);
    } else {
      window.location.hash = "#/";
    }
  } else {
    abrirLista();
  }
}

window.addEventListener("hashchange", rotear);

function alternarStatus(id) {
  const conta = contas.find(function (c) {
    return c.id === id;
  });
  if (!conta) {
    return;
  }
  conta.status = conta.status === "paga" ? "pendente" : "paga";
  salvarContas();
  mostrarAviso(conta.status === "paga" ? "Conta marcada como paga!" : "Conta voltou para pendente.");
  renderizar();
}

botoesFiltro.forEach(function (botao) {
  botao.addEventListener("click", function () {
    filtroAtual = botao.dataset.filtro;
    botoesFiltro.forEach(function (b) {
      b.classList.toggle("ativo", b === botao);
    });
    renderizar();
  });
});

campoBusca.addEventListener("input", renderizar);
campoOrdem.addEventListener("change", renderizar);

function atualizarRelogio() {
  relogio.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/* ---------- Inicialização (onload) ---------- */

window.addEventListener("DOMContentLoaded", async function () {
  atualizarRelogio();
  window.setInterval(function () {
    atualizarRelogio();
    renderizar();
  }, 60000);

  contas = await carregarContas();
  rotear();

  await carregarFeriados();
  renderizar();
});
