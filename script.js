const planMode = document.querySelector("#plan-mode");
const planView = document.querySelector("#plan-view");
const planGroups = {
  base: document.querySelector("#planos-base"),
  personal: document.querySelector("#planos-personal"),
};
const modeNames = {
  base: "Base Essentielle",
  personal: "Aulas personalizadas",
};

function showPlans(mode) {
  planMode.value = mode;
  for (const [key, group] of Object.entries(planGroups)) {
    group.dataset.active = String(key === mode);
  }
}

function modeFromHash() {
  return Object.keys(planGroups).find(mode => location.hash === "#planos-" + mode);
}

showPlans(modeFromHash() || "base");
planView.hidden = false;
planMode.addEventListener("change", () => {
  showPlans(planMode.value);
  if (modeFromHash()) history.replaceState(history.state, "", "#planos-" + planMode.value);
});
for (const link of document.querySelectorAll("[data-show-plan]")) {
  link.addEventListener("click", () => showPlans(link.dataset.showPlan));
}
window.addEventListener("hashchange", () => {
  const mode = modeFromHash();
  if (mode && mode !== planMode.value) {
    showPlans(mode);
    planGroups[mode].scrollIntoView();
  }
});

const questions = [
  {
    question: "Comment vous appelez-vous ?",
    before: "Use ",
    phrase: "Je m’appelle",
    after: " antes do seu nome.",
    example: "Je m’appelle Léa.",
  },
  {
    question: "Qu’est-ce que vous prenez ?",
    before: "Em um café, comece o pedido com ",
    phrase: "Je voudrais",
    after: " e diga o que quer beber.",
    example: "Je voudrais un café, s’il vous plaît.",
  },
  {
    question: "Où est la gare ?",
    before: "Você pode começar com ",
    phrase: "Elle est",
    after: " e indicar a direção ou um ponto de referência.",
    example: "Elle est au bout de cette rue.",
  },
];
const question = document.querySelector("#exercise-question");
const exerciseProgress = document.querySelector("#exercise-progress");
const hint = document.querySelector("#exercise-hint");
const example = document.querySelector("#exercise-example");
const hintText = document.querySelector("#hint-text");
const exampleText = document.querySelector("#example-text");
const back = document.querySelector("#exercise-back");
const next = document.querySelector("#exercise-next");
let questionIndex = 0;

function showQuestion(index) {
  questionIndex = index;
  const item = questions[index];
  const phrase = document.createElement("em");
  phrase.lang = "fr";
  phrase.textContent = item.phrase;

  question.textContent = item.question;
  exerciseProgress.textContent = "Exercício guiado · Pergunta " + (index + 1) + " de " + questions.length;
  hintText.replaceChildren(item.before, phrase, item.after);
  exampleText.textContent = item.example;
  hint.open = false;
  example.open = false;
  back.hidden = index === 0;
  next.textContent = index === questions.length - 1 ? "Recomeçar" : "Próxima pergunta";
  question.focus({ preventScroll: true });
}

back.addEventListener("click", () => showQuestion(questionIndex - 1));
next.addEventListener("click", () => showQuestion((questionIndex + 1) % questions.length));
document.querySelector("#exercise-actions").hidden = false;

const interest = document.querySelector("#interest-form");
const interestMode = document.querySelector("#interest-mode");
const planNotice = document.querySelector("#selected-plan");
const planName = document.querySelector("#plan-name");
const formError = document.querySelector("#interest-error");
const preview = document.querySelector("#message-preview");
const messageField = document.querySelector("#message-text");
const copyStatus = document.querySelector("#copy-status");
let selectedPlan = null;

function setInterestPlan(plan) {
  selectedPlan = plan;
  planNotice.hidden = !plan;
  planName.textContent = plan ? "Plano escolhido: " + plan.name : "";
  preview.hidden = true;
}

for (const link of document.querySelectorAll("[data-plan]")) {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    interestMode.value = link.dataset.mode;
    setInterestPlan({ name: link.dataset.plan, mode: link.dataset.mode });
    formError.hidden = true;
    if (location.hash !== link.hash) history.pushState(history.state, "", link.hash);
    document.querySelector("#interesse").scrollIntoView();
    interest.elements.nome.focus({ preventScroll: true });
  });
}

document.querySelector("#clear-plan").addEventListener("click", () => {
  setInterestPlan(null);
  interestMode.focus();
});
interest.addEventListener("input", () => {
  if (selectedPlan && selectedPlan.mode !== interestMode.value) setInterestPlan(null);
  preview.hidden = true;
  formError.hidden = true;
});

interest.addEventListener("submit", event => {
  event.preventDefault();
  const fields = new FormData(interest);
  const name = String(fields.get("nome") || "").trim();
  const goal = String(fields.get("objetivo") || "").trim();
  const mode = interestMode.value;

  if (!name) {
    formError.textContent = "Digite o seu nome para preparar a mensagem.";
    formError.hidden = false;
    interest.elements.nome.focus();
    return;
  }

  const lines = ["Oi, Ísis! Meu nome é " + name + " e tenho interesse nas suas aulas de francês."];
  lines.push(mode ? "Modalidade: " + modeNames[mode] : "Você pode me ajudar a escolher a modalidade?");
  if (selectedPlan) lines.push("Plano: " + selectedPlan.name);
  if (goal) lines.push("Meu objetivo: " + goal);
  lines.push("Você pode me contar quais horários estão disponíveis?");

  messageField.value = lines.join("\n");
  copyStatus.textContent = "Cole a mensagem na conversa para enviar.";
  preview.hidden = false;
  messageField.focus();
});

document.querySelector("#copy-message").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(messageField.value);
    copyStatus.textContent = "Mensagem copiada. Cole o texto na conversa do Instagram.";
  } catch {
    messageField.focus();
    messageField.select();
    copyStatus.textContent = "O texto está selecionado. Use a opção de copiar do seu dispositivo.";
  }
});

interest.hidden = false;
