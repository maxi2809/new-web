/* ============================================================
   Sistema de Auditorías — lógica de la aplicación (sin dependencias)
   ============================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  /* ---------- Usuarios demo ---------- */
  const USERS = [
    { user: "admin", pass: "admin123", name: "Administrador", role: "Administrador" },
    { user: "auditor", pass: "auditor123", name: "Auditor", role: "Auditor" }
  ];

  /* Módulos del panel, agrupados por tipo de acceso */
  const MODULES = [
    { key: "ver-ets", label: "Ver ETs", detail: "Especificaciones técnicas vigentes", icon: "assets/icons/VerETs.svg", section: "et" },
    { key: "ingreso-ensayos", label: "Ingreso de ensayos", detail: "Registrar un nuevo ensayo", icon: "assets/icons/IngresoEnsayo.svg", section: "datos" },
    { key: "ver-ensayos", label: "Ver ensayos", detail: "Resultados y aprobaciones", icon: "assets/icons/verensa.svg", section: "ensayos" },
    { key: "nc-planta", label: "NCs de planta/conexión", detail: "3 no conformes por atender", icon: "assets/icons/NCs.svg", section: "nc", count: 3 },
    { key: "auditorias-planta", label: "Auditorías de planta/conexión", detail: "5 auditorías programadas", icon: "assets/icons/Auditorias.svg", section: "auditorias", count: 5 },
    { key: "etf-proveedor", label: "ETF", detail: "8 fichas técnicas registradas", icon: "assets/icons/ETF.svg", section: "etf", count: 8 },
    { key: "etpublicadas-proveedor", label: "ETs Publicadas", detail: "10 ETs publicadas", icon: "assets/icons/ETPublicada_1.svg", section: "etpublicadas", count: 10 },
    { key: "nc-proveedor", label: "NCs", detail: "Registre acciones correctivas", icon: "assets/icons/NCs.svg", section: "nc", count: 2 },
    { key: "coas-solicitados", label: "COAs Solicitados", detail: "4 solicitudes en trámite", icon: "assets/icons/COAs.svg", section: "coas", count: 4 },
    { key: "auditorias-proveedor", label: "Auditorías Proveedores", detail: "2 auditorías en curso", icon: "assets/icons/Auditorias.svg", section: "auditorias", count: 2 }
  ];
  const PLANT_MODULE_KEYS = ["ver-ets", "ingreso-ensayos", "ver-ensayos", "nc-planta", "auditorias-planta"];
  const PROVIDER_MODULE_KEYS = ["etf-proveedor", "etpublicadas-proveedor", "nc-proveedor", "coas-solicitados", "auditorias-proveedor"];

  const STATUS = {
    ok:   { label: "Completado",   cls: "ok" },
    warn: { label: "Pendiente",    cls: "warn" },
    info: { label: "En revisión",  cls: "info" },
    bad:  { label: "No conforme",  cls: "bad" }
  };

  /* ---------- Contenido de las secciones ---------- */
  const SECTIONS = {
    et: {
      label: "VER ETs",
      title: "Especificaciones técnicas",
      desc: "Busque una ET por código o producto y descargue su PDF.",
      kpi: ["Total de registros", "Vigentes", "Por vencer"],
      columns: ["Código", "Producto", "Vigente desde", "Responsable", "Versión"],
      rows: [
        ["ET-2026-0142", "Lata Aluminio x 350ml — Lote A", "12/03/2026", "M. Rojas", "v4"],
        ["ET-2026-0143", "Harina de trigo — Lote B", "15/03/2026", "C. Vargas", "v3"],
        ["ET-2026-0144", "Aceite de oliva — Lote C", "18/03/2026", "M. Rojas", "v2"],
        ["ET-2026-0145", "Café verde — Lote D", "22/03/2026", "J. Paredes", "v1"]
      ]
    },
    etpublicadas: {
      label: "ETs PUBLICADAS",
      title: "ETs publicadas",
      desc: "Consulte el estado de publicación de las etiquetas técnicas emitidas para cada lote.",
      kpi: ["ET registradas", "Publicadas", "Por publicar"],
      status: { ok: "Publicada", warn: "Por publicar", info: "En revisión" },
      columns: ["Código", "Producto / Lote", "Fecha", "Responsable", "Estado"],
      rows: [
        ["ET-2026-0142", "Harina de trigo — Lote A", "12/03/2026", "M. Rojas", "ok"],
        ["ET-2026-0143", "Aceite de oliva — Lote B", "15/03/2026", "C. Vargas", "ok"],
        ["ET-2026-0144", "Choclo congelado — Lote C", "18/03/2026", "M. Rojas", "info"],
        ["ET-2026-0145", "Café verde — Lote D", "22/03/2026", "J. Paredes", "warn"]
      ]
    },
    etf: {
      label: "GESTIÓN ETF",
      title: "Gestión de ETF",
      desc: "Administre las fichas técnicas de ensayo, su revisión y aprobación por el responsable.",
      kpi: ["Fichas", "Aprobadas", "Pendientes"],
      status: { ok: "Aprobada", warn: "Pendiente", info: "En revisión" },
      columns: ["Código", "Ficha técnica", "Fecha", "Responsable", "Estado"],
      rows: [
        ["ETF-2026-018", "Ficha técnica — Lote A", "10/03/2026", "M. Rojas", "ok"],
        ["ETF-2026-019", "Ficha técnica — Lote B", "14/03/2026", "C. Vargas", "info"],
        ["ETF-2026-020", "Ficha técnica — Lote C", "19/03/2026", "S. Ríos", "warn"]
      ]
    },
    ensayos: {
      label: "VER ENSAYOS",
      title: "Consulta de ensayos",
      desc: "Revise los ensayos registrados, sus resultados y estado de aprobación.",
      kpi: ["Ensayos", "Aprobados", "Pendientes"],
      status: { ok: "Aprobado", warn: "Pendiente", info: "En revisión" },
      columns: ["Código", "Producto / Lote", "Fecha", "Responsable", "Estado"],
      rows: [
        ["ENS-2026-0210", "Lata Aluminio x 350ml — L-101", "11/03/2026", "P. Pepe", "ok"],
        ["ENS-2026-0211", "Botella PET x 500ml — L-102", "16/03/2026", "M. Rojas", "info"],
        ["ENS-2026-0212", "Caja cartón x 12 — L-103", "21/03/2026", "C. Vargas", "warn"]
      ]
    },
    coas: {
      label: "SOLICITUD DE COAS",
      title: "Solicitud de COA",
      desc: "Gestione las solicitudes de certificados de análisis y realice el seguimiento de su emisión.",
      kpi: ["Solicitudes", "Emitidos", "En trámite"],
      status: { ok: "Emitido", warn: "Solicitado", info: "En revisión", bad: "Rechazado" },
      columns: ["N° solicitud", "Producto / Cliente", "Fecha", "Solicitante", "Estado"],
      rows: [
        ["COA-2026-087", "Harina de trigo — Molinos Sur", "05/03/2026", "L. Campos", "ok"],
        ["COA-2026-088", "Aceite de oliva — OleoAndes", "09/03/2026", "L. Campos", "info"],
        ["COA-2026-089", "Choclo congelado — AgroDelta", "14/03/2026", "S. Ríos", "warn"],
        ["COA-2026-090", "Café verde — Café Elite", "20/03/2026", "S. Ríos", "bad"]
      ]
    },
    nc: {
      label: "NO CONFORMES",
      title: "Registro de no conformes",
      desc: "Controle, clasifique y dé seguimiento a las no conformidades detectadas durante la auditoría.",
      kpi: ["No conformes", "Cerradas", "Pendientes"],
      status: {
        pendiente: { label: "Pendiente", cls: "warn" },
        cerrada: { label: "Cerrada", cls: "ok" },
        esperando: { label: "Esperando verificación", cls: "info" },
        verificada: { label: "Verificada", cls: "ok" }
      },
      columns: ["Código", "Descripción", "Área", "Fecha", "Estado", "Cantidad"],
      rows: [
        ["NC-2026-023", "Desviación en temperatura de almacén", "Almacén", "07/03/2026", "pendiente", 120],
        ["NC-2026-024", "Falta de calibración de balanza", "Laboratorio", "11/03/2026", "pendiente", 80],
        ["NC-2026-025", "Registro incompleto de limpieza", "Producción", "16/03/2026", "esperando", 200],
        ["NC-2026-026", "Etiquetado incorrecto de muestras", "Laboratorio", "21/03/2026", "verificada", 50],
        ["NC-2026-027", "Sobrepeso en lote de despacho", "Logística", "25/03/2026", "cerrada", 30],
        ["NC-2026-028", "Control de temperatura en cocinador", "Producción", "28/03/2026", "pendiente", 60],
        ["NC-2026-029", "Falta de registro de limpieza Nave 2", "Producción", "30/03/2026", "pendiente", 45],
        ["NC-2026-030", "Desvío de peso en empaque", "Producción", "01/04/2026", "pendiente", 90],
        ["NC-2026-031", "Etiqueta de lote ilegible", "Producción", "03/04/2026", "pendiente", 35]
      ]
    },
    datos: {
      label: "INGRESO DE DATOS",
      title: "Ingreso de datos",
      desc: "Registre nuevos resultados de ensayo. Los datos ingresados se conservan durante la sesión.",
      kpi: ["Registros", "Validados", "Por validar"],
      status: { ok: "Validado", warn: "Por validar" },
      columns: ["Código", "Muestra", "Ensayo", "Fecha", "Estado"],
      rows: [
        ["DAT-2026-031", "M-1042", "Humedad", "10/03/2026", "ok"],
        ["DAT-2026-032", "M-1043", "Proteína", "13/03/2026", "ok"],
        ["DAT-2026-033", "M-1044", "Grasa", "17/03/2026", "warn"]
      ]
    },
    auditorias: {
      label: "AUDITORÍAS",
      title: "Planificación de auditorías",
      desc: "Consulte el cronograma de auditorías, su alcance y el estado de ejecución de cada una.",
      kpi: ["Auditorías", "Realizadas", "Programadas"],
      status: { ok: "Realizada", warn: "Programada", info: "Parcial" },
      columns: ["Código", "Alcance", "Fecha", "Auditor", "Estado"],
      rows: [
        ["AUD-2026-001", "Laboratorio de ensayos físicos", "12/03/2026", "M. Rojas", "warn"],
        ["AUD-2026-002", "Área de producción", "19/03/2026", "C. Vargas", "info"],
        ["AUD-2026-028", "Auditoría IPP SPAC N° 28 — Línea 2 · 5S", "10/12/2026", "Administrador del Sistema", "ok"]
      ]
    }
  };

  /* ---------- Estado ---------- */
  let currentUser = null;
  let currentAudit = null;
  let currentSection = "et";
  let currentPlanta = "";
  let currentAccessType = "";

  function loadAudits() {
    try {
      const saved = JSON.parse(localStorage.getItem("web_audits_v2") || "null");
      if (Array.isArray(saved)) return saved;
    } catch (e) { /* datos inválidos: usar ejemplo */ }
    return [
      { id: 1, code: "AUD-2026-001", title: "Encuestas CALIDAD", date: "12/03/2026" },
      { id: 2, code: "AUD-2026-002", title: "LIMPIEZAS", date: "19/03/2026" },
      { id: 3, code: "AUD-2026-003", title: "CHECKLIST", date: "26/03/2026" },
      { id: 4, code: "AUD-2026-004", title: "AUDITORIA 2", date: "02/04/2026" }
    ];
  }
  let audits = loadAudits();

  /* ---------- Utilidades ---------- */
  function showView(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
    $("view-" + name).classList.add("is-active");
    document.title = "Sistema de Auditorías | " + {
      login: "Acceso", dashboard: "Panel", audit: "Auditoría", ingreso: "Ingreso de Ensayo", "audit-run": "Ejecución de auditoría"
    }[name];
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  let toastTimer;
  function toast(message, isError) {
    const el = $("toast");
    el.textContent = message;
    el.classList.toggle("error", !!isError);
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* ---------- Modal reutilizable ---------- */
  let modalConfirm = null;
  function openModal(title, bodyHtml, confirmLabel, onConfirm, danger) {
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = bodyHtml;
    $("modal-foot").innerHTML =
      `<button type="button" class="btn btn-ghost" id="modal-cancel">Cancelar</button>
       <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" id="modal-accept">${esc(confirmLabel)}</button>`;
    modalConfirm = onConfirm;
    $("modal-backdrop").hidden = false;
    const focusable = $("modal-body").querySelector("input");
    (focusable || $("modal-accept")).focus();
    $("modal-accept").addEventListener("click", () => {
      if (modalConfirm && modalConfirm() === false) return;
      closeModal();
    });
    $("modal-cancel").addEventListener("click", closeModal);
  }
  function closeModal() {
    $("modal-backdrop").hidden = true;
    modalConfirm = null;
  }
  $("modal-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", (e) => { if (e.target.id === "modal-backdrop") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("modal-backdrop").hidden) closeModal(); });

  const rememberChecked = () => !!($("recordarme") && $("recordarme").checked);

  function setSession(user, remember, planta, accessType) {
    const data = JSON.stringify({
      user: user.user, remember: !!remember, planta: planta || "", accessType: accessType || ""
    });
    localStorage.removeItem("web_session");
    sessionStorage.removeItem("web_session");
    (remember ? localStorage : sessionStorage).setItem("web_session", data);
  }
  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem("web_session") || localStorage.getItem("web_session") || "null");
    } catch (e) { return null; }
  }
  function clearSession() {
    localStorage.removeItem("web_session");
    sessionStorage.removeItem("web_session");
  }

  function applyUserToUI() {
    const initial = (currentUser.name || "?").charAt(0).toUpperCase();
    ["dashboard-avatar", "audit-avatar"].forEach((id) => { if ($(id)) $(id).textContent = initial; });
    ["dashboard-user", "audit-user"].forEach((id) => { if ($(id)) $(id).textContent = currentUser.name; });
    const accessLabel = currentPlanta || currentUser.role;
    ["dashboard-role", "audit-role"].forEach((id) => { if ($(id)) $(id).textContent = accessLabel; });
    if ($("dash-user-name")) $("dash-user-name").textContent = currentUser.name;
    if ($("dash-planta")) $("dash-planta").textContent = currentPlanta || "0001";
    if ($("wiz-user")) $("wiz-user").textContent = currentUser.name;
    if ($("wiz-planta")) $("wiz-planta").textContent = currentPlanta || "0001";
    if ($("audit-side-user")) $("audit-side-user").textContent = currentUser.name;
    if ($("audit-side-planta")) $("audit-side-planta").textContent = currentPlanta || "0001";
    if ($("run-side-user")) $("run-side-user").textContent = currentUser.name;
    if ($("run-side-planta")) $("run-side-planta").textContent = currentPlanta || "0001";
    applyAccessToSidebars();
  }

  /* ---------- Login ---------- */
  function setError(field, message) {
    $("field-" + field).classList.add("has-error");
    $("error-" + field).textContent = message;
  }
  function clearErrors() {
    ["usuario", "password", "planta"].forEach((f) => {
      $("field-" + f).classList.remove("has-error");
      $("error-" + f).textContent = "";
    });
  }
  function shakeForm() {
    const card = document.querySelector(".login-card");
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  }

  function submitLogin(e) {
    e.preventDefault();
    clearErrors();
    const u = $("usuario").value.trim();
    const p = $("password").value;
    let valid = true;

    if (!u) { setError("usuario", "Ingrese su usuario."); valid = false; }
    else if (u.length < 3) { setError("usuario", "El usuario debe tener al menos 3 caracteres."); valid = false; }

    if (!p) { setError("password", "Ingrese su contraseña."); valid = false; }
    else if (p.length < 6) { setError("password", "La contraseña debe tener al menos 6 caracteres."); valid = false; }

    const planta = $("planta").value;
    if (!planta) { setError("planta", "Seleccione una planta, conexión o proveedor."); valid = false; }

    if (!valid) { shakeForm(); return; }

    const found = USERS.find((x) => x.user.toLowerCase() === u.toLowerCase() && x.pass === p);
    if (!found) {
      setError("password", "Usuario o contraseña incorrectos.");
      $("field-password").classList.add("has-error");
      shakeForm();
      return;
    }

    currentUser = found;
    currentPlanta = $("planta").selectedOptions[0] ? $("planta").selectedOptions[0].textContent : "";
    const pv = $("planta").value;
    currentAccessType = pv.indexOf("proveedor") !== -1 ? "proveedor" : pv.indexOf("conexion") !== -1 ? "conexion" : "planta";
    setSession(found, rememberChecked(), currentPlanta, currentAccessType);
    applyUserToUI();
    renderDashboard();
    showView("dashboard");
    toast("Bienvenido, " + found.name + ".");
  }

  /* ---------- Panel ---------- */
  function moduleButton(item) {
    const wide = item.wide ? " wide" : "";
    const count = item.count !== undefined ? ` <b>${item.count}</b>` : "";
    return `<div class="module-btn${wide}" data-section="${item.section}" data-key="${item.key}" tabindex="0" role="button" title="${esc(item.detail)}" aria-label="Abrir ${esc(item.label)}">
      <span class="module-icon"><img src="${item.icon}" alt="" /></span>
      <span class="module-info">
        <span class="module-label">${esc(item.label)}${count}</span>
        <span class="module-detail">${esc(item.detail)}</span>
      </span>
    </div>`;
  }

  function renderDashboard() {
    const keys = currentAccessType === "proveedor" ? PROVIDER_MODULE_KEYS : PLANT_MODULE_KEYS;
    const visible = keys.map((k) => MODULES.find((m) => m.key === k)).filter(Boolean);
    $("module-grid").innerHTML = visible.map(moduleButton).join("");

    document.querySelectorAll(".module-btn").forEach((btn) => {
      const open = () => openSectionFromModule(btn.dataset.section, btn.dataset.key);
      btn.addEventListener("click", open);
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });
  }

  function allowedKeys() {
    return currentAccessType === "proveedor" ? PROVIDER_MODULE_KEYS : PLANT_MODULE_KEYS;
  }

  function applyAccessToSidebars() {
    const keys = allowedKeys();
    const sections = new Set(keys.map((k) => (MODULES.find((m) => m.key === k) || {}).section));
    document.querySelectorAll(".rail-btn[data-section]").forEach((b) => {
      b.hidden = !sections.has(b.dataset.section);
      const idx = keys.findIndex((k) => (MODULES.find((m) => m.key === k) || {}).section === b.dataset.section);
      b.style.order = idx < 0 ? 99 : idx;
    });
    const ncCount = currentAccessType === "proveedor" ? 2 : (currentPlanta.indexOf("Callao") !== -1 ? 5 : 3);

    document.querySelectorAll(".wiz-nav-btn").forEach((b) => {
      const section = b.dataset.go === "ingreso" ? "datos" : b.dataset.go;
      const module = MODULES.find((m) => keys.includes(m.key) && m.section === section);
      b.hidden = !module;
      b.style.order = module ? keys.indexOf(module.key) : 99;
      if (!module) return;
      const label = b.querySelector("span");
      if (label) label.textContent = module.label;
      const badge = b.querySelector(".nav-count");
      if (badge) {
        let value = module.count !== undefined ? module.count : 0;
        if (module.section === "nc") value = ncCount;
        badge.textContent = value;
      }
    });
  }

  function saveAudits() {
    localStorage.setItem("web_audits_v2", JSON.stringify(audits));
  }

  function auditForm(value) {
    return `<div class="field" id="field-audit-name">
      <label for="audit-name">Nombre de la auditoría</label>
      <div class="input-wrap"><input type="text" id="audit-name" maxlength="40" value="${esc(value)}" placeholder="Ej. AUDITORIA 5" /></div>
      <p class="field-error" id="error-audit-name"></p>
    </div>`;
  }

  function addAudit() {
    const suggested = "AUDITORIA " + String(audits.filter((a) => a.title.indexOf("AUDITORIA") === 0).length + 2).padStart(2, "0");
    openModal("Nueva auditoría", auditForm(suggested), "Crear auditoría", () => {
      const name = $("audit-name").value.trim();
      if (!name) {
        $("field-audit-name").classList.add("has-error");
        $("error-audit-name").textContent = "Ingrese un nombre para la auditoría.";
        return false;
      }
      const id = audits.length ? Math.max.apply(null, audits.map((a) => a.id)) + 1 : 1;
      audits.push({
        id: id,
        code: "AUD-2026-" + String(id).padStart(3, "0"),
        title: name,
        date: new Date().toLocaleDateString("es-ES")
      });
      saveAudits();
      renderDashboard();
      toast("Auditoría creada correctamente.");
    });
  }

  function editAuditModal(id) {
    const audit = audits.find((a) => a.id === id);
    if (!audit) return;
    openModal("Editar auditoría", auditForm(audit.title), "Guardar cambios", () => {
      const name = $("audit-name").value.trim();
      if (!name) {
        $("field-audit-name").classList.add("has-error");
        $("error-audit-name").textContent = "Ingrese un nombre para la auditoría.";
        return false;
      }
      audit.title = name;
      saveAudits();
      renderDashboard();
      toast("Auditoría actualizada.");
    });
  }

  function deleteAuditModal(id) {
    const audit = audits.find((a) => a.id === id);
    if (!audit) return;
    openModal("Eliminar auditoría",
      `<p>¿Desea eliminar la auditoría <b>${esc(audit.title)}</b> (${esc(audit.code)})? Esta acción no se puede deshacer.</p>`,
      "Eliminar", () => {
        audits = audits.filter((a) => a.id !== id);
        saveAudits();
        renderDashboard();
        toast("Auditoría eliminada.");
      }, true);
  }

  /* ---------- Vista de auditoría ---------- */
  function openAudit(id) {
    currentAudit = audits.find((a) => a.id === id) || audits[0];
    $("audit-code").textContent = currentAudit.code + " · " + currentAudit.title;
    showView("audit");
    selectSection("auditorias");
  }

  function openSectionFromModule(section, key) {
    if (key === "ingreso-ensayos") { openWizard(); return; }
    const fixed = MODULES.find((f) => f.key === key);
    currentAudit = {
      id: "mod-" + key,
      code: "MOD-" + key.toUpperCase(),
      title: fixed ? fixed.label : section.toUpperCase(),
      date: ""
    };
    $("audit-code").textContent = currentAudit.code + " · " + currentAudit.title;
    showView("audit");
    selectSection(section);
  }

  function selectSection(key) {
    if (key !== currentSection && $("table-search")) {
      tableState = { q: "", status: "all", sort: -1, dir: 1 };
    }
    currentSection = key;
    document.querySelectorAll(".wiz-nav-btn[data-go]").forEach((b) => {
    const go = b.dataset.go === "ingreso" ? "datos" : b.dataset.go;
    b.classList.toggle("is-active", go === key);
  });
    $("section-title").textContent = SECTIONS[key].label;
    if (key === "et") renderVerETs();
    else if (key === "ensayos") renderVerEnsayos();
    else if (key === "nc") renderNC();
    else if (key === "auditorias") renderAuditorias();
    else renderSection(key);
  }

  function rowsFor(key) {
    if (key === "datos") {
      try {
        const extra = JSON.parse(sessionStorage.getItem("web_datos_rows") || "[]");
        if (Array.isArray(extra) && extra.length) return SECTIONS.datos.rows.concat(extra);
      } catch (e) { /* ignorar */ }
    }
    return SECTIONS[key].rows;
  }

  let sectionRows = [];
  let tableState = { q: "", status: "all", sort: -1, dir: 1 };

  function statusLabel(s, key) {
    return (s.status && s.status[key]) || (STATUS[key] ? STATUS[key].label : key);
  }

  function filteredRows() {
    const s = SECTIONS[currentSection];
    let rows = sectionRows.filter((r) => {
      if (tableState.status !== "all" && r[r.length - 1] !== tableState.status) return false;
      if (tableState.q) {
        const text = r.slice(0, -1).join(" ").toLowerCase() + " " + statusLabel(s, r[r.length - 1]).toLowerCase();
        if (!text.includes(tableState.q.toLowerCase())) return false;
      }
      return true;
    });
    if (tableState.sort >= 0) {
      const i = tableState.sort;
      rows = rows.slice().sort((a, b) => String(a[i]).localeCompare(String(b[i]), "es") * tableState.dir);
    }
    return rows;
  }

  function renderTableBody() {
    const s = SECTIONS[currentSection];
    const rows = filteredRows();
    const body = rows.length ? rows.map((r) => {
      const st = r[r.length - 1];
      const label = statusLabel(s, st);
      const cls = STATUS[st] ? STATUS[st].cls : "info";
      return "<tr>" + r.slice(0, -1).map((cell, i) => `<td>${i === 0 ? "<b>" + esc(cell) + "</b>" : esc(cell)}</td>`).join("") +
        `<td><span class="badge ${cls}">${esc(label)}</span></td></tr>`;
    }).join("") : `<tr><td colspan="${s.columns.length}" class="empty-cell">No hay registros que coincidan con los filtros.</td></tr>`;

    const tbody = document.querySelector("#section-content tbody");
    if (tbody) tbody.innerHTML = body;
    const count = $("table-count");
    if (count) count.textContent = `${rows.length} de ${sectionRows.length} registros`;
    document.querySelectorAll("#section-content th").forEach((th, i) => {
      th.classList.toggle("asc", i === tableState.sort && tableState.dir === 1);
      th.classList.toggle("desc", i === tableState.sort && tableState.dir === -1);
    });
  }

  function exportCsv() {
    const s = SECTIONS[currentSection];
    const rows = filteredRows();
    const cell = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [s.columns.map(cell).join(",")]
      .concat(rows.map((r) => r.slice(0, -1).concat(statusLabel(s, r[r.length - 1])).map(cell).join(",")));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${s.label.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Se exportaron ${rows.length} registros a CSV.`);
  }

  function renderSection(key) {
    const s = SECTIONS[key];
    const rows = rowsFor(key);
    sectionRows = rows;
    const done = rows.filter((r) => r[r.length - 1] === "ok").length;
    const open = rows.filter((r) => r[r.length - 1] === "warn" || r[r.length - 1] === "bad").length;

    const kpis = [
      { cls: "info", value: rows.length, label: s.kpi[0] },
      { cls: "ok", value: done, label: s.kpi[1] },
      { cls: "warn", value: open, label: s.kpi[2] }
    ].map((k) => `<div class="kpi ${k.cls}"><span>${esc(k.label)}</span><strong>${k.value}</strong><small>registros de la auditoría</small></div>`).join("");

    const headers = s.columns.map((c, i) => `<th class="sortable" data-sort="${i}">${esc(c)}</th>`).join("");
    const statuses = Array.from(new Set(rows.map((r) => r[r.length - 1])));
    const statusOptions = `<option value="all">Todos los estados</option>` + statuses.map((st) =>
      `<option value="${esc(st)}"${tableState.status === st ? " selected" : ""}>${esc(statusLabel(s, st))}</option>`).join("");

    const auditCode = currentAudit ? currentAudit.code : "SIN AUDITORÍA";
    const auditTitle = currentAudit ? currentAudit.title : "";

    const form = key === "datos" ? `
      <form class="data-form" id="data-form">
        <div><label for="d-muestra">Muestra</label><input id="d-muestra" placeholder="Ej. M-1045" required /></div>
        <div><label for="d-ensayo">Ensayo</label><input id="d-ensayo" placeholder="Ej. Humedad" required /></div>
        <div><label for="d-fecha">Fecha</label><input id="d-fecha" type="date" required /></div>
        <div><label for="d-valor">Resultado</label><input id="d-valor" placeholder="Ej. 12,4 %" required /></div>
        <button type="submit" class="btn btn-primary">Guardar registro</button>
      </form>` : "";

    $("section-content").innerHTML = `
      <div class="section-head"><h2>${esc(s.title)}</h2><p>${esc(s.desc)}</p></div>
      <div class="kpis">${kpis}</div>
      <div class="panel">
        <div class="panel-head">
          <div><h3>${esc(s.label)}</h3><p>Detalle de registros · ${esc(auditCode)}</p></div>
          <span class="badge info">${esc(auditTitle)}</span>
        </div>
        ${form}
        <div class="table-toolbar">
          <div class="search-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 1 0 4.2 12.6l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0 0 10 3Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg>
            <input type="search" id="table-search" placeholder="Buscar en los registros..." value="${esc(tableState.q)}" aria-label="Buscar registros" />
          </div>
          <select id="table-status" aria-label="Filtrar por estado">${statusOptions}</select>
          <button class="btn btn-ghost" id="export-csv" type="button">
            <img src="assets/icons/fa-download.svg" alt="" />
            Exportar CSV
          </button>
          <button class="btn btn-ghost" id="print-section" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5h-2V5H9v3H7V3Zm-2 6h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2Zm10 8v2h2v-2h-2Z"/></svg>
            Imprimir
          </button>
          <span class="table-count" id="table-count"></span>
        </div>
        <div class="table-wrap">
          <table><thead><tr>${headers}</tr></thead><tbody></tbody></table>
        </div>
      </div>`;

    renderTableBody();

    $("table-search").addEventListener("input", (e) => { tableState.q = e.target.value; renderTableBody(); });
    $("table-status").addEventListener("change", (e) => { tableState.status = e.target.value; renderTableBody(); });
    $("export-csv").addEventListener("click", exportCsv);
    $("print-section").addEventListener("click", () => window.print());
    document.querySelectorAll("#section-content th").forEach((th) => {
      th.addEventListener("click", () => {
        const i = Number(th.dataset.sort);
        tableState.dir = tableState.sort === i ? -tableState.dir : 1;
        tableState.sort = i;
        renderTableBody();
      });
    });

    if (key === "datos") {
      $("data-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const muestra = $("d-muestra").value.trim();
        const ensayo = $("d-ensayo").value.trim();
        const fecha = $("d-fecha").value;
        const valor = $("d-valor").value.trim();
        if (!muestra || !ensayo || !fecha || !valor) { toast("Complete todos los campos.", true); return; }
        const count = rowsFor("datos").length + 1;
        const extra = JSON.parse(sessionStorage.getItem("web_datos_rows") || "[]");
        extra.push([
          "DAT-2026-" + String(30 + count).padStart(3, "0"),
          muestra,
          ensayo + " — " + valor,
          new Date(fecha + "T12:00:00").toLocaleDateString("es-ES"),
          "warn"
        ]);
        sessionStorage.setItem("web_datos_rows", JSON.stringify(extra));
        renderSection("datos");
        toast("Registro guardado correctamente.");
      });
    }
  }

  /* ---------- Vistas especiales: ETs, Ensayos y NC ---------- */
  function downloadPdf(code) {
    const overlay = $("download-overlay");
    $("download-title").textContent = "Descargando " + code;
    $("download-percent").textContent = "0%";
    $("download-bar").style.width = "0%";
    overlay.hidden = false;
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + Math.floor(Math.random() * 18) + 7);
      $("download-percent").textContent = p + "%";
      $("download-bar").style.width = p + "%";
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          overlay.hidden = true;
          toast("Descarga finalizada: " + code + ".pdf");
        }, 450);
      }
    }, 220);
  }

  function renderVerETs() {
    const s = SECTIONS.et;
    $("section-content").innerHTML = `
      <div class="section-head"><h2>${esc(s.title)}</h2><p>Busque una ET por código o producto y descargue su PDF.</p></div>
      <div class="panel">
        <div class="filters-bar">
          <div class="search-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 1 0 4.2 12.6l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0 0 10 3Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg>
            <input type="search" id="et-q" placeholder="Buscar ET por código o producto" />
          </div>
          <button type="button" class="btn btn-primary" id="et-search">Buscar</button>
          <span class="result-count" id="et-count">Realice una búsqueda</span>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Código</th><th>Producto</th><th>Vigente desde</th><th>Responsable</th><th>Versión</th><th></th></tr></thead>
          <tbody id="et-rows"><tr><td colspan="6" class="empty-cell">No hay resultados. Realice una búsqueda.</td></tr></tbody></table>
        </div>
      </div>`;

    const search = () => {
      const q = $("et-q").value.trim().toLowerCase();
      const rows = SECTIONS.et.rows.filter((r) => !q || r.slice(0, 2).join(" ").toLowerCase().includes(q));
      $("et-count").textContent = rows.length + " ET encontradas";
      $("et-rows").innerHTML = rows.length ? rows.map((r) => `
        <tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
          <td>${esc(r[4])}</td>
          <td><button type="button" class="btn-download" data-pdf="${esc(r[0])}" title="Descargar PDF" aria-label="Descargar PDF de ${esc(r[0])}"><img src="assets/icons/fa-file-arrow-down.svg" alt="" /></button></td></tr>`).join("") : `<tr><td colspan="6" class="empty-cell">No se encontraron ET.</td></tr>`;
      document.querySelectorAll("[data-pdf]").forEach((b) => b.addEventListener("click", () => downloadPdf(b.dataset.pdf)));
    };
    $("et-search").addEventListener("click", search);
    $("et-q").addEventListener("keydown", (e) => { if (e.key === "Enter") search(); });
  }

  function parseDate(value) {
    const parts = String(value || "").split("/");
    if (parts.length !== 3) return null;
    return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  }
  const isoDate = (d) => d.toISOString().slice(0, 10);

  const ENSAYO_VIEWS = {
    "vensa-001": {
      label: "VENSA-001 - DATOS DE PROCESO",
      columns: ["Cod Prod.", "Fecha Ensa", "Usuario", "Temp Cocinador", "Vacío", "Presión", "Humedad"],
      dateIndex: 1,
      rows: [
        ["LATAX350", "12/03/2026", "M. Rojas", "82 °C", "-0,6 bar", "1,2 bar", "12,4 %"],
        ["PET500", "15/03/2026", "C. Vargas", "85 °C", "-0,5 bar", "1,3 bar", "11,8 %"],
        ["CAJA12", "18/03/2026", "S. Ríos", "80 °C", "-0,7 bar", "1,1 bar", "13,1 %"],
        ["LATAX350", "22/03/2026", "J. Paredes", "84 °C", "-0,6 bar", "1,2 bar", "12,0 %"],
        ["PET500", "26/03/2026", "M. Rojas", "83 °C", "-0,5 bar", "1,4 bar", "12,6 %"]
      ]
    },
    "vesa-002": {
      label: "VESA-002 - CONTROL DE PESO NETO",
      columns: ["Estado", "Num ensa", "Usuario", "Fecha ensa", "Lote", "Destino", "Peso Neto"],
      dateIndex: 3,
      rows: [
        ["Conforme", "ENS-2041", "M. Rojas", "11/03/2026", "L-101", "Lima", "350 ml"],
        ["Conforme", "ENS-2042", "C. Vargas", "14/03/2026", "L-102", "Callao", "355 ml"],
        ["No conforme", "ENS-2043", "S. Ríos", "17/03/2026", "L-103", "Arequipa", "342 ml"],
        ["Conforme", "ENS-2044", "J. Paredes", "21/03/2026", "L-104", "Lima", "351 ml"],
        ["Conforme", "ENS-2045", "M. Rojas", "25/03/2026", "L-105", "Trujillo", "348 ml"]
      ]
    }
  };

  function renderVerEnsayos() {
    const resetGrid = () => {
      const v = ENSAYO_VIEWS[$("ens-view").value];
      $("ens-head").innerHTML = v.columns.map((c) => `<th>${esc(c)}</th>`).join("");
      $("ens-rows").innerHTML = `<tr><td colspan="${v.columns.length}" class="empty-cell">Realice una consulta para ver los ensayos.</td></tr>`;
    };

    $("section-content").innerHTML = `
      <div class="section-head"><h2>Consulta de ensayos</h2><p>Seleccione una vista personalizada y filtre por rango de fechas.</p></div>
      <div class="panel">
        <div class="filters-bar">
          <div class="search-wrap">
            <select id="ens-view" aria-label="Vista personalizada">
              ${Object.keys(ENSAYO_VIEWS).map((k) => `<option value="${k}">${esc(ENSAYO_VIEWS[k].label)}</option>`).join("")}
            </select>
          </div>
          <label class="date-field">Desde <input type="date" id="ens-from" /></label>
          <label class="date-field">Hasta <input type="date" id="ens-to" /></label>
          <div class="range-presets">
            <button type="button" data-range="hoy">Hoy</button>
            <button type="button" data-range="ayer">Ayer</button>
            <button type="button" data-range="mespasado">Mes pasado</button>
            <button type="button" data-range="estemes">Este mes</button>
            <button type="button" data-range="anopasado">Año pasado</button>
            <button type="button" data-range="esteano">Este año</button>
          </div>
          <button type="button" class="btn btn-primary" id="ens-query">Consultar</button>
        </div>
        <div class="table-wrap">
          <table><thead><tr id="ens-head"></tr></thead><tbody id="ens-rows"></tbody></table>
        </div>
      </div>`;

    resetGrid();
    $("ens-view").addEventListener("change", resetGrid);

    document.querySelectorAll("[data-range]").forEach((b) => {
      b.addEventListener("click", () => {
        const today = new Date();
        let from = new Date(today), to = new Date(today);
        const r = b.dataset.range;
        if (r === "ayer") { from.setDate(today.getDate() - 1); to = new Date(from); }
        if (r === "mespasado") { from = new Date(today.getFullYear(), today.getMonth() - 1, 1); to = new Date(today.getFullYear(), today.getMonth(), 0); }
        if (r === "estemes") { from = new Date(today.getFullYear(), today.getMonth(), 1); }
        if (r === "anopasado") { from = new Date(today.getFullYear() - 1, 0, 1); to = new Date(today.getFullYear() - 1, 11, 31); }
        if (r === "esteano") { from = new Date(today.getFullYear(), 0, 1); }
        $("ens-from").value = isoDate(from);
        $("ens-to").value = isoDate(to);
        document.querySelectorAll("[data-range]").forEach((x) => x.classList.toggle("is-active", x === b));
      });
    });

    $("ens-query").addEventListener("click", () => {
      const viewKey = $("ens-view").value;
      const v = ENSAYO_VIEWS[viewKey];
      const from = $("ens-from").value ? new Date($("ens-from").value + "T00:00:00") : null;
      const to = $("ens-to").value ? new Date($("ens-to").value + "T23:59:59") : null;
      const rows = v.rows.filter((r) => {
        const d = parseDate(r[v.dateIndex]);
        return (!from || (d && d >= from)) && (!to || (d && d <= to));
      });
      $("ens-rows").innerHTML = rows.length ? rows.map((r) => `
        <tr>${r.map((cell, i) => {
          if (i === 0 && viewKey === "vesa-002") {
            return `<td><span class="badge ${cell === "No conforme" ? "bad" : "ok"}">${esc(cell)}</span></td>`;
          }
          return `<td>${esc(cell)}</td>`;
        }).join("")}</tr>`).join("") : `<tr><td colspan="${v.columns.length}" class="empty-cell">No se encontraron ensayos con esos filtros.</td></tr>`;
    });
  }

  let auditTab = "programadas";
  const AUDIT_CATEGORIES = [
    { name: "Perímetro Externo", questions: [
      { text: "¿El cerco perimetral está completo y sin huecos?", criteria: "Cerco continuo, sin aberturas no autorizadas." },
      { text: "¿Las puertas de acceso cierran correctamente?", criteria: "Cerraduras operativas y control de acceso vigente." },
      { text: "¿La iluminación exterior está en funcionamiento?", criteria: "Todas las luminarias de la zona operativas." }
    ] },
    { name: "Comedor", questions: [
      { text: "¿Las superficies están limpias y desinfectadas?", criteria: "Mesas sin residuos y registro de limpieza al día." },
      { text: "¿El personal cumple la higiene de manos?", criteria: "Lavado de manos antes de manipular alimentos." },
      { text: "¿Los alimentos están correctamente almacenados?", criteria: "Temperatura y fecha de caducidad según procedimiento." }
    ] },
    { name: "Depósito", questions: [
      { text: "¿Los materiales están separados por lote y fecha?", criteria: "Identificación visible de lote, fecha y estado." },
      { text: "¿Se respeta la altura máxima de estibado?", criteria: "No superar la altura definida en el procedimiento." },
      { text: "¿Existen registros de temperatura y humedad?", criteria: "Registro diario completo y dentro de rango." }
    ] },
    { name: "Nave Productiva", questions: [
      { text: "¿Los equipos tienen calibración vigente?", criteria: "Certificado visible y no vencido." },
      { text: "¿Se cumple el procedimiento operativo?", criteria: "Secuencia de operación según ficha técnica." },
      { text: "¿El área está libre de objetos ajenos al proceso?", criteria: "Sin elementos extraños en la zona de producción." }
    ] },
    { name: "Logística", questions: [
      { text: "¿Los despachos coinciden con la orden de pedido?", criteria: "Código, cantidad y destino verificados." },
      { text: "¿La documentación de salida está completa?", criteria: "Guía de remisión y COA según corresponda." },
      { text: "¿Los productos están protegidos en el traslado interno?", criteria: "Embalaje íntegro y correctamente identificado." }
    ] },
    { name: "Transporte", questions: [
      { text: "¿El vehículo está limpio y en buen estado?", criteria: "Sin contaminantes, humedad o daños en la carga." },
      { text: "¿La temperatura de transporte está dentro de rango?", criteria: "Registro dentro de los límites del producto." },
      { text: "¿El conductor presenta credencial vigente?", criteria: "Licencia y autorización vigentes." }
    ] }
  ];

  /* Plantilla 5S según PDF "Auditoría IPP SPAC N° 28" */
  const AUDIT_CATEGORIES_5S = [
    { name: "Información (1,0)", questions: [
      { text: "P1 — Datos generales de la auditoría", criteria: "Línea 2 · Auditoría 5S · Fecha y responsables" },
      { text: "P2 — Equipo de auditoría", criteria: "Líder, integrantes y acompañantes identificados" },
      { text: "P3 — Alcance del sector evaluado", criteria: "Sector y fecha/hora de la auditoría definidos" }
    ] },
    { name: "1S - CLASIFICAR (1,0)", questions: [
      { text: "¿Existen materiales innecesarios acumulados en el sector xxxxx?", criteria: "Sólo lo necesario y en la cantidad correcta" },
      { text: "¿Existen materiales innecesarios acumulados en el sector yyyyy?", criteria: "Sólo lo necesario y en la cantidad correcta" },
      { text: "¿Existen materiales innecesarios acumulados en el sector zzzzz?", criteria: "Sólo lo necesario y en la cantidad correcta" }
    ] },
    { name: "2S - ORDENAR (1,0)", questions: [
      { text: "¿Hay materiales fuera de su lugar y/o sin identificar en el sector xxxxx?", criteria: "Un lugar para cada cosa y cada cosa en su lugar" },
      { text: "¿Hay materiales fuera de su lugar y/o sin identificar en el sector yyyyy?", criteria: "Un lugar para cada cosa y cada cosa en su lugar" },
      { text: "¿Hay materiales fuera de su lugar y/o sin identificar en el sector zzzz?", criteria: "Un lugar para cada cosa y cada cosa en su lugar" }
    ] },
    { name: "3S - LIMPIAR / REPARAR (1,0)", questions: [
      { text: "¿Existen instalaciones/materiales con falta de higiene y/o mantenimiento en el sector xxxx?", criteria: "Un buen ambiente de trabajo" },
      { text: "¿Existen instalaciones/materiales con falta de higiene y/o mantenimiento en el sector yyyyy?", criteria: "Un buen ambiente de trabajo" },
      { text: "¿Existen instalaciones/materiales con falta de higiene y/o mantenimiento en el sector zzzz?", criteria: "Un buen ambiente de trabajo" }
    ] }
  ];

  const RESULT_OPTIONS_DEFAULT = [["", "Sin resultado"], ["ok", "Conforme"], ["nc", "No conforme"], ["obs", "Observación"], ["na", "No aplica"]];
  const RESULT_OPTIONS_5S = [
    ["", "Sin resultado"], ["76", "Insatisfactorio (76)"], ["86", "Bueno (86)"],
    ["96", "Muy bueno (96)"], ["100", "Excelente (100)"], ["na", "No aplica"]
  ];

  let currentRunAudit = null;
  let activeCategories = AUDIT_CATEGORIES;
  let activeOptions = RESULT_OPTIONS_DEFAULT;
  let runAnswers = {};

  function renderAuditorias() {
    const rows = SECTIONS.auditorias.rows;
    const groups = {
      programadas: rows.filter((r) => r[4] === "warn"),
      parcial: rows.filter((r) => r[4] === "info"),
      realizadas: rows.filter((r) => r[4] === "ok")
    };
    $("section-content").innerHTML = `
      <div class="section-head"><h2>Planificación de auditorías</h2><p>Seleccione una auditoría para cargar los resultados de las categorías y preguntas.</p></div>
      <div class="audit-tabs">
        ${[["programadas", "Programadas"], ["parcial", "Parcial"], ["realizadas", "Realizadas"]].map(([k, label]) =>
          `<button type="button" class="audit-tab${auditTab === k ? " is-active" : ""}" data-tab="${k}">${label} <b>${groups[k].length}</b></button>`).join("")}
      </div>
      <div class="panel"><div id="audit-tab-content"></div></div>`;

    const showTab = () => {
      const list = groups[auditTab];
      document.querySelectorAll(".audit-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === auditTab));
      $("audit-tab-content").innerHTML = `
        <div class="table-wrap"><table>
          <thead><tr><th>Código</th><th>Alcance</th><th>Fecha</th><th>Auditor</th><th>Estado</th><th></th></tr></thead>
          <tbody>${list.length ? list.map((r) => {
            const st = STATUS[r[4]] || STATUS.info;
            return `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
              <td><span class="badge ${st.cls}">${esc(SECTIONS.auditorias.status[r[4]] || st.label)}</span></td>
              <td><button type="button" class="btn btn-outline" data-open="${esc(r[0])}">Abrir auditoría</button></td></tr>`;
          }).join("") : `<tr><td colspan="6" class="empty-cell">No hay auditorías en este estado.</td></tr>`}</tbody>
        </table></div>`;
      document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openAuditRun(b.dataset.open)));
    };

    document.querySelectorAll(".audit-tab").forEach((b) => {
      b.addEventListener("click", () => { auditTab = b.dataset.tab; showTab(); });
    });
    showTab();
  }

  function openAuditRun(code) {
    currentRunAudit = SECTIONS.auditorias.rows.find((r) => r[0] === code);
    if (!currentRunAudit) return;
    activeCategories = is5S() ? AUDIT_CATEGORIES_5S : AUDIT_CATEGORIES;
    activeOptions = is5S() ? RESULT_OPTIONS_5S : RESULT_OPTIONS_DEFAULT;
    try { runAnswers = JSON.parse(sessionStorage.getItem("web_audit_run_" + code) || "{}") || {}; }
    catch (e) { runAnswers = {}; }
    renderAuditRun();
    showView("audit-run");
  }

  const RESULT_LABELS = {
    ok: "Conforme", nc: "No conforme", obs: "Observación", na: "No aplica",
    76: "Insatisfactorio (76)", 86: "Bueno (86)", 96: "Muy bueno (96)", 100: "Excelente (100)"
  };
  const THUMB_DOWN = `<span class="thumb-icon bad" role="img" aria-label="Por debajo de lo aceptable"></span>`;
  const THUMB_UP = `<span class="thumb-icon ok" role="img" aria-label="Conforme"></span>`;
  const resultIcon = (result) => isNc(result) ? THUMB_DOWN : (isOk(result) ? THUMB_UP : "");

  const is5S = () => !!(currentRunAudit && currentRunAudit[0].indexOf("028") !== -1);
  const isOk = (r) => is5S() ? ["86", "96", "100"].indexOf(r) !== -1 : r === "ok";
  const isNc = (r) => is5S() ? r === "76" : r === "nc";
  const isNa = (r) => r === "na";

  function totalQuestions() { return activeCategories.reduce((n, c) => n + c.questions.length, 0); }
  function answeredCount() { return Object.values(runAnswers).filter((a) => a && a.result).length; }

  function scoreOf(result) {
    if (!result || result === "na") return null;
    if (is5S()) { const v = Number(result); return isNaN(v) ? null : v; }
    if (result === "ok") return 100;
    if (result === "obs") return 50;
    if (result === "nc") return 0;
    return null;
  }

  function categoryStats(ci) {
    const qs = activeCategories[ci].questions.map((_, qi) => runAnswers[ci + "-" + qi] || {});
    const answered = qs.filter((a) => a.result && a.result !== "na").length;
    const scores = qs.map((a) => scoreOf(a.result)).filter((v) => v !== null);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    return { answered, total: qs.length, avg };
  }

  function overallEstimate() {
    const avgs = activeCategories.map((_, ci) => categoryStats(ci).avg).filter((v) => v !== null);
    return avgs.length ? Math.round(avgs.reduce((a, b) => a + b, 0) / avgs.length) : null;
  }

  function updateCategoryMetas() {
    document.querySelectorAll(".cat-card").forEach((card) => {
      const meta = card.querySelector(".cat-meta");
      if (!meta) return;
      const st = categoryStats(Number(card.dataset.cat));
      meta.textContent = `${st.answered}/${st.total} respondidas · ${st.avg === null ? "—" : st.avg + "%"}`;
    });
  }

  function updateProgress() {
    const text = $("run-progress-text");
    if (!text) return;
    const n = answeredCount(), total = totalQuestions();
    text.textContent = `${n} de ${total} preguntas respondidas`;
    $("run-progress-bar").style.width = (total ? (n / total) * 100 : 0) + "%";
    const estimate = overallEstimate();
    $("run-estimate-value").textContent = estimate === null ? "—" : estimate + "%";
    updateCategoryMetas();
  }

  function validateRun() {
    const errors = [];
    activeCategories.forEach((cat, ci) => cat.questions.forEach((q, qi) => {
      const key = ci + "-" + qi;
      const a = runAnswers[key] || {};
      const tag = `${cat.name} · P${qi + 1}`;
      if (!a.result) { errors.push(tag + ": sin resultado"); return; }
      if (!isOk(a.result)) {
        if (!(a.note || "").trim()) errors.push(tag + ": falta observación/justificación");
        if (isNc(a.result) && !is5S()) {
          if (!a.severity) errors.push(tag + ": falta severidad");
          if (!(a.action || "").trim()) errors.push(tag + ": falta acción correctiva");
          if (!a.photo) errors.push(tag + ": falta evidencia fotográfica");
        }
      }
    }));
    return errors;
  }

  function renderAuditRun() {
    const row = currentRunAudit;
    const answers = (key) => runAnswers[key] || {};
    const options = activeOptions;
    const sev = [["", "Seleccione severidad"], ["critica", "Crítica"], ["mayor", "Mayor"], ["menor", "Menor"]];

    $("audit-run-content").innerHTML = `
      <div class="audit-run-head">
        <div><h1>${esc(row[0])}</h1><p>${esc(row[1])} · ${esc(row[2])} · Auditor: ${esc(row[3])}</p></div>
        <button type="button" class="btn btn-outline" id="run-pdf"><img src="assets/icons/fa-file-arrow-down.svg" alt="" /> Descargar PDF</button>
      </div>
      <div class="run-progress">
        <div class="run-progress-label">
          <span>Aproximación de la auditoría: <b id="run-estimate-value">—</b> <small>(promedio por categoría)</small></span>
          <span id="run-progress-text"></span>
        </div>
        <div class="run-progress-bar"><i id="run-progress-bar"></i></div>
      </div>
      <div class="panel">
        ${activeCategories.map((cat, ci) => {
          const st = categoryStats(ci);
          const collapsed = st.total > 0 && st.answered === st.total;
          return `<div class="cat-card${collapsed ? " is-collapsed" : ""}" data-cat="${ci}">
            <button type="button" class="cat-head" data-toggle="${ci}" aria-expanded="${!collapsed}">
              <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5H7Z"/></svg>
              <span class="cat-name">${esc(cat.name)}</span>
              <span class="cat-meta"></span>
            </button>
            <div class="cat-questions">
            ${cat.questions.map((q, qi) => {
              const key = ci + "-" + qi;
              const a = answers(key);
              const needsNote = a.result && !isOk(a.result);
              const needsNc = isNc(a.result) && !is5S();
              return `<div class="question${needsNote ? " needs-note" : ""}${needsNc ? " needs-nc" : ""}">
                <div class="question-text"><b>PREGUNTA ${qi + 1}</b>${esc(q.text)} <span class="result-marker">${resultIcon(a.result)}</span><small class="criteria"><b>Criterio:</b> ${esc(q.criteria)}</small></div>
                <select data-result="${key}">${options.map(([v, l]) => `<option value="${v}"${a.result === v ? " selected" : ""}>${l}</option>`).join("")}</select>
                <div class="evidence">
                  <button type="button" class="evidence-btn" data-capture="${key}" title="Capturar evidencia">
                    <img src="assets/icons/fa-camera.svg" alt="" />
                  </button>
                  <input type="file" accept="image/*" capture="environment" data-file="${key}" hidden />
                  ${a.photo ? `<img class="evidence-preview" src="${a.photo}" alt="Evidencia" />` : ""}
                </div>
                <label class="obs-label">Observación <span class="req">*</span></label>
                <textarea data-note="${key}" placeholder="Describa el hallazgo o la justificación...">${esc(a.note || "")}</textarea>
                <div class="nc-fields">
                  <label>Severidad<select data-severity="${key}">${sev.map(([v, l]) => `<option value="${v}"${a.severity === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
                  <label>Responsable<input type="text" data-responsible="${key}" value="${esc(a.responsible || "")}" placeholder="Nombre" /></label>
                  <label>Plazo<input type="date" data-due="${key}" value="${esc(a.due || "")}" /></label>
                  <label>Acción correctiva<textarea data-action="${key}" placeholder="Acción a realizar">${esc(a.action || "")}</textarea></label>
                </div>
              </div>`;
            }).join("")}
            </div>
          </div>`;
        }).join("")}
        <div class="general-obs">
          <label for="run-general">Observaciones generales</label>
          <textarea id="run-general" placeholder="Observaciones generales de la auditoría...">${esc(runAnswers._general || "")}</textarea>
        </div>
        <div class="run-footer">
          <button type="button" class="btn btn-ghost" id="run-back">Volver a auditorías</button>
          <button type="button" class="btn btn-primary" id="run-save">Guardar y continuar pendiente</button>
          <button type="button" class="btn btn-outline" id="run-review">Revisar y finalizar</button>
        </div>
      </div>`;

    updateProgress();
    document.querySelectorAll(".cat-head").forEach((head) => {
      head.addEventListener("click", () => {
        const card = head.closest(".cat-card");
        const collapsed = card.classList.toggle("is-collapsed");
        head.setAttribute("aria-expanded", String(!collapsed));
      });
    });
    const bind = (attr, prop, event) => {
      document.querySelectorAll(`[data-${attr}]`).forEach((el) => el.addEventListener(event, () => {
        const key = el.dataset[attr];
        if (!runAnswers[key]) runAnswers[key] = {};
        runAnswers[key][prop] = el.value;
      }));
    };
    document.querySelectorAll("[data-result]").forEach((el) => el.addEventListener("change", () => {
      const key = el.dataset.result;
      if (!runAnswers[key]) runAnswers[key] = {};
      runAnswers[key].result = el.value;
      const card = el.closest(".question");
      card.classList.toggle("needs-note", el.value !== "" && el.value !== "ok");
      card.classList.toggle("needs-nc", isNc(el.value) && !is5S());
      const marker = card.querySelector(".result-marker");
      if (marker) marker.innerHTML = resultIcon(el.value);
      updateProgress();
    }));
    bind("note", "note", "input");
    bind("severity", "severity", "change");
    bind("responsible", "responsible", "input");
    bind("due", "due", "change");
    bind("action", "action", "input");
    $("run-general").addEventListener("input", (e) => { runAnswers._general = e.target.value; });
    document.querySelectorAll("[data-capture]").forEach((el) => {
      el.addEventListener("click", () => {
        const input = document.querySelector(`[data-file="${el.dataset.capture}"]`);
        if (input) input.click();
      });
    });
    document.querySelectorAll("[data-file]").forEach((el) => {
      el.addEventListener("change", () => {
        const file = el.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const key = el.dataset.file;
          if (!runAnswers[key]) runAnswers[key] = {};
          runAnswers[key].photo = reader.result;
          const old = el.parentElement.querySelector(".evidence-preview");
          if (old) old.remove();
          const img = document.createElement("img");
          img.className = "evidence-preview";
          img.src = reader.result;
          img.alt = "Evidencia";
          el.parentElement.appendChild(img);
          toast("Evidencia capturada.");
        };
        reader.readAsDataURL(file);
      });
    });

    $("run-pdf").addEventListener("click", downloadAuditPdf);
    $("run-back").addEventListener("click", () => { showView("audit"); selectSection("auditorias"); });
    $("run-save").addEventListener("click", () => saveAuditRun(false));
    $("run-review").addEventListener("click", () => {
      const errors = validateRun();
      if (errors.length) { toast("Faltan datos: " + errors[0], true); return; }
      renderAuditReview();
    });
  }

  function renderAuditReview() {
    const row = currentRunAudit;
    const total = totalQuestions();
    const done = answeredCount();
    const ok = Object.values(runAnswers).filter((a) => a && isOk(a.result)).length;
    const nc = Object.values(runAnswers).filter((a) => a && isNc(a.result)).length;
    const na = Object.values(runAnswers).filter((a) => a && isNa(a.result)).length;
    const applicable = total - na;
    const pct = applicable ? Math.round((ok / applicable) * 100) : 0;

    const detail = activeCategories.map((cat, ci) => cat.questions.map((q, qi) => {
      const a = runAnswers[ci + "-" + qi] || {};
      return `<tr><td>${esc(cat.name)}</td><td>${esc(q.text)}</td><td>${resultIcon(a.result)} ${esc(RESULT_LABELS[a.result] || "—")}</td>
        <td>${esc(a.note || "—")}</td><td>${isNc(a.result) && !is5S() ? esc(a.severity || "") + " · " + esc(a.action || "") : "—"}</td>
        <td>${a.photo ? "Sí" : "No"}</td></tr>`;
    }).join("")).join("");

    $("audit-run-content").innerHTML = `
      <div class="audit-run-head">
        <div><h1>Revisión de la auditoría</h1><p>${esc(row[0])} · ${esc(row[1])} · ${esc(row[2])}</p></div>
        <button type="button" class="btn btn-outline" id="review-pdf"><img src="assets/icons/fa-file-arrow-down.svg" alt="" /> Descargar PDF</button>
      </div>
      <div class="kpis">
        <div class="kpi info"><span>Preguntas aplicables</span><strong>${applicable}</strong><small>${done} respondidas · ${na} N/A</small></div>
        <div class="kpi ok"><span>Conforme</span><strong>${ok}</strong><small>Cumplimiento ${pct}%</small></div>
        <div class="kpi warn"><span>No conforme</span><strong>${nc}</strong><small>${is5S() ? "Insatisfactorio (76)" : "Con acción correctiva"}</small></div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Resumen por categoría</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Categoría</th><th>Aplicables</th><th>Conforme</th><th>NC</th><th>Cumplimiento</th></tr></thead><tbody>
        ${activeCategories.map((cat, ci) => {
          const qs = cat.questions.map((q, qi) => runAnswers[ci + "-" + qi] || {});
          const cok = qs.filter((a) => isOk(a.result)).length;
          const cnc = qs.filter((a) => isNc(a.result)).length;
          const cna = qs.filter((a) => isNa(a.result)).length;
          const cap = qs.length - cna;
          return `<tr><td><b>${esc(cat.name)}</b></td><td>${cap}</td><td>${cok}</td><td>${cnc}</td><td>${cap ? Math.round((cok / cap) * 100) : 0}%</td></tr>`;
        }).join("")}
        </tbody></table></div>
      </div>
      <div class="panel" style="margin-top:20px">
        <div class="panel-head"><h3>Detalle de respuestas</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Categoría</th><th>Pregunta</th><th>Resultado</th><th>Observación</th><th>Severidad / Acción</th><th>Evidencia</th></tr></thead><tbody>${detail}</tbody></table></div>
      </div>
      <div class="run-footer">
        <button type="button" class="btn btn-ghost" id="review-back">Volver a preguntas</button>
        <button type="button" class="btn btn-primary" id="review-finish">Finalizar auditoría</button>
      </div>`;
    $("review-back").addEventListener("click", renderAuditRun);
    $("review-finish").addEventListener("click", () => saveAuditRun(true));
    $("review-pdf").addEventListener("click", downloadAuditPdf);
  }

  function buildAuditReport() {
    const row = currentRunAudit;
    const total = totalQuestions();
    const ok = Object.values(runAnswers).filter((a) => a && isOk(a.result)).length;
    const nc = Object.values(runAnswers).filter((a) => a && isNc(a.result)).length;
    const na = Object.values(runAnswers).filter((a) => a && isNa(a.result)).length;
    const applicable = total - na;
    const pct = applicable ? Math.round((ok / applicable) * 100) : 0;

    const categories = activeCategories.map((cat, ci) => {
      const questions = cat.questions.map((q, qi) => ({ q, qi, a: runAnswers[ci + "-" + qi] || {} }))
        .filter((x) => !isNa(x.a.result));
      if (!questions.length) return "";
      return `<div class="rep-block">
        <h3>${esc(cat.name)}</h3>
        ${questions.map(({ q, qi, a }) => `
          <div class="rep-q">
            <div class="rep-q-title">${qi + 1}. ${esc(q.text)}</div>
            <div class="rep-q-result">${resultIcon(a.result)} Resultado: <b>${esc(RESULT_LABELS[a.result] || "—")}</b></div>
            ${a.note ? `<div class="rep-q-note">Observación: ${esc(a.note)}</div>` : ""}
            <div class="rep-evidence">
              <span>Evidencia</span>
              ${a.photo ? `<img src="${a.photo}" alt="Evidencia" />` : `<div class="rep-evidence-space"></div>`}
            </div>
          </div>`).join("")}
      </div>`;
    }).join("");

    const actions = [];
    activeCategories.forEach((cat, ci) => cat.questions.forEach((q, qi) => {
      const a = runAnswers[ci + "-" + qi] || {};
      if (isNc(a.result) && !is5S()) actions.push({ cat: cat.name, q: qi + 1, text: q.text, a });
    }));
    const actionsHtml = actions.length ? actions.map((x) => `
      <div class="rep-action">
        <b>${esc(x.cat)} · Pregunta ${x.q}</b>
        <div>${esc(x.text)}</div>
        <div>Severidad: ${esc(x.a.severity || "—")} &nbsp; Responsable: ${esc(x.a.responsible || "—")} &nbsp; Plazo: ${esc(x.a.due || "—")}</div>
        <div>Acción solicitada: ${esc(x.a.action || "—")}</div>
      </div>`).join("") : `<p>No se solicitaron acciones correctivas.</p>`;

    const actionsBlock = is5S()
      ? `<div class="rep-block"><h3>Observaciones generales</h3><p>${esc(runAnswers._general || "—")}</p></div>`
      : `<div class="rep-block"><h3>Acciones solicitadas</h3>${actionsHtml}</div>`;
    const signatures = is5S()
      ? `Firma Auditado: ______________________ &nbsp;&nbsp; Firma Auditor: ______________________`
      : `Firma del auditor: ______________________ &nbsp;&nbsp; Responsable del área: ______________________`;

    return `<div class="rep-header">
        <img class="rep-logo" src="assets/icons/Logo.svg" alt="Druida S.A." />
        <div class="rep-heading">
          <h1>Informe final de auditoría ${esc(row[0])}</h1>
          <p>Druida S.A. · Sistema Integral de Gestión</p>
        </div>
        <div class="rep-score"><b>${pct}%</b><span>Cumplimiento final</span></div>
      </div>
      <div class="rep-meta">
        <p><b>Alcance:</b> ${esc(row[1])}</p>
        <p><b>Fecha:</b> ${esc(row[2])}</p>
        <p><b>Responsable auditor:</b> ${esc(row[3])}</p>
        ${is5S() ? `<p><b>Equipo:</b> Líder: ______________________ &nbsp; Integrante: ______________________ &nbsp; Acompañantes: ______________________</p>` : ""}
      </div>
      <div class="rep-block"><h2>Detalle de categorías, preguntas y resultados</h2>${categories}</div>
      ${actionsBlock}
      <p class="report-sign">${signatures}</p>`;
  }

  function downloadAuditPdf() {
    let report = $("audit-report");
    if (!report) { report = document.createElement("div"); report.id = "audit-report"; document.body.appendChild(report); }
    report.innerHTML = buildAuditReport();
    const overlay = $("download-overlay");
    $("download-title").textContent = "Generando informe PDF";
    $("download-percent").textContent = "0%";
    $("download-bar").style.width = "0%";
    overlay.hidden = false;
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + 12);
      $("download-percent").textContent = p + "%";
      $("download-bar").style.width = p + "%";
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(() => { overlay.hidden = true; window.print(); }, 400);
      }
    }, 180);
  }

  function saveAuditRun(finish) {
    sessionStorage.setItem("web_audit_run_" + currentRunAudit[0], JSON.stringify(runAnswers));
    currentRunAudit[4] = finish ? "ok" : "info";
    toast(finish ? "Auditoría finalizada." : "Auditoría guardada como pendiente.");
    showView("audit");
    selectSection("auditorias");
  }

  const NC_STATES = [
    { key: "pendiente", label: "Pendiente", icon: "fa-hourglass-half.svg" },
    { key: "cerrada", label: "Cerradas", icon: "fa-lock.svg" },
    { key: "esperando", label: "Esperando Verificación", icon: "fa-circle-half-stroke.svg" },
    { key: "verificada", label: "Verificadas", icon: "fa-circle-check.svg" }
  ];
  const NC_DISPOSITIONS = [
    { key: "aprobado2da", label: "Aprobado en 2da instancia", icon: "fa-check-double.svg" },
    { key: "rechazada", label: "Rechazada", icon: "fa-xmark.svg" },
    { key: "reprocesar", label: "Reprocesar", icon: "fa-arrow-rotate-right.svg" },
    { key: "decomisar", label: "Decomisar", icon: "fa-box-archive.svg" },
    { key: "donar", label: "Donar", icon: "fa-hand-holding-heart.svg" }
  ];
  let ncTab = "pendiente";
  let ncSelected = -1;

  function ncStatuses() {
    try { return JSON.parse(sessionStorage.getItem("web_nc_estados") || "{}"); }
    catch (e) { return {}; }
  }
  function ncStatus(code) {
    return ncStatuses()[code] || (SECTIONS.nc.rows.find((r) => r[0] === code) || [])[4] || "pendiente";
  }
  function setNcStatus(code, status) {
    const all = ncStatuses();
    all[code] = status;
    sessionStorage.setItem("web_nc_estados", JSON.stringify(all));
  }
  function ncDispositions() {
    try { return JSON.parse(sessionStorage.getItem("web_nc_disposiciones") || "{}"); }
    catch (e) { return {}; }
  }
  function ncRowsFor(state) {
    return SECTIONS.nc.rows.filter((r) => ncStatus(r[0]) === state);
  }

  function renderNC() {
    const rows = SECTIONS.nc.rows;
    const isProvider = currentAccessType === "proveedor";
    const saved = JSON.parse(sessionStorage.getItem("web_nc_acciones") || "[]");

    /* Gráfico + línea de tendencia (para ambos casos) */
    const counts = {};
    rows.forEach((r) => { counts[r[3]] = (counts[r[3]] || 0) + 1; });
    const dates = Object.keys(counts).sort();
    const max = Math.max.apply(null, Object.values(counts).concat([1]));
    const points = dates.map((d, i) => ({
      x: ((i + 0.5) / dates.length) * 100,
      y: 100 - (counts[d] / max) * 80 - 8
    }));
    const line = points.map((p) => `${p.x},${p.y}`).join(" ");

    const chart = `
      <div class="panel">
        <div class="panel-head"><h3>NCs por fecha</h3><p>Total: ${rows.length}</p></div>
        <div class="nc-chart">
          ${dates.map((d) => `<div class="bar"><b>${counts[d]}</b><i style="height:${(counts[d] / max) * 100}%"></i><span>${esc(d)}</span></div>`).join("")}
          <svg class="nc-trend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points="${line}" fill="none" stroke="#0d2340" stroke-width="2" vector-effect="non-scaling-stroke" />
            ${points.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="1.6" fill="#0d2340" />`).join("")}
          </svg>
        </div>
        <div class="chart-legend"><span class="legend-bars"></span> NC por fecha <span class="legend-line"></span> Tendencia</div>
      </div>`;

    const savedByCode = {};
    saved.forEach((s) => { savedByCode[s.code] = s; });
    const dispByCode = ncDispositions();
    const treatmentOf = (code) => {
      const s = savedByCode[code];
      if (!s) return "—";
      return `${s.action || "—"}${s.responsable ? " · " + s.responsable : ""}${s.fechaCumplimiento ? " · " + s.fechaCumplimiento : ""}${s.file ? " · Adjunto" : ""}`;
    };
    const dispositionOf = (code) => {
      const d = dispByCode[code];
      if (!d) return "—";
      const parts = NC_DISPOSITIONS.filter((x) => Number(d[x.key]) > 0).map((x) => x.label.split(" ")[0] + ": " + d[x.key]);
      return parts.length ? parts.join(", ") : "—";
    };

    const ncTable = (list, selectable, extraHead, extraCell) => `
      <div class="table-wrap"><table><thead><tr><th>Código</th><th>Descripción</th><th>Área</th><th>Fecha</th><th>Cantidad</th><th>Estado</th><th>Tratamiento</th><th>Cantidades dispuestas</th>${extraHead || ""}</tr></thead><tbody>
      ${list.length ? list.map((r, i) => {
        const st = SECTIONS.nc.status[ncStatus(r[0])] || { label: ncStatus(r[0]), cls: "info" };
        return `<tr${selectable ? ` class="nc-row" data-nc="${i}"` : ""}><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${r[5]} und</td><td><span class="badge ${st.cls}">${esc(st.label)}</span></td><td class="nc-cell-small">${esc(treatmentOf(r[0]))}</td><td class="nc-cell-small">${esc(dispositionOf(r[0]))}</td>${extraCell ? extraCell(r) : ""}</tr>`;
      }).join("") : `<tr><td colspan="${extraHead ? 9 : 8}" class="empty-cell">No hay NC en este estado.</td></tr>`}
      </tbody></table></div>`;

    const dispositionPanel = `
      <div class="panel" style="margin-top:20px">
        <div class="panel-head"><h3>Disposición de cantidades</h3><p id="nc-selected">Seleccione una NC pendiente en la tabla anterior</p></div>
        <div id="nc-disposition" hidden>
          <div class="nc-total">Cantidad total: <b id="nc-total">0</b> und &nbsp;·&nbsp; Restante: <b id="nc-restante">0</b> und</div>
          <div class="disp-grid">
            ${NC_DISPOSITIONS.map((d) => `<label class="disp-item"><img src="assets/icons/${d.icon}" alt="" /><span>${esc(d.label)}</span><input type="number" min="0" data-disp="${d.key}" placeholder="0" /></label>`).join("")}
          </div>
          <div class="nc-form" style="padding-top:16px">
            <label for="nc-causas">Análisis de las causas</label>
            <textarea id="nc-causas" placeholder="Describa las causas que originaron la no conformidad"></textarea>
            <label for="nc-accion">Tratamiento</label>
            <textarea id="nc-accion" placeholder="Describa el tratamiento propuesto"></textarea>
            <div class="nc-form-row">
              <label for="nc-responsable">Responsable<input type="text" id="nc-responsable" placeholder="Nombre del responsable" /></label>
              <label for="nc-fecha-cump">Fecha de cumplimiento<input type="date" id="nc-fecha-cump" /></label>
            </div>
            <label for="nc-archivo">Adjunto del tratamiento</label>
            <input type="file" id="nc-archivo" />
            <div class="nc-form-actions">
              <button type="button" class="btn btn-ghost" id="nc-guardar">Guardar</button>
              <button type="button" class="btn btn-primary" id="nc-enviar">Enviar a verificación</button>
            </div>
          </div>
        </div>
      </div>`;

    const renderTab = () => {
      document.querySelectorAll(".nc-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === ncTab));
      const list = ncRowsFor(ncTab);
      let html = ncTable(list, ncTab === "pendiente");

      if (ncTab === "pendiente") html += dispositionPanel;

      if (ncTab === "esperando") {
        html = ncTable(list, false, "<th>Acción</th>", (r) => `<td><button type="button" class="btn btn-outline" data-verify="${esc(r[0])}">Verificar</button></td>`);
      }

      if (ncTab === "verificada") {
        const treated = saved.map((s) => [s.code, s.causas || "—", s.action || "—", s.responsable || "—", s.fechaCumplimiento || "—", s.file || "—", dispositionOf(s.code)]);
        html += `<div class="panel" style="margin-top:20px">
          <div class="panel-head"><h3>NC Tratadas</h3><p>${treated.length} registros</p></div>
          <div class="table-wrap"><table><thead><tr><th>Código</th><th>Causas</th><th>Tratamiento</th><th>Responsable</th><th>Cumplimiento</th><th>Adjunto</th><th>Cantidades</th></tr></thead><tbody>
          ${treated.length ? treated.map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? "" : "nc-cell-small"}">${i === 0 ? "<b>" + esc(c) + "</b>" : esc(c)}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="7" class="empty-cell">Aún no hay NC verificadas.</td></tr>`}
          </tbody></table></div>
        </div>`;
      }

      $("nc-tab-content").innerHTML = html;
      ncSelected = -1;

      if (ncTab !== "pendiente") {
        document.querySelectorAll("[data-verify]").forEach((b) => {
          b.addEventListener("click", () => {
            setNcStatus(b.dataset.verify, "verificada");
            const all = JSON.parse(sessionStorage.getItem("web_nc_acciones") || "[]");
            const item = all.find((s) => s.code === b.dataset.verify);
            if (item) item.estado = "Verificada";
            sessionStorage.setItem("web_nc_acciones", JSON.stringify(all));
            toast("NC verificada: " + b.dataset.verify + ".");
            renderNC();
          });
        });
        return;
      }

      const pending = list;
      const computeRestante = () => {
        const total = Number($("nc-total").textContent) || 0;
        let sum = 0;
        document.querySelectorAll("[data-disp]").forEach((i) => { sum += Number(i.value) || 0; });
        const rest = $("nc-restante");
        rest.textContent = total - sum;
        rest.classList.toggle("negative", total - sum < 0);
      };
      document.querySelectorAll("[data-disp]").forEach((i) => i.addEventListener("input", computeRestante));

      document.querySelectorAll(".nc-row").forEach((el) => {
        el.addEventListener("click", () => {
          ncSelected = Number(el.dataset.nc);
          document.querySelectorAll(".nc-row").forEach((x) => x.classList.toggle("is-active", x === el));
          const r = pending[ncSelected];
          $("nc-selected").textContent = r[0] + " — " + r[1];
          $("nc-total").textContent = r[5];
          $("nc-disposition").hidden = false;
          const existing = ncDispositions()[r[0]] || {};
          document.querySelectorAll("[data-disp]").forEach((i) => { i.value = existing[i.dataset.disp] || ""; });
          const prev = saved.filter((s) => s.code === r[0]).pop() || {};
          $("nc-causas").value = prev.causas || "";
          $("nc-accion").value = prev.action || "";
          $("nc-responsable").value = prev.responsable || "";
          $("nc-fecha-cump").value = prev.fechaCumplimiento || "";
          $("nc-archivo").value = "";
          computeRestante();
        });
      });

      const persist = (enviar) => {
        if (ncSelected < 0) { toast("Seleccione una NC pendiente.", true); return; }
        const r = pending[ncSelected];
        const causas = $("nc-causas").value.trim();
        const action = $("nc-accion").value.trim();
        const responsable = $("nc-responsable").value.trim();
        const fechaCumplimiento = $("nc-fecha-cump").value;
        const file = $("nc-archivo").files[0] ? $("nc-archivo").files[0].name : "";
        if (!causas) { toast("Ingrese el análisis de las causas.", true); return; }
        if (!action) { toast("Ingrese el tratamiento propuesto.", true); return; }
        if (!responsable) { toast("Ingrese el responsable.", true); return; }
        if (!fechaCumplimiento) { toast("Ingrese la fecha de cumplimiento.", true); return; }
        if (enviar && !file) { toast("Adjunte el archivo del tratamiento para enviar a verificación.", true); return; }
        const cantidades = {};
        let sum = 0;
        document.querySelectorAll("[data-disp]").forEach((i) => {
          cantidades[i.dataset.disp] = Number(i.value) || 0;
          sum += Number(i.value) || 0;
        });
        if (sum > Number(r[5])) { toast("Las cantidades superan el total de la NC.", true); return; }
        saved.push({
          code: r[0], causas, action, responsable, fechaCumplimiento, file,
          date: new Date().toLocaleDateString("es-ES"),
          estado: enviar ? "Esperando verificación" : "Guardado",
          cantidades
        });
        sessionStorage.setItem("web_nc_acciones", JSON.stringify(saved));
        const allDisp = ncDispositions();
        allDisp[r[0]] = cantidades;
        sessionStorage.setItem("web_nc_disposiciones", JSON.stringify(allDisp));
        if (enviar) setNcStatus(r[0], "esperando");
        toast(enviar ? "NC enviada a verificación: " + r[0] + "." : "Disposición guardada para " + r[0] + ".");
        renderNC();
      };
      $("nc-guardar").addEventListener("click", () => persist(false));
      $("nc-enviar").addEventListener("click", () => persist(true));
    };

    $("section-content").innerHTML = `
      <div class="section-head"><h2>No conformes de ${esc(isProvider ? "proveedor" : (currentPlanta || "la planta/conexión"))}</h2><p>Evolución y seguimiento de las no conformidades.</p></div>
      ${chart}
      <div class="nc-tabs">
        ${NC_STATES.map((st) => {
          const count = ncRowsFor(st.key).length;
          return `<button type="button" class="nc-tab${ncTab === st.key ? " is-active" : ""}" data-tab="${st.key}">
            <img src="assets/icons/${st.icon}" alt="" />${esc(st.label)} <b>${count}</b></button>`;
        }).join("")}
      </div>
      <div class="panel" id="nc-tab-content"></div>`;

    document.querySelectorAll(".nc-tab").forEach((b) => b.addEventListener("click", () => { ncTab = b.dataset.tab; renderTab(); }));
    renderTab();
  }

  /* ---------- Asistente Ingreso de Ensayo (3 pasos) ---------- */
  const PRODUCTS = [
    { code: "LATAX350", name: "Lata Aluminio x 350ml", version: 4 },
    { code: "PET500", name: "Botella PET x 500ml", version: 2 },
    { code: "CAJA12", name: "Caja cartón x 12 und", version: 1 }
  ];
  let wizard = { step: 1, product: null, data: {} };
  const ENSAYO_LIMITS = {
    "w-r1": { min: 8, max: 11 },
    "w-r2": { min: 8, max: 11 },
    "w-r3": { min: 8, max: 11 },
    "w-alto": { min: 13, max: 14 },
    "w-diametro": { min: 5, max: 5.5 }
  };

  function checkLimit(id) {
    const input = $(id), limit = ENSAYO_LIMITS[id];
    if (!input || !limit) return false;
    const raw = input.value.trim().replace(",", ".");
    const value = raw === "" ? null : Number(raw);
    const invalid = value !== null && (isNaN(value) || value < limit.min || value > limit.max);
    input.classList.toggle("out-of-range", invalid);
    const msg = document.querySelector(`[data-limit-error="${id}"]`);
    if (msg) msg.textContent = invalid ? "No conforme: fuera de los límites." : "";
    return invalid;
  }

  function outOfRangeFields() {
    return Object.keys(ENSAYO_LIMITS).filter((id) => {
      const raw = $(id).value.trim().replace(",", ".");
      if (raw === "") return false;
      const value = Number(raw);
      const l = ENSAYO_LIMITS[id];
      return isNaN(value) || value < l.min || value > l.max;
    });
  }

  function showAlert(title, message) {
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = message;
    $("modal-foot").innerHTML = `<button type="button" class="btn btn-danger" id="alert-accept">Aceptar</button>`;
    $("modal-backdrop").hidden = false;
    $("alert-accept").focus();
    $("alert-accept").addEventListener("click", () => { $("modal-backdrop").hidden = true; });
  }

  function setWizardStep(n) {
    wizard.step = n;
    document.querySelectorAll(".wiz-step").forEach((s, i) => s.classList.toggle("is-active", i === n - 1));
    document.querySelectorAll("#wiz-progress span").forEach((s, i) => {
      s.classList.toggle("is-active", i === n - 1);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderProducts() {
    const q = $("w-query").value.trim().toLowerCase();
    const table = $("w-products-table");
    if (!q) {
      table.hidden = true;
      $("w-products").innerHTML = "";
      return;
    }
    const field = $("w-field").value;
    const list = PRODUCTS.filter((p) => (field === "codigo" ? p.code : p.name).toLowerCase().includes(q));
    table.hidden = false;
    $("w-products").innerHTML = list.map((p, i) => `
      <tr><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td>${p.version}</td>
      <td><button type="button" class="btn btn-primary" data-product="${i}">Seleccionar</button></td></tr>`).join("") ||
      `<tr><td colspan="4">No se encontraron productos.</td></tr>`;
    document.querySelectorAll("[data-product]").forEach((b) => {
      b.addEventListener("click", () => {
        wizard.product = list[Number(b.dataset.product)];
        $("w-selects").hidden = false;
        updateContinuar();
        toast("Producto seleccionado: " + wizard.product.code + ".");
      });
    });
  }

  function wizardBanner() {
    const p = wizard.product || PRODUCTS[0];
    const d = wizard.data;
    return `${p.code} · ${p.name}/${$("w-etapa").value || "Recepción"}/${$("w-fuente").value || "Pepe"}/${$("w-protocolo").value || "Control REC"}`;
  }

  function wizardCard(label, value, highlight) {
    return `<div class="wiz-card${highlight ? " highlight" : ""}"><span>${esc(label)}</span><strong>${esc(value || "Sin ingresar")}</strong></div>`;
  }

  function renderWizardSummary() {
    const d = wizard.data;
    $("w-resumen-banner").textContent = wizardBanner();
    $("w-resumen-ids").innerHTML =
      wizardCard("Lote", d.lote) + wizardCard("Fecha de Recepción", d.fecha);
    const values = [d.r1, d.r2, d.r3].map((v) => parseFloat(String(v).replace(",", ".")) || 0);
    const avg = values.reduce((a, b) => a + b, 0) / 3;
    $("w-resumen-res").innerHTML =
      wizardCard("Resistencia 1", values[0] ? values[0] + " N" : "") +
      wizardCard("Resistencia 2", values[1] ? values[1] + " N" : "") +
      wizardCard("Resistencia 3", values[2] ? values[2] + " N" : "") +
      wizardCard("Promedio", avg ? avg.toFixed(2).replace(".", ",") + " N" : "", true);
    $("w-promo").textContent = `Promedio = (${values[0]} + ${values[1]} + ${values[2]}) ÷ 3 = ${avg.toFixed(2).replace(".", ",")} N`;
    $("w-resumen-dim").innerHTML =
      wizardCard("Alto", d.alto ? d.alto + " mm" : "") + wizardCard("Diámetro", d.diametro ? d.diametro + " mm" : "");
  }

  function updateContinuar() {
    const ready = !!(wizard.product && $("w-etapa").value && $("w-fuente").value && $("w-protocolo").value);
    const btn = $("w-continuar");
    btn.hidden = !ready;
    btn.disabled = !ready;
  }

  function openWizard() {
    wizard = { step: 1, product: null, data: {} };
    $("w-selects").hidden = true;
    updateContinuar();
    $("w-products-table").hidden = true;
    $("w-products").innerHTML = "";
    $("w-query").value = "";
    ["w-lote", "w-fecha", "w-r1", "w-r2", "w-r3", "w-alto", "w-diametro"].forEach((id) => {
      $(id).value = "";
      $(id).classList.remove("out-of-range");
    });
    document.querySelectorAll(".limit-error").forEach((el) => { el.textContent = ""; });
    renderProducts();
    setWizardStep(1);
    document.querySelectorAll(".wiz-nav-btn[data-go]").forEach((b) => b.classList.toggle("is-active", b.dataset.go === "ingreso"));
    showView("ingreso");
  }

  $("w-search-btn").addEventListener("click", renderProducts);
  $("w-query").addEventListener("input", renderProducts);
  ["w-etapa", "w-fuente", "w-protocolo"].forEach((id) => $(id).addEventListener("change", updateContinuar));
  Object.keys(ENSAYO_LIMITS).forEach((id) => $(id).addEventListener("input", () => checkLimit(id)));
  $("w-continuar").addEventListener("click", () => {
    if (!wizard.product || !$("w-etapa").value || !$("w-fuente").value || !$("w-protocolo").value) {
      toast("Complete producto, etapa, fuente y protocolo.", true);
      return;
    }
    wizard.data = {
      lote: $("w-lote").value.trim(),
      fecha: $("w-fecha").value,
      r1: $("w-r1").value, r2: $("w-r2").value, r3: $("w-r3").value,
      alto: $("w-alto").value, diametro: $("w-diametro").value
    };
    $("w-banner").textContent = wizardBanner();
    setWizardStep(2);
  });
  $("w-volver-2").addEventListener("click", () => setWizardStep(1));
  $("w-revisar").addEventListener("click", () => {
    const required = ["w-lote", "w-fecha", "w-r1", "w-r2", "w-r3"];
    if (required.some((id) => !$(id).value.trim())) { toast("Complete los campos obligatorios (*).", true); return; }
    wizard.data = {
      lote: $("w-lote").value.trim(), fecha: $("w-fecha").value,
      r1: $("w-r1").value, r2: $("w-r2").value, r3: $("w-r3").value,
      alto: $("w-alto").value, diametro: $("w-diametro").value
    };
    renderWizardSummary();
    setWizardStep(3);
  });
  $("w-volver-3").addEventListener("click", () => setWizardStep(2));
  $("w-confirmar").addEventListener("click", () => {
    const saved = JSON.parse(sessionStorage.getItem("web_ensayos") || "[]");
    const invalid = outOfRangeFields();
    const ncCode = invalid.length ? "NC-2026-" + String(100 + saved.length + 1).padStart(3, "0") : null;
    saved.push({
      producto: wizard.product.code,
      fecha: new Date().toISOString(),
      datos: wizard.data,
      nc: ncCode
    });
    sessionStorage.setItem("web_ensayos", JSON.stringify(saved));
    if (invalid.length) {
      const campos = invalid.map((id) => id.replace("w-", "")).join(", ");
      showAlert("Ensayo No conforme",
        `<p>El ensayo <b>${esc(wizard.product.code)}</b> resulta <b>No conforme</b> por no cumplir con los límites aceptables (${esc(campos)}).</p>
         <p>Se generó la no conformidad <b>${esc(ncCode)}</b>.</p>`);
    } else {
      toast("Ensayo registrado correctamente. Puede ingresar otro.");
    }
    openWizard();
  });
  document.querySelectorAll(".wiz-nav-btn").forEach((b) => {
    b.addEventListener("click", () => {
      if (b.dataset.go === "ingreso") { openWizard(); return; }
      document.querySelectorAll(".wiz-nav-btn").forEach((x) => x.classList.toggle("is-active", x === b));
      openSectionFromModule(b.dataset.go, "nav-" + b.dataset.go);
    });
  });
  $("wiz-logout").addEventListener("click", logout);
  $("audit-side-logout").addEventListener("click", logout);
  $("run-logout").addEventListener("click", logout);

  /* ---------- Eventos ---------- */
  ["dash-home", "audit-home", "wiz-home", "run-home"].forEach((id) => {
    const logo = $(id);
    if (!logo) return;
    const goHome = () => showView("dashboard");
    logo.addEventListener("click", goHome);
    logo.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goHome(); }
    });
  });

  $("login-form").addEventListener("submit", submitLogin);

  $("toggle-password").addEventListener("click", () => {
    const input = $("password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    $("toggle-password").setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña");
  });

  $("olvidar-pass").addEventListener("click", () => toast("Contacte al administrador para recuperar su contraseña.", true));

  document.querySelectorAll(".demo-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("usuario").value = btn.dataset.user;
      $("password").value = btn.dataset.pass;
      clearErrors();
      $("password").focus();
    });
  });

  $("usuario").addEventListener("input", () => {
    $("field-usuario").classList.remove("has-error");
    $("error-usuario").textContent = "";
  });
  $("password").addEventListener("input", () => {
    $("field-password").classList.remove("has-error");
    $("error-password").textContent = "";
  });
  $("planta").addEventListener("change", () => {
    $("field-planta").classList.remove("has-error");
    $("error-planta").textContent = "";
  });
  $("toggle-demo").addEventListener("click", () => {
    const box = $("demo-box");
    box.hidden = !box.hidden;
    $("toggle-demo").textContent = box.hidden ? "Credenciales de demostración" : "Ocultar credenciales";
  });

  if ($("add-audit-btn")) $("add-audit-btn").addEventListener("click", addAudit);
  document.querySelectorAll(".rail-btn[data-section]").forEach((b) => {
    b.addEventListener("click", () => {
      if (b.dataset.section === "datos") { openWizard(); return; }
      selectSection(b.dataset.section);
    });
  });
  if ($("rail-back")) $("rail-back").addEventListener("click", () => showView("dashboard"));

  function logout() {
    clearSession();
    currentUser = null;
    currentAudit = null;
    currentPlanta = "";
    currentAccessType = "";
    $("login-form").reset();
    clearErrors();
    $("password").type = "password";
    if ($("recordarme")) $("recordarme").checked = false;
    showView("login");
    $("usuario").focus();
    toast("Sesión cerrada correctamente.");
  }
  $("logout-btn").addEventListener("click", logout);
  $("audit-logout").addEventListener("click", logout);

  /* ---------- Inicio ---------- */
  const session = getSession();
  if (session) {
    const found = USERS.find((u) => u.user === session.user);
    if (found) {
      currentUser = found;
      currentPlanta = session.planta || "";
      currentAccessType = session.accessType || "";
      if (!currentAccessType && $("planta") && $("planta").value) {
        const pv = $("planta").value;
        currentAccessType = pv.indexOf("proveedor") !== -1 ? "proveedor" : pv.indexOf("conexion") !== -1 ? "conexion" : "planta";
      }
      if ($("planta")) {
        const opt = Array.from($("planta").options).find((o) => o.textContent === currentPlanta);
        if (opt) $("planta").value = opt.value;
      }
      if ($("recordarme")) $("recordarme").checked = !!session.remember;
      applyUserToUI();
      renderDashboard();
      showView("dashboard");
    }
  }
})();
