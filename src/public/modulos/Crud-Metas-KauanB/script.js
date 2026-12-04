const goalsContainer = document.getElementById("goals");
const modal = document.getElementById("modal");
const openModalButton = document.getElementById("open-modal");
const closeModalButton = document.getElementById("close-modal");
const goalForm = document.getElementById("goal-form");
const toast = document.getElementById("toast");

const goals = [
  { name: "Reserva de emergência", saved: 6500, target: 10000, deadline: "2026-12" },
  { name: "Viagem dos sonhos", saved: 2750, target: 5000, deadline: "2027-07" },
  { name: "Comprar notebook", saved: 1800, target: 6000, deadline: "2027-03" }
];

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
        <button class="details-button" type="button">Detalhes ›</button>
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

    card.querySelector(".details-button").addEventListener("click", () => {
      const remaining = Math.max(0, goal.target - goal.saved);
      showToast(`${goal.name}: faltam R$ ${formatMoney(remaining)} para alcançar sua meta.`);
    });

    goalsContainer.appendChild(card);
  });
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

  goals.push({ name, saved, target, deadline });
  renderGoals();
  goalForm.reset();
  document.getElementById("goal-saved").value = "0";
  closeModal();
  showToast("Nova meta adicionada!");
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", (event) => {
    event.preventDefault();
    if (!item.classList.contains("active")) {
      showToast(`${item.querySelector("span").textContent}: esta tela pode ser conectada depois.`);
    }
  });
});

renderGoals();
