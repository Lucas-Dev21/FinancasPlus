const goalsContainer = document.getElementById("goals");
const modal = document.getElementById("modal");
const openModalButton = document.getElementById("open-modal");
const closeModalButton = document.getElementById("close-modal");
const goalForm = document.getElementById("goal-form");
const toast = document.getElementById("toast");

// As metas ficam no localStorage, na mesma chave e formato da tela "Suas metas"
// (Apresentacao-Metas-Maria): { id, nome, valorAcumulado, valorDesejado, prazo: "AAAA-MM-DD" }
const CHAVE_METAS = chaveDoUsuario("metas"); // separado por usuário

function lerMetas() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_METAS));
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    return [];
  }
}

function salvarMetas(lista) {
  localStorage.setItem(CHAVE_METAS, JSON.stringify(lista));
}

// Formato salvo -> formato usado nesta tela
function paraGoal(meta, indice) {
  return {
    indice, // posição na lista salva (usada para excluir e guardar dinheiro)
    name: (meta && meta.nome) || "Meta sem nome",
    saved: Number(meta && meta.valorAcumulado) || 0,
    target: Number(meta && meta.valorDesejado) || 0,
    deadline: meta && typeof meta.prazo === "string" ? meta.prazo.slice(0, 7) : ""
  };
}

// Formato desta tela -> formato salvo
function paraMeta(goal) {
  return {
    id: "meta-" + Date.now().toString(36),
    nome: goal.name,
    valorAcumulado: goal.saved,
    valorDesejado: goal.target,
    prazo: goal.deadline ? goal.deadline + "-01" : ""
  };
}

let goals = lerMetas().map(paraGoal);

function formatMoney(value) {
  return Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function formatDeadline(value) {
  if (!value) return "Sem prazo";
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  const monthName = date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  return `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)}/${year}`;
}

function renderGoals() {
  goalsContainer.innerHTML = "";

  if (goals.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "vazio";
    vazio.textContent = "Você ainda não tem metas. Crie a primeira!";
    goalsContainer.appendChild(vazio);
    return;
  }

  goals.forEach((goal, index) => {
    const percentage = goal.target > 0
      ? Math.min(100, Math.round((goal.saved / goal.target) * 100))
      : 0;

    const card = document.createElement("article");
    card.className = "goal-card";
    card.innerHTML = `
      <div class="goal-heading"><h2></h2></div>
      <p class="amount"></p>
      <div class="progress-row">
        <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100">
          <span class="progress-fill"></span>
        </div>
        <span class="percentage"></span>
      </div>
      <div class="goal-footer">
        <span class="deadline"></span>
        <span class="goal-acoes">
          <button class="details-button delete-button" type="button">Excluir</button>
          <button class="details-button guardar-button" type="button">Guardar dinheiro</button>
        </span>
      </div>
    `;

    card.querySelector("h2").textContent = goal.name;
    card.querySelector(".amount").textContent =
      `R$ ${formatMoney(goal.saved)} de R$ ${formatMoney(goal.target)}`;
    card.querySelector(".progress-track").setAttribute("aria-label", goal.name);
    card.querySelector(".progress-track").setAttribute("aria-valuenow", percentage);
    card.querySelector(".progress-fill").style.width = `${percentage}%`;
    card.querySelector(".percentage").textContent = `${percentage}%`;
    card.querySelector(".deadline").textContent = `Prazo: ${formatDeadline(goal.deadline)}`;

    card.querySelector(".delete-button").setAttribute("aria-label", `Excluir a meta ${goal.name}`);
    card.querySelector(".delete-button").addEventListener("click", () => excluirMeta(goal));

    card.querySelector(".guardar-button").addEventListener("click", () => abrirDeposito(goal.indice));

    goalsContainer.appendChild(card);
  });
}

/* ---------- Guardar dinheiro (depósitos na meta) ---------- */
// Cada meta guarda a lista "depositos": [{ id, valor, data "AAAA-MM-DD" }].
// O valorAcumulado = valor inicial da meta + soma dos depósitos.
const modalDeposito = document.getElementById("modal-deposito");
let metaDoDeposito = null; // posição da meta na lista salva

const arredondar = (n) => Math.round(n * 100) / 100;

function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatarData(iso) {
  const [a, m, d] = String(iso).split("-");
  return `${d}/${m}/${a}`;
}

function atualizarListaDeMetas() {
  goals = lerMetas().map(paraGoal);
  renderGoals();
}

function renderDeposito() {
  const meta = lerMetas()[metaDoDeposito];
  if (!meta) return;
  const falta = Math.max(0, (Number(meta.valorDesejado) || 0) - (Number(meta.valorAcumulado) || 0));
  document.getElementById("deposito-titulo").textContent = meta.nome;
  document.getElementById("deposito-info").textContent =
    `Guardado: R$ ${formatMoney(meta.valorAcumulado || 0)} de R$ ${formatMoney(meta.valorDesejado || 0)} · faltam R$ ${formatMoney(falta)}`;

  const lista = document.getElementById("deposito-historico");
  lista.replaceChildren();
  const depositos = (Array.isArray(meta.depositos) ? meta.depositos : [])
    .slice()
    .sort((a, b) => String(b.data).localeCompare(String(a.data)));

  if (!depositos.length) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = "Nenhum valor registrado ainda.";
    lista.appendChild(vazio);
    return;
  }

  depositos.forEach((dep) => {
    const li = document.createElement("li");
    const texto = document.createElement("span");
    texto.textContent = `${formatarData(dep.data)} — R$ ${formatMoney(dep.valor)}`;
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "details-button delete-button";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover depósito de ${formatarData(dep.data)}`);
    remover.addEventListener("click", () => removerDeposito(dep.id));
    li.append(texto, remover);
    lista.appendChild(li);
  });
}

function abrirDeposito(indice) {
  metaDoDeposito = indice;
  document.getElementById("deposito-form").reset();
  document.getElementById("deposito-data").value = hojeISO();
  document.getElementById("deposito-data").max = hojeISO();
  document.getElementById("deposito-erro").textContent = "";
  renderDeposito();
  modalDeposito.classList.add("open");
  modalDeposito.setAttribute("aria-hidden", "false");
  document.getElementById("deposito-valor").focus();
}

function fecharDeposito() {
  modalDeposito.classList.remove("open");
  modalDeposito.setAttribute("aria-hidden", "true");
  metaDoDeposito = null;
}

function registrarDeposito(event) {
  event.preventDefault();
  const erro = document.getElementById("deposito-erro");
  const valor = arredondar(Number(document.getElementById("deposito-valor").value));
  const data = document.getElementById("deposito-data").value;

  const lista = lerMetas();
  const meta = lista[metaDoDeposito];
  if (!meta) return;

  const acumulado = Number(meta.valorAcumulado) || 0;
  const desejado = Number(meta.valorDesejado) || 0;

  if (!(valor > 0)) { erro.textContent = "Informe um valor maior que zero."; return; }
  if (!data) { erro.textContent = "Informe a data."; return; }
  if (data > hojeISO()) { erro.textContent = "A data não pode ser no futuro."; return; }
  if (desejado > 0 && acumulado + valor > desejado + 0.001) {
    erro.textContent = `Esse valor passa da meta. Faltam R$ ${formatMoney(Math.max(0, desejado - acumulado))}.`;
    return;
  }

  meta.depositos = Array.isArray(meta.depositos) ? meta.depositos : [];
  meta.depositos.push({ id: "dep-" + Date.now().toString(36), valor, data });
  meta.valorAcumulado = arredondar(acumulado + valor);
  salvarMetas(lista);

  document.getElementById("deposito-form").reset();
  document.getElementById("deposito-data").value = hojeISO();
  erro.textContent = "";
  renderDeposito();
  atualizarListaDeMetas();
  showToast(meta.valorAcumulado >= desejado && desejado > 0 ? "Parabéns, meta alcançada! 🎉" : "Valor registrado!");
}

function removerDeposito(idDeposito) {
  if (!confirm("Deseja remover este valor da meta?")) return;
  const lista = lerMetas();
  const meta = lista[metaDoDeposito];
  if (!meta || !Array.isArray(meta.depositos)) return;
  const dep = meta.depositos.find((d) => d.id === idDeposito);
  if (!dep) return;
  meta.depositos = meta.depositos.filter((d) => d.id !== idDeposito);
  meta.valorAcumulado = Math.max(0, arredondar((Number(meta.valorAcumulado) || 0) - dep.valor));
  salvarMetas(lista);
  renderDeposito();
  atualizarListaDeMetas();
  showToast("Valor removido.");
}

document.getElementById("deposito-form").addEventListener("submit", registrarDeposito);
document.getElementById("fechar-deposito").addEventListener("click", fecharDeposito);
modalDeposito.addEventListener("click", (e) => { if (e.target === modalDeposito) fecharDeposito(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalDeposito.classList.contains("open")) fecharDeposito();
});

function excluirMeta(goal) {
  if (!confirm(`Deseja excluir a meta "${goal.name}"?`)) return;
  const lista = lerMetas();
  lista.splice(goal.indice, 1);
  salvarMetas(lista);
  goals = lista.map(paraGoal);
  renderGoals();
  showToast("Meta excluída.");
}

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("goal-name").focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  openModalButton.focus();
}

let toastTimeout;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 3200);
}

openModalButton.addEventListener("click", openModal);
closeModalButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});

goalForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("goal-name").value.trim();
  const target = Number(document.getElementById("goal-target").value);
  const saved = Number(document.getElementById("goal-saved").value);
  const deadline = document.getElementById("goal-deadline").value;

  if (!name || target <= 0 || saved < 0 || !deadline) {
    showToast("Confira os dados da meta e tente novamente.");
    return;
  }

  if (saved > target) {
    showToast("O valor guardado não pode ser maior que o valor da meta.");
    return;
  }

  const lista = lerMetas();
  lista.push(paraMeta({ name, saved, target, deadline }));
  salvarMetas(lista);
  goals = lista.map(paraGoal);
  renderGoals();
  goalForm.reset();
  document.getElementById("goal-saved").value = "0";
  closeModal();
  showToast("Nova meta adicionada!");
});

renderGoals();
