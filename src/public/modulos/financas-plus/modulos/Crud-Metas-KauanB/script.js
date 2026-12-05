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
    indice, // posição na lista salva (usada para excluir)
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
          <button class="details-button" type="button">Detalhes ›</button>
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

    card.querySelector(".details-button:not(.delete-button)").addEventListener("click", () => {
      const remaining = Math.max(0, goal.target - goal.saved);
      showToast(`${goal.name}: faltam R$ ${formatMoney(remaining)} para alcançar sua meta.`);
    });

    goalsContainer.appendChild(card);
  });
}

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
