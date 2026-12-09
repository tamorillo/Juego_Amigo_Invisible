/* ============================================================= */
/* Amigo Invisible Live · app.js                                */
/* Lógica del sorteo, control de pantallas y privacidad.        */
/* ============================================================= */

/* ------------------------------------------------------------- */
/* 0. Referencias al DOM                                          */
/* ------------------------------------------------------------- */
const screens = {
  welcome: document.getElementById("screen-welcome"),
  setup: document.getElementById("screen-setup"),
  select: document.getElementById("screen-select"),
  reveal: document.getElementById("screen-reveal"),
  end: document.getElementById("screen-end"),
};

const welcomeBtn = document.getElementById("welcome-btn");
const participantsInput = document.getElementById("participants");
const setupError = document.getElementById("setup-error");
const startBtn = document.getElementById("start-btn");
const rulesInput = document.getElementById("rules");

const turnSelect = document.getElementById("turn-select");
const revealBtn = document.getElementById("reveal-btn");
const progressText = document.getElementById("progress-text");
const backBtn = document.getElementById("back-btn");
const backConfirm = document.getElementById("back-confirm");
const backConfirmText = document.getElementById("back-confirm-text");
const backConfirmCancel = document.getElementById("back-confirm-cancel");
const backConfirmOk = document.getElementById("back-confirm-ok");
const rulesCard = document.getElementById("rules-card");
const rulesDisplay = document.getElementById("rules-display");

const currentPersonName = document.getElementById("current-person-name");
const blurredName = document.getElementById("blurred-name");
const friendName = document.getElementById("friend-name");
const tapHint = document.getElementById("tap-hint");
const deleteBtn = document.getElementById("delete-btn");
const cancelRevealBtn = document.getElementById("cancel-reveal-btn");

const restartBtn = document.getElementById("restart-btn");

/* ------------------------------------------------------------- */
/* 1. Estado global (SOLO en memoria volátil, sin persistencia)   */
/* ------------------------------------------------------------- */
// Objeto de emparejamientos: { "Juan": "María", "María": "Carlos", ... }
// Usamos Object.create(null) para que nombres como "__proto__" o
// "constructor" se traten como claves normales y no rompan el sorteo.
let assignments = Object.create(null);
// Persona cuyo turno se está mostrando ahora mismo
let currentPerson = null;
// Indica si la persona actual ya tocó para revelar el nombre
let hasRevealed = false;
// Nombres originales, para poder reiniciar con los mismos datos
let allNames = [];
// Normas del juego introducidas por el organizador (opcional)
let gameRules = "";

/* ------------------------------------------------------------- */
/* 2. Navegación entre pantallas                                  */
/* ------------------------------------------------------------- */
function showScreen(name) {
  // Oculta todas las pantallas
  Object.values(screens).forEach((screen) => {
    screen.classList.add("hidden");
    screen.classList.remove("flex", "screen--enter");
  });

  // Muestra la solicitada y lanza la animación de entrada
  const target = screens[name];
  if (!target) return;

  target.classList.remove("hidden");
  target.classList.add("flex");

  // Reinicia la animación (forzando reflow) para que se reproduzca siempre
  void target.offsetWidth;
  target.classList.add("screen--enter");
}

/* ------------------------------------------------------------- */
/* 3. Algoritmo del sorteo (Derangement + Fisher-Yates)          */
/* ------------------------------------------------------------- */

// Devuelve un entero aleatorio en [0, max) usando el generador
// criptográfico del navegador (crypto.getRandomValues), evitando
// el sesgo con rechazo por módulo. Respaldo a Math.random si no existe.
function secureRandomInt(max) {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    // Calculamos el rango válido que es múltiplo exacto de "max"
    // para eliminar el sesgo del módulo (modulo bias).
    const range = 2 ** 32;
    const limit = range - (range % max);
    const buf = new Uint32Array(1);
    let value;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }
  // Respaldo (navegadores muy antiguos)
  return Math.floor(Math.random() * max);
}

// Mezcla un array in-place con Fisher-Yates y devuelve una copia mezclada
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Comprueba que NADIE se regale a sí mismo
function isValidDerangement(names, shuffled) {
  return names.every((name, index) => name !== shuffled[index]);
}

// Genera un derangement válido; reintenta mezclando hasta lograrlo
function createAssignments(names) {
  // Caso práctico: con menos de 2 personas no hay derangement posible,
  // pero la validación previa ya exige 3+ participantes.
  const maxAttempts = 1000;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const shuffled = shuffle(names);
    if (isValidDerangement(names, shuffled)) {
      // Construimos el objeto { participante: destinatario }
      const result = Object.create(null);
      names.forEach((name, i) => {
        result[name] = shuffled[i];
      });
      return result;
    }
  }

  // Salvaguarda: derangement directo por rotación (nunca se autoasigna)
  const rotated = Object.create(null);
  names.forEach((name, i) => {
    rotated[name] = names[(i + 1) % names.length];
  });
  return rotated;
}

/* ------------------------------------------------------------- */
/* 4. Pantalla 1 → Iniciar sorteo                                */
/* ------------------------------------------------------------- */
function parseParticipants(raw) {
  // Separamos por comas o saltos de línea, limpiamos espacios y eliminamos vacíos
  const parts = raw
    .split(/[,\r\n]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  const unique = [];
  const duplicates = [];
  const seen = new Set();
  const dupSeen = new Set();

  for (const name of parts) {
    const key = name.toLowerCase();
    if (seen.has(key)) {
      if (!dupSeen.has(key)) {
        dupSeen.add(key);
        duplicates.push(name);
      }
    } else {
      seen.add(key);
      unique.push(name);
    }
  }

  return { names: unique, duplicates };
}

function showError(message) {
  setupError.textContent = message;
  setupError.classList.remove("hidden");
}

function clearError() {
  setupError.textContent = "";
  setupError.classList.add("hidden");
}

function handleStart() {
  clearError();

  const { names, duplicates } = parseParticipants(participantsInput.value);

  // Validación: avisar si hay nombres duplicados en vez de descartarlos en silencio
  if (duplicates.length > 0) {
    showError(
      `Hay nombres repetidos (${duplicates.join(", ")}). Añade un apellido o inicial para distinguirlos.`
    );
    return;
  }

  // Validación: mínimo 3 participantes
  if (names.length < 3) {
    showError("Necesitas al menos 3 participantes para hacer el sorteo. 🎅");
    return;
  }

  // Guardamos la lista y creamos los emparejamientos secretos
  allNames = names;
  assignments = createAssignments(names);
  currentPerson = null;
  hasRevealed = false;
  hideBackConfirm();

  // Guardamos las normas (si las hay) para mostrarlas como recordatorio
  gameRules = rulesInput.value.trim();

  // Rellenamos el desplegable y pasamos a la pantalla de turnos
  renderTurnOptions();
  showScreen("select");
}

/* ------------------------------------------------------------- */
/* 5. Pantalla 2 → Selección de turno                            */
/* ------------------------------------------------------------- */
function renderTurnOptions() {
  // Solo mostramos a quienes AÚN NO han visto su asignación
  // (es decir, las claves que siguen existiendo en el objeto)
  const pending = Object.keys(assignments);

  turnSelect.innerHTML = "";

  // Placeholder
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "— Elige tu nombre —";
  placeholder.disabled = true;
  placeholder.selected = true;
  turnSelect.appendChild(placeholder);

  pending.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    turnSelect.appendChild(option);
  });

  // Progreso: cuántos ya saben a quién regalar
  const total = allNames.length;
  const done = total - pending.length;
  if (done === 0) {
    progressText.textContent = `🎁 Ninguno ha descubierto aún a quién regala (${total} pendientes)`;
  } else if (pending.length === 0) {
    progressText.textContent = `🎉 ¡Todos (${total}) ya saben a quién regalar!`;
  } else {
    progressText.textContent = `🎁 ${done} de ${total} ya saben a quién regalar`;
  }

  // Recordatorio de normas: se muestra solo si se han definido
  if (gameRules) {
    rulesDisplay.textContent = gameRules;
    rulesCard.classList.remove("hidden");
    rulesCard.classList.add("flex");
  } else {
    rulesCard.classList.add("hidden");
    rulesCard.classList.remove("flex");
  }

  // Si por algún motivo no quedan pendientes, cerramos el sorteo
  if (pending.length === 0) {
    showScreen("end");
  }
}

function handleReveal() {
  const chosen = turnSelect.value;

  // Validación: debe elegir un nombre (Object.hasOwn evita que nombres
  // como "constructor" o "toString" pasen por heredarse del prototipo)
  if (!chosen || !Object.hasOwn(assignments, chosen)) {
    // Pequeño feedback: resaltar el select
    turnSelect.focus();
    return;
  }

  hideBackConfirm();
  currentPerson = chosen;
  hasRevealed = false;

  // Preparamos la pantalla de revelación SIN escribir aún el destinatario en el DOM
  currentPersonName.textContent = chosen;
  friendName.textContent = "••••••••";
  blurredName.classList.remove("is-revealed");
  tapHint.textContent = "👆 Toca para revelar";
  deleteBtn.disabled = true;
  cancelRevealBtn.classList.remove("hidden");
  cancelRevealBtn.classList.add("flex");

  showScreen("reveal");
}

/* ------------------------------------------------------------- */
/* 6. Pantalla 3 → Revelación privada                            */
/* ------------------------------------------------------------- */
function handleUnblur() {
  if (!currentPerson || hasRevealed) return;

  // Clic/tap: cargamos el nombre real y quitamos el desenfoque
  hasRevealed = true;
  friendName.textContent = assignments[currentPerson];
  blurredName.classList.add("is-revealed");
  tapHint.textContent = "";

  // Ya ha visto su amigo: habilitamos borrar y ocultamos "me equivoqué"
  deleteBtn.disabled = false;
  cancelRevealBtn.classList.add("hidden");
  cancelRevealBtn.classList.remove("flex");
}

function handleCancelReveal() {
  // Solo se permite volver atrás sin borrar si todavía NO ha revelado el nombre
  if (hasRevealed) return;

  currentPerson = null;
  currentPersonName.textContent = "";
  friendName.textContent = "••••••••";
  blurredName.classList.remove("is-revealed");
  tapHint.textContent = "👆 Toca para revelar";
  deleteBtn.disabled = true;
  turnSelect.selectedIndex = 0;

  showScreen("select");
}

function handleDeleteAndNext() {
  if (!currentPerson || !hasRevealed) return;

  // ACCIÓN CRÍTICA DE PRIVACIDAD:
  // Borramos permanentemente el registro del usuario actual del objeto.
  delete assignments[currentPerson];

  // Limpiamos rastros en el DOM y el estado del turno
  currentPersonName.textContent = "";
  friendName.textContent = "••••••••";
  blurredName.classList.remove("is-revealed");
  tapHint.textContent = "👆 Toca para revelar";
  currentPerson = null;
  hasRevealed = false;
  deleteBtn.disabled = true;
  turnSelect.value = "";

  // Si quedan pendientes → volvemos a seleccionar turno; si no → fin
  if (Object.keys(assignments).length === 0) {
    showScreen("end");
  } else {
    renderTurnOptions();
    showScreen("select");
  }
}

/* ------------------------------------------------------------- */
/* 7. Pantalla 4 → Reiniciar                                     */
/* ------------------------------------------------------------- */
function hideBackConfirm() {
  backConfirm.classList.add("hidden");
  backConfirm.classList.remove("flex");
}

function goBackToSetup() {
  // Descartamos el sorteo actual en memoria pero conservamos los campos
  // escritos por si el organizador quiere ajustarlos antes de volver a sortear.
  assignments = Object.create(null);
  currentPerson = null;
  hasRevealed = false;
  allNames = [];
  hideBackConfirm();
  clearError();
  showScreen("setup");
}

function handleBack() {
  const revealedCount = allNames.length - Object.keys(assignments).length;

  // Si alguien ya vio su amigo invisible, pedimos confirmación para no romper el sorteo
  if (revealedCount > 0) {
    const personaTexto =
      revealedCount === 1
        ? "1 persona ya ha visto"
        : `${revealedCount} personas ya han visto`;
    backConfirmText.textContent = `⚠️ ${personaTexto} su Amigo Invisible. Si vuelves atrás, este sorteo se cancelará y habrá que empezar de cero.`;
    backConfirm.classList.remove("hidden");
    backConfirm.classList.add("flex");
    return;
  }

  goBackToSetup();
}

function handleRestart() {
  // Vaciamos todo el estado en memoria (clean slate total)
  assignments = Object.create(null);
  currentPerson = null;
  hasRevealed = false;
  allNames = [];
  gameRules = "";

  // Limpieza de interfaz
  participantsInput.value = "";
  rulesInput.value = "";
  rulesCard.classList.add("hidden");
  rulesCard.classList.remove("flex");
  hideBackConfirm();
  currentPersonName.textContent = "";
  friendName.textContent = "••••••••";
  blurredName.classList.remove("is-revealed");
  tapHint.textContent = "👆 Toca para revelar";
  deleteBtn.disabled = true;
  cancelRevealBtn.classList.remove("hidden");
  cancelRevealBtn.classList.add("flex");
  turnSelect.innerHTML = "";
  progressText.textContent = "";
  clearError();

  showScreen("setup");
}

/* ------------------------------------------------------------- */
/* 8. Conexión de eventos                                        */
/* ------------------------------------------------------------- */
welcomeBtn.addEventListener("click", () => showScreen("setup"));
startBtn.addEventListener("click", handleStart);
revealBtn.addEventListener("click", handleReveal);
backBtn.addEventListener("click", handleBack);
backConfirmCancel.addEventListener("click", hideBackConfirm);
backConfirmOk.addEventListener("click", goBackToSetup);
blurredName.addEventListener("click", handleUnblur);
deleteBtn.addEventListener("click", handleDeleteAndNext);
cancelRevealBtn.addEventListener("click", handleCancelReveal);
restartBtn.addEventListener("click", handleRestart);

// Extra: al escribir borramos errores visibles anteriores
participantsInput.addEventListener("input", clearError);

// Extra: al cambiar la selección en turnos cerramos el aviso de volver atrás
turnSelect.addEventListener("change", hideBackConfirm);

// Extra: en la pantalla de turnos, Enter en el select dispara revelar
turnSelect.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleReveal();
  }
});

/* ------------------------------------------------------------- */
/* 9. Arranque                                                   */
/* ------------------------------------------------------------- */
// Empezamos mostrando la bienvenida con las instrucciones de uso
showScreen("welcome");

/* ------------------------------------------------------------- */
/* 10. PWA: registrar el service worker                          */
/* ------------------------------------------------------------- */
// Solo funciona en HTTPS o localhost. Si se abre con file://
// (doble clic) fallará y lo ignoramos sin romper la app.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      /* Sin soporte offline (p. ej. file://); la app sigue funcionando */
    });
  });
}
