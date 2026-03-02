
//   INTEGRAL GRAPHER PRO - JS

const API_URL = "https://integral-grapher-backend.onrender.com/api/integrate";

// ---- ELEMENTOS ----
const exprEl   = document.getElementById("expr");
const aEl      = document.getElementById("a");
const bEl      = document.getElementById("b");
const limitsEl = document.getElementById("limits");

const btnIndef = document.getElementById("btnIndef");
const btnDef   = document.getElementById("btnDef");

const resultArea         = document.getElementById("resultArea");
const resultPlaceholder  = document.getElementById("resultPlaceholder");
const loadingIndicator   = document.getElementById("loadingIndicator");

const resultProblem      = document.getElementById("resultProblem");
const resultSolution     = document.getElementById("resultSolution");
const resultNumericBlock = document.getElementById("resultNumericBlock");
const resultNumeric      = document.getElementById("resultNumeric");

const historyList  = document.getElementById("historyList");
const historyEmpty = document.getElementById("historyEmpty");
const sidebar      = document.getElementById("sidebar");
const overlay      = document.getElementById("overlay");

const plotDiv = document.getElementById("plot");

let mode = "indef";
let historyData = [];

// ---- MODO ----
function setMode(newMode) {
  mode = newMode;
  btnIndef.classList.toggle("active", mode === "indef");
  btnDef.classList.toggle("active",   mode === "def");
  limitsEl.classList.toggle("hidden", mode === "indef");
  updatePreview();
}

// ---- VISTA PREVIA INTEGRAL ----
function updatePreview() {
  const render = document.getElementById("integralRender");
  const expr = exprEl.value.trim() || "f(x)";
  const a    = aEl.value.trim();
  const b    = bEl.value.trim();

  // Convertimos sintaxis básica para mejor render
  const exprTex = toTex(expr);

  let latex;
  if (mode === "indef") {
    latex = `$$\\int ${exprTex} \\, dx$$`;
  } else {
    const aLabel = a || "a";
    const bLabel = b || "b";
    latex = `$$\\int_{${aLabel}}^{${bLabel}} ${exprTex} \\, dx$$`;
  }

  render.innerHTML = latex;
  if (window.MathJax) MathJax.typeset([render]);
}

// Conversión simple de expresión a LaTeX para preview
function toTex(expr) {
  return expr
    .replace(/\*\*/g, "^")
    .replace(/\^(\d+)/g, "^{$1}")
    .replace(/sqrt\(([^)]+)\)/g, "\\sqrt{$1}")
    .replace(/sin\(/g, "\\sin(")
    .replace(/cos\(/g, "\\cos(")
    .replace(/tan\(/g, "\\tan(")
    .replace(/log\(/g, "\\log(")
    .replace(/ln\(/g, "\\ln(")
    .replace(/exp\(/g, "e^{")
    .replace(/\*([^*])/g, " $1")
    .replace(/pi/g, "\\pi")
    .replace(/\//g, "/");
}

// ---- SIDEBAR ----
function toggleSidebar() {
  sidebar.classList.toggle("open");
  overlay.classList.toggle("visible");
}

// ---- HISTORIAL ----
function renderHistory() {
  historyList.innerHTML = "";
  if (historyData.length === 0) {
    historyEmpty.style.display = "block";
    return;
  }
  historyEmpty.style.display = "none";
  [...historyData].reverse().forEach((item, i) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <div class="hist-fn">${item.expr}</div>
      <div class="hist-result">${item.mode === "indef" ? "Indefinida" : `Definida [${item.a}, ${item.b}]`}</div>
    `;
    li.onclick = () => {
      exprEl.value = item.expr;
      setMode(item.mode);
      if (item.mode === "def") {
        aEl.value = item.a;
        bEl.value = item.b;
      }
      updatePreview();
    };
    historyList.appendChild(li);
  });
}

function clearHistory() {
  historyData = [];
  renderHistory();
}

// ---- EJEMPLOS RÁPIDOS ----
function setExample(fn) {
  exprEl.value = fn;
  setMode("indef");
  updatePreview();
  exprEl.focus();
}

// ---- LIMPIAR ----
function clearAll() {
  exprEl.value = "";
  aEl.value = "";
  bEl.value = "";
  resultArea.classList.add("hidden");
  resultPlaceholder.style.display = "block";
  plotDiv.innerHTML = `<div class="plot-placeholder"><span>La gráfica aparecerá aquí</span></div>`;
  updatePreview();
}

// ---- RESOLVER ----
async function solve() {
  const expr = exprEl.value.trim();
  if (!expr) { exprEl.focus(); return; }

  const a = aEl.value.trim();
  const b = bEl.value.trim();

  if (mode === "def" && (!a || !b)) {
    alert("Por favor ingresa los límites a y b.");
    return;
  }

  // Mostrar loading
  resultArea.classList.add("hidden");
  resultPlaceholder.style.display = "none";
  loadingIndicator.classList.remove("hidden");

  try {
    const res = await fetch(API_URL, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ expr, mode, a, b })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    loadingIndicator.classList.add("hidden");
    resultArea.classList.remove("hidden");
    resultPlaceholder.style.display = "none";

    // ------ MOSTRAR RESULTADO ------
    const exprTex = toTex(expr);

    // Problema planteado
    if (mode === "indef") {
      resultProblem.innerHTML = `$$\\int ${exprTex} \\, dx$$`;
      resultSolution.innerHTML = `$$= ${data.result} + C$$`;
      resultNumericBlock.classList.add("hidden");
    } else {
      resultProblem.innerHTML = `$$\\int_{${a}}^{${b}} ${exprTex} \\, dx$$`;
      resultSolution.innerHTML = `$$= ${data.result}$$`;
      resultNumericBlock.classList.remove("hidden");
      // Formatear número bonito
      const num = typeof data.numeric === "number" ? +data.numeric.toFixed(6) : data.numeric;
      resultNumeric.textContent = num;
    }

    MathJax.typeset([resultProblem, resultSolution]);

    // ------ GRÁFICA ------
    const graphObj = JSON.parse(data.graph);

    // Mejorar estilo de la gráfica
    const layout = {
      ...graphObj.layout,
      paper_bgcolor: "#060b16",
      plot_bgcolor:  "#060b16",
      font: { family: "Space Mono, monospace", color: "#7a93be", size: 12 },
      xaxis: {
        ...graphObj.layout.xaxis,
        color: "#1e2d4a",
        gridcolor: "#1e2d4a",
        zerolinecolor: "#2a4070",
        zerolinewidth: 2,
      },
      yaxis: {
        ...graphObj.layout.yaxis,
        color: "#1e2d4a",
        gridcolor: "#1e2d4a",
        zerolinecolor: "#2a4070",
        zerolinewidth: 2,
      },
      title: {
        text: `f(x) = ${expr}`,
        font: { color: "#ddeeff", size: 14 }
      },
      margin: { t: 44, r: 20, b: 44, l: 48 },
      colorway: ["#5b8df6", "#1de9b6", "#ff6b6b"],
    };

    // Colorear trazas
    if (graphObj.data[0]) {
      graphObj.data[0].line = { color: "#5b8df6", width: 2.5 };
    }
    if (graphObj.data[1]) {
      graphObj.data[1].fillcolor = "rgba(29,233,182,.2)";
      graphObj.data[1].line = { color: "#1de9b6", width: 2 };
    }

    Plotly.newPlot("plot", graphObj.data, layout, {
      responsive:  true,
      scrollZoom:  true,
      displayModeBar: true,
      modeBarButtonsToRemove: ["toImage", "sendDataToCloud"],
    });

    // ------ HISTORIAL ------
    historyData.push({ expr, mode, a, b });
    renderHistory();

  } catch (err) {
    loadingIndicator.classList.add("hidden");
    resultPlaceholder.style.display = "block";
    alert("❌ No se pudo conectar con el backend.\n\nVerifica que Python esté corriendo:\n  cd backend → python app.py");
    console.error(err);
  }
}

// ---- ENTER KEY ----
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (document.activeElement === exprEl || document.activeElement === aEl || document.activeElement === bEl)) {
    solve();
  }
});

// ---- INIT ----
updatePreview();
renderHistory();