// ===== STATE =====
const state = {
  data: null,
  caller: {
    name: "",
    phoneCountry: "+36",
    phoneArea: "30",
    phoneNumber: "",
    type: "",
    gdpr: "",
    birth: "",
    mother: "",
    email: "",
    taxId: "",
    tajId: "",
    torzsId: "",
    bankAccount: "",
    zip: "",
    address: "",
    site: "",
    company: ""
  },
  currentCategory: null,
  currentIssue: null,
  checkedQuestions: [],
  notes: [],
  resolvedIssues: [],
  status: "Nyitott",
  forwardTo: ""
};

// ===== ELEMENTS =====
const els = {
  // Sidebar
  greetingText: document.getElementById("greetingText"),
  scriptButtons: document.getElementById("scriptButtons"),
  callerName: document.getElementById("callerName"),
  phoneCountry: document.getElementById("phoneCountry"),
  phoneArea: document.getElementById("phoneArea"),
  callerPhone: document.getElementById("callerPhone"),
  callerTypeSelect: document.getElementById("callerTypeSelect"),
  gdprSelect: document.getElementById("gdprSelect"),
  gdprNotice: document.getElementById("gdprNotice"),
  callerBirth: document.getElementById("callerBirth"),
  callerMother: document.getElementById("callerMother"),
  callerEmail: document.getElementById("callerEmail"),
  emailError: document.getElementById("emailError"),
  callerTaxId: document.getElementById("callerTaxId"),
  callerTajId: document.getElementById("callerTajId"),
  callerTorzsId: document.getElementById("callerTorzsId"),
  callerBankAccount: document.getElementById("callerBankAccount"),
  bankAccountHint: document.getElementById("bankAccountHint"),
  callerZip: document.getElementById("callerZip"),
  callerAddress: document.getElementById("callerAddress"),
  siteSelect: document.getElementById("siteSelect"),
  companySelect: document.getElementById("companySelect"),
  callerConfirmBtn: document.getElementById("callerConfirmBtn"),
  callerEditBtn: document.getElementById("callerEditBtn"),

  // Main
  mainTitle: document.getElementById("mainTitle"),
  statusPill: document.getElementById("statusPill"),
  complaintSelection: document.getElementById("complaintSelection"),
  complaintButtons: document.getElementById("complaintButtons"),
  otherIssueBtn: document.getElementById("otherIssueBtn"),
  flowSection: document.getElementById("flowSection"),
  backBtn: document.getElementById("backBtn"),
  currentComplaint: document.getElementById("currentComplaint"),
  flowHistory: document.getElementById("flowHistory"),
  currentQuestion: document.getElementById("currentQuestion"),
  questionText: document.getElementById("questionText"),
  questionOptions: document.getElementById("questionOptions"),
  questionInput: document.getElementById("questionInput"),
  inputAnswer: document.getElementById("inputAnswer"),
  inputSubmit: document.getElementById("inputSubmit"),
  infoBox: document.getElementById("infoBox"),
  infoNextBtn: document.getElementById("infoNextBtn"),
  finalAnswer: document.getElementById("finalAnswer"),
  answerText: document.getElementById("answerText"),
  actionBox: document.getElementById("actionBox"),
  actionText: document.getElementById("actionText"),
  forwardBox: document.getElementById("forwardBox"),
  forwardText: document.getElementById("forwardText"),
  nextIssueBtn: document.getElementById("nextIssueBtn"),
  copyAnswerBtn: document.getElementById("copyAnswerBtn"),
  informedCheckArea: document.getElementById("informedCheckArea"),
  informedCheck: document.getElementById("informedCheck"),
  informedCheckText: document.getElementById("informedCheckText"),

  // Knowledge Base
  knowledgeBase: document.getElementById("knowledgeBase"),
  kbBackBtn: document.getElementById("kbBackBtn"),
  kbTitle: document.getElementById("kbTitle"),
  kbHint: document.getElementById("kbHint"),
  kbCategoryButtons: document.getElementById("kbCategoryButtons"),
  kbCategoryOverview: document.getElementById("kbCategoryOverview"),

  // Notes Panel
  caseId: document.getElementById("caseId"),
  notesAuto: document.getElementById("notesAuto"),
  manualNote: document.getElementById("manualNote"),
  closeBtn: document.getElementById("closeBtn"),
  forwardBtn: document.getElementById("forwardBtn"),
  copyNotesBtn: document.getElementById("copyNotesBtn"),
  historyBtn: document.getElementById("historyBtn"),

  // Modals
  forwardModal: document.getElementById("forwardModal"),
  forwardName: document.getElementById("forwardName"),
  forwardSingle: document.getElementById("forwardSingle"),
  forwardMulti: document.getElementById("forwardMulti"),
  forwardIssueList: document.getElementById("forwardIssueList"),
  forwardProblem: document.getElementById("forwardProblem"),
  forwardSelect: document.getElementById("forwardSelect"),
  forwardConfirmBtn: document.getElementById("forwardConfirmBtn"),
  historyModal: document.getElementById("historyModal"),
  historyList: document.getElementById("historyList"),
  historyEmpty: document.getElementById("historyEmpty"),
  exportJSONBtn: document.getElementById("exportJSONBtn"),
  exportCSVBtn: document.getElementById("exportCSVBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),

  // Script Modal
  scriptModal: document.getElementById("scriptModal"),
  scriptModalTitle: document.getElementById("scriptModalTitle"),
  scriptModalText: document.getElementById("scriptModalText"),
  scriptModalCopy: document.getElementById("scriptModalCopy")
};

// ===== UTILS =====
function fillSelect(select, items, placeholder) {
  select.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.textContent = placeholder;
  select.appendChild(ph);
  items.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item.value || item.name || item.id;
    opt.textContent = item.label || item.name;
    select.appendChild(opt);
  });
}

function generateCaseId() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `CC-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }

// ===== LOCAL STORAGE =====
const STORAGE_KEY = "callcenter_cases";

function getSavedCases() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch { return []; }
}

function saveCase() {
  const allNotes = [];
  state.resolvedIssues.forEach(ri => {
    allNotes.push(`━━━ ${ri.category.name} / ${ri.issue.title} ━━━`);
    if (ri.forward) allNotes.push(`Továbbítva: ${ri.forward}`);
    ri.notes.forEach(n => allNotes.push(n));
  });
  state.notes.forEach(n => allNotes.push(n));

  const issues = state.resolvedIssues.map(ri => ri.issue.title);
  if (state.currentIssue) issues.push(state.currentIssue.title);

  const caseData = {
    id: els.caseId.textContent,
    timestamp: new Date().toISOString(),
    caller: { ...state.caller },
    category: state.currentCategory?.name || state.resolvedIssues[0]?.category?.name || "",
    issue: issues.join(" + ") || "",
    notes: allNotes,
    manualNote: els.manualNote.value,
    status: state.status,
    forwardTo: state.forwardTo
  };

  const cases = getSavedCases();
  cases.unshift(caseData);
  if (cases.length > 50) cases.length = 50;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    return true;
  } catch { return false; }
}

// ===== NOTES =====
function updateNotesPanel() {
  els.caseId.textContent = generateCaseId();

  const hasResolved = state.resolvedIssues.length > 0;
  const hasCurrent = state.notes.length > 0 || state.currentCategory || state.currentIssue;

  if (!hasResolved && !hasCurrent) {
    els.notesAuto.innerHTML = '<p class="notes-placeholder">A kérdések megválaszolásával automatikusan épül a jegyzet...</p>';
    return;
  }

  let html = "";

  // Caller info (always on top)
  if (state.caller.name) {
    html += `<div class="note-line"><strong>Ügyfél:</strong> ${state.caller.name}</div>`;
  }
  if (state.caller.type) {
    html += `<div class="note-line"><strong>Típus:</strong> ${state.caller.type}</div>`;
  }
  if (state.caller.taxId) {
    html += `<div class="note-line"><strong>Adószám:</strong> ${state.caller.taxId}</div>`;
  }
  if (state.caller.tajId) {
    html += `<div class="note-line"><strong>TAJ:</strong> ${state.caller.tajId}</div>`;
  }
  if (state.caller.torzsId) {
    html += `<div class="note-line"><strong>Törzsszám:</strong> ${state.caller.torzsId}</div>`;
  }
  if (state.caller.bankAccount) {
    html += `<div class="note-line"><strong>Bankszámla:</strong> ${state.caller.bankAccount}</div>`;
  }
  if (state.caller.zip || state.caller.address) {
    const addr = [state.caller.zip, state.caller.address].filter(Boolean).join(" ");
    html += `<div class="note-line"><strong>Lakcím:</strong> ${addr}</div>`;
  }

  // Resolved issues
  state.resolvedIssues.forEach((ri, idx) => {
    const num = idx + 1;
    html += `<div class="note-divider">━━━ ${num}. ügy: ${ri.category.name} / ${ri.issue.title} ━━━</div>`;
    if (ri.forward) {
      html += `<div class="note-line note-forward">📤 Továbbítva: ${ri.forward}</div>`;
    }
    ri.notes.forEach(note => {
      html += `<div class="note-line">${note}</div>`;
    });
  });

  // Current issue
  if (hasCurrent) {
    const currentNum = state.resolvedIssues.length + 1;
    if (hasResolved && (state.currentCategory || state.currentIssue)) {
      const catName = state.currentCategory?.name || "";
      const issueName = state.currentIssue?.title || "";
      const label = catName && issueName ? `${catName} / ${issueName}` : catName || issueName || "Folyamatban";
      html += `<div class="note-divider">━━━ ${currentNum}. ügy: ${label} ━━━</div>`;
    } else {
      if (state.currentCategory) {
        html += `<div class="note-line"><strong>Kategória:</strong> ${state.currentCategory.name}</div>`;
      }
      if (state.currentIssue) {
        html += `<div class="note-line"><strong>Probléma:</strong> ${state.currentIssue.title}</div>`;
      }
    }

    state.notes.forEach(note => {
      html += `<div class="note-line">${note}</div>`;
    });
  }

  els.notesAuto.innerHTML = html || '<p class="notes-placeholder">A kérdések megválaszolásával automatikusan épül a jegyzet...</p>';
}

function addNote(text) {
  if (text) {
    state.notes.push(text);
    updateNotesPanel();
  }
}

// ===== CATEGORY FLOW =====
function showCategorySelection() {
  show(els.complaintSelection);
  hide(els.flowSection);
  hide(els.knowledgeBase);
  hide(els.finalAnswer);

  els.mainTitle.textContent = "Mi a probléma?";
  els.mainTitle.classList.remove("kb-mode");

  state.currentCategory = null;
  state.currentIssue = null;
  state.checkedQuestions = [];
  state.notes = [];
  updateNotesPanel();
}

function fullReset() {
  state.caller = {
    name: "", phoneCountry: "+36", phoneArea: "30", phoneNumber: "",
    type: "", gdpr: "", birth: "", mother: "", email: "",
    taxId: "", tajId: "", torzsId: "", bankAccount: "", zip: "", address: "", site: "", company: ""
  };
  state.resolvedIssues = [];
  state.status = "Nyitott";
  state.forwardTo = "";
  els.statusPill.textContent = "Nyitott";
  els.manualNote.value = "";

  // Clear all form inputs
  els.callerName.value = "";
  els.callerPhone.value = "";
  els.callerTypeSelect.value = "";
  els.gdprSelect.value = "";
  hide(els.gdprNotice);
  els.callerBirth.value = "";
  els.callerMother.value = "";
  els.callerEmail.value = "";
  els.callerTaxId.value = "";
  els.callerTajId.value = "";
  els.callerTorzsId.value = "";
  els.callerBankAccount.value = "";
  hide(els.bankAccountHint);
  els.callerZip.value = "";
  els.callerAddress.value = "";
  els.siteSelect.value = "";
  els.companySelect.value = "";

  // Unlock inputs
  lockCallerInputs(false);

  renderCategoryButtons();
  showCategorySelection();
}

function renderCategoryButtons() {
  els.complaintButtons.innerHTML = "";

  const callerType = state.data.callerTypes.find(ct => ct.name === state.caller.type);
  const callerId = callerType?.id;

  state.data.categories.forEach(category => {
    // Filter by caller type if specified
    if (category.forCallerTypes && callerId && !category.forCallerTypes.includes(callerId)) {
      return;
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "complaint-btn";
    btn.innerHTML = `
      <span class="icon">${category.icon}</span>
      <span class="text">${category.name}</span>
    `;
    btn.addEventListener("click", () => showCategoryIssues(category));
    els.complaintButtons.appendChild(btn);
  });
}

function showCategoryIssues(category) {
  state.currentCategory = category;
  state.currentIssue = null;
  state.checkedQuestions = [];
  state.notes = [];

  els.currentComplaint.textContent = `${category.icon} ${category.name}`;

  hide(els.complaintSelection);
  show(els.flowSection);
  hide(els.knowledgeBase);
  hide(els.finalAnswer);
  show(els.currentQuestion);

  updateNotesPanel();
  renderIssueList(category);
}

function renderIssueList(category) {
  // Show category description if available
  els.flowHistory.innerHTML = "";
  if (category.description) {
    els.flowHistory.innerHTML = `<div class="category-description">ℹ️ ${category.description}</div>`;
  }

  els.questionText.textContent = "Válaszd ki az ügyfél problémáját:";
  els.questionOptions.innerHTML = "";
  hide(els.questionInput);
  hide(els.infoBox);
  hide(els.infoNextBtn);

  category.issues.forEach(issue => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn issue-btn";
    btn.textContent = issue.title;
    btn.addEventListener("click", () => showIssueDetail(issue));
    els.questionOptions.appendChild(btn);
  });
}

// Store answers for conditional questions
let questionAnswers = {};
// Store notes per question (to allow replacement)
let questionNotes = {};

function showIssueDetail(issue) {
  state.currentIssue = issue;
  state.checkedQuestions = [];
  questionAnswers = {};
  questionNotes = {};
  addNote(`Ügy: ${issue.title}`);

  els.flowHistory.innerHTML = "";

  // Check if questions are in new format (objects) or old format (strings)
  const hasNewFormat = issue.questions && issue.questions.length > 0 && typeof issue.questions[0] === 'object';

  if (hasNewFormat) {
    renderInteractiveQuestions(issue.questions);
  } else if (issue.questions && issue.questions.length > 0) {
    // Old format - simple checklist
    renderSimpleChecklist(issue.questions);
  }

  // Show answer section
  hide(els.currentQuestion);
  show(els.finalAnswer);

  // Format answer with line breaks
  els.answerText.innerHTML = formatAnswer(issue.answer);

  // Action
  if (issue.action) {
    show(els.actionBox);
    els.actionText.textContent = issue.action;
  } else {
    hide(els.actionBox);
  }

  // Forward recommendation
  if (issue.forward) {
    show(els.forwardBox);
    els.forwardText.textContent = issue.forward;
  } else {
    hide(els.forwardBox);
  }

  // Informed checkbox - reset and set text
  els.informedCheck.checked = false;
  els.informedCheck.disabled = false;
  const catName = state.currentCategory?.name || "";
  els.informedCheckText.textContent = `${catName} / ${issue.title} menetéről tájékoztattam`;
}

function renderSimpleChecklist(questions) {
  let html = `<div class="questions-checklist">
    <h4>🔍 Ellenőrizd / Kérdezd meg:</h4>
    <ul class="checklist">`;
  questions.forEach((q, idx) => {
    html += `<li class="checklist-item">
      <label>
        <input type="checkbox" class="question-checkbox" data-idx="${idx}" data-question="${escapeHtml(q)}" />
        <span>${q}</span>
      </label>
    </li>`;
  });
  html += `</ul></div>`;

  els.flowHistory.innerHTML = html;

  // Wire up checkboxes
  els.flowHistory.querySelectorAll(".question-checkbox").forEach(cb => {
    cb.addEventListener("change", (e) => {
      const q = e.target.dataset.question;
      if (e.target.checked) {
        addNote(`✓ ${q}`);
      }
    });
  });
}

function renderInteractiveQuestions(questions) {
  let html = `<div class="questions-form">
    <h4>🔍 Kérdések és válaszok:</h4>
    <div class="questions-list">`;

  questions.forEach(q => {
    const showIfAttr = q.showIf ? `data-showif="${q.showIf}"` : '';
    const hiddenClass = q.showIf ? 'hidden' : '';

    html += `<div class="question-row ${hiddenClass}" data-qid="${q.id}" ${showIfAttr}>`;
    if (q.type !== 'info') {
      html += `<label class="question-label">${q.text}</label>`;
    }
    html += `<div class="question-input-area">`;

    switch (q.type) {
      case 'yesno':
        html += `
          <div class="yesno-buttons" data-qid="${q.id}" data-noteyes="${escapeHtml(q.noteYes || '')}" data-noteno="${escapeHtml(q.noteNo || '')}">
            <button type="button" class="yesno-btn" data-value="yes">Igen</button>
            <button type="button" class="yesno-btn" data-value="no">Nem</button>
          </div>`;
        break;

      case 'text':
        html += `
          <input type="text" class="question-text-input" data-qid="${q.id}"
            placeholder="${q.placeholder || ''}"
            data-notetemplate="${escapeHtml(q.noteTemplate || '')}" />
          <button type="button" class="input-confirm-btn" data-qid="${q.id}">OK</button>`;
        break;

      case 'date':
        html += `
          <input type="date" class="question-date-input" data-qid="${q.id}"
            data-notetemplate="${escapeHtml(q.noteTemplate || '')}" />
          <button type="button" class="input-confirm-btn" data-qid="${q.id}">OK</button>`;
        break;

      case 'select':
        html += `
          <select class="question-select-input" data-qid="${q.id}"
            data-notetemplate="${escapeHtml(q.noteTemplate || '')}">
            <option value="">Válassz...</option>`;
        (q.options || []).forEach(opt => {
          html += `<option value="${opt}">${opt}</option>`;
        });
        html += `</select>
          <button type="button" class="input-confirm-btn" data-qid="${q.id}">OK</button>`;
        break;

      case 'info':
        html += `<div class="question-info-text">${q.text}</div>`;
        break;
    }

    html += `<span class="answer-indicator"></span>
      </div>
    </div>`;
  });

  html += `</div></div>`;

  els.flowHistory.innerHTML = html;
  wireInteractiveQuestions();
}

function wireInteractiveQuestions() {
  // Yes/No buttons
  els.flowHistory.querySelectorAll(".yesno-buttons").forEach(container => {
    container.querySelectorAll(".yesno-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = container.dataset.qid;
        const value = btn.dataset.value;
        const noteYes = container.dataset.noteyes;
        const noteNo = container.dataset.noteno;

        // If already answered with same value, do nothing
        if (questionAnswers[qid] === value) {
          return;
        }

        // Update visual state
        container.querySelectorAll(".yesno-btn").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");

        // Determine new note
        let newNote = null;
        if (value === 'yes' && noteYes) {
          newNote = noteYes;
        } else if (value === 'no' && noteNo) {
          newNote = noteNo;
        }

        // Update note for this question (replace old if exists)
        updateQuestionNote(qid, newNote);

        // Store answer
        questionAnswers[qid] = value;

        // Show indicator
        const indicator = container.closest(".question-row").querySelector(".answer-indicator");
        indicator.textContent = value === 'yes' ? '✓ Igen' : '✗ Nem';
        indicator.className = `answer-indicator ${value === 'yes' ? 'yes' : 'no'}`;

        // Update visibility of conditional questions
        updateConditionalQuestions();
      });
    });
  });

  // Text input confirm buttons
  els.flowHistory.querySelectorAll(".input-confirm-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const qid = btn.dataset.qid;
      const row = els.flowHistory.querySelector(`.question-row[data-qid="${qid}"]`);
      const input = row.querySelector("input, select");
      const value = input.value.trim();

      if (!value) return;

      // If already answered, do nothing
      if (questionAnswers[qid]) {
        return;
      }

      const noteTemplate = input.dataset.notetemplate;
      if (noteTemplate) {
        const note = noteTemplate.replace("{value}", value);
        updateQuestionNote(qid, note);
      }

      // Store answer
      questionAnswers[qid] = value;

      // Show indicator
      const indicator = row.querySelector(".answer-indicator");
      indicator.textContent = `✓ ${value}`;
      indicator.className = "answer-indicator yes";

      // Disable input
      input.disabled = true;
      btn.disabled = true;
      btn.textContent = "✓";
    });
  });

  // Also allow Enter key on text inputs
  els.flowHistory.querySelectorAll(".question-text-input, .question-date-input").forEach(input => {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const qid = input.dataset.qid;
        const btn = els.flowHistory.querySelector(`.input-confirm-btn[data-qid="${qid}"]`);
        btn.click();
      }
    });
  });

  // Select change - auto confirm
  els.flowHistory.querySelectorAll(".question-select-input").forEach(select => {
    select.addEventListener("change", () => {
      const qid = select.dataset.qid;
      const btn = els.flowHistory.querySelector(`.input-confirm-btn[data-qid="${qid}"]`);
      if (select.value) {
        btn.click();
      }
    });
  });
}

function updateConditionalQuestions() {
  els.flowHistory.querySelectorAll(".question-row[data-showif]").forEach(row => {
    const condition = row.dataset.showif;
    const [qid, expectedValue] = condition.split("=");
    const actualValue = questionAnswers[qid];

    if (actualValue === expectedValue) {
      row.classList.remove("hidden");
    } else {
      row.classList.add("hidden");
    }
  });
}

// Update or add a note for a specific question (replaces old note if exists)
function updateQuestionNote(qid, newNote) {
  const oldNote = questionNotes[qid];

  // Remove old note from state.notes if exists
  if (oldNote) {
    const idx = state.notes.indexOf(oldNote);
    if (idx > -1) {
      state.notes.splice(idx, 1);
    }
  }

  // Add new note if provided
  if (newNote) {
    state.notes.push(newNote);
    questionNotes[qid] = newNote;
  } else {
    delete questionNotes[qid];
  }

  updateNotesPanel();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatAnswer(answer) {
  if (!answer) return "";
  // Convert line breaks to <br> and preserve formatting
  return answer
    .replace(/\n/g, "<br>")
    .replace(/━+/g, '<span class="divider">━━━━━━━━━━━━━━━━━━━━</span>')
    .replace(/⚠️/g, '<span class="warning">⚠️</span>')
    .replace(/✅/g, '<span class="check">✅</span>')
    .replace(/➡️/g, '<span class="arrow">➡️</span>');
}

// ===== KNOWLEDGE BASE =====
let kbCurrentCategory = null; // Track which KB category is open

function showKnowledgeBase() {
  hide(els.complaintSelection);
  hide(els.flowSection);
  show(els.knowledgeBase);

  els.mainTitle.textContent = "Tudásbázis";
  els.mainTitle.classList.add("kb-mode");

  kbCurrentCategory = null;
  els.kbTitle.textContent = "Válassz kategóriát";
  show(els.kbHint);
  show(els.kbCategoryButtons);
  hide(els.kbCategoryOverview);

  // Render category buttons
  els.kbCategoryButtons.innerHTML = "";
  state.data.categories.forEach(category => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "complaint-btn";
    btn.innerHTML = `
      <span class="icon">${category.icon}</span>
      <span class="text">${category.name}</span>
    `;
    btn.addEventListener("click", () => showKBCategory(category));
    els.kbCategoryButtons.appendChild(btn);
  });
}

function showKBCategory(category) {
  kbCurrentCategory = category;
  els.kbTitle.textContent = `${category.icon} ${category.name}`;
  hide(els.kbHint);
  hide(els.kbCategoryButtons);
  show(els.kbCategoryOverview);

  let html = "";

  if (category.description) {
    html += `<div class="category-description">${category.description}</div>`;
  }

  category.issues.forEach(issue => {
    html += `<details class="kb-issue-card">`;
    html += `<summary class="kb-issue-card-header">
      <span class="kb-issue-card-title">${issue.title}</span>
      <span class="kb-issue-card-arrow">▸</span>
    </summary>`;
    html += `<div class="kb-issue-card-body">`;

    // Questions
    if (issue.questions && issue.questions.length > 0) {
      html += `<div class="kb-questions"><h4>Kérdések:</h4><ul class="kb-question-list">`;
      issue.questions.forEach(q => {
        if (typeof q === 'object') {
          const typeIcon = { yesno: '✅', text: '✏️', date: '📅', select: '📋', info: 'ℹ️' }[q.type] || '•';
          const typeLabel = { yesno: 'Igen/Nem', text: 'Szöveges', date: 'Dátum', select: 'Választás', info: 'Tájékoztató' }[q.type] || '';
          html += `<li><span class="kb-q-icon">${typeIcon}</span> ${q.text} <span class="kb-q-type">${typeLabel}</span></li>`;
        } else {
          html += `<li>${q}</li>`;
        }
      });
      html += `</ul></div>`;
    }

    // Answer
    html += `<div class="kb-answer-text"><h4>Válasz / Tájékoztatás:</h4><p>${formatAnswer(issue.answer)}</p></div>`;

    // Action
    if (issue.action) {
      html += `<div class="kb-action"><strong>Teendő:</strong> ${issue.action}</div>`;
    }
    // Forward
    if (issue.forward) {
      html += `<div class="kb-forward"><strong>Továbbítás:</strong> ${issue.forward}</div>`;
    }

    // Info note action
    html += `<div class="kb-info-note-area" data-issue-id="${issue.id}">
      <div class="kb-info-note-row">
        <input type="text" class="kb-info-note-input" data-issue-id="${issue.id}" placeholder="Megjegyzés hozzáfűzése (opcionális)..." />
        <button type="button" class="kb-info-note-btn" data-cat-name="${escapeHtml(category.name)}" data-issue-title="${escapeHtml(issue.title)}" data-issue-id="${issue.id}">Tájékoztattam</button>
      </div>
      <span class="kb-info-note-done hidden" data-done-id="${issue.id}">Rögzítve a jegyzetben</span>
    </div>`;

    // Use issue button
    html += `<button type="button" class="kb-use-issue-btn" data-cat-id="${category.id}" data-issue-id="${issue.id}">Ügy kezelése →</button>`;

    html += `</div></details>`;
  });

  els.kbCategoryOverview.innerHTML = html;

  // Wire "Tájékoztattam" buttons
  els.kbCategoryOverview.querySelectorAll(".kb-info-note-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const catName = btn.dataset.catName;
      const issueTitle = btn.dataset.issueTitle;
      const issueId = btn.dataset.issueId;
      const input = els.kbCategoryOverview.querySelector(`.kb-info-note-input[data-issue-id="${issueId}"]`);
      const doneLabel = els.kbCategoryOverview.querySelector(`[data-done-id="${issueId}"]`);
      const extra = input ? input.value.trim() : "";

      let note = `Tájékoztatás: ${catName} / ${issueTitle}`;
      if (extra) {
        note += ` - ${extra}`;
      }

      addNote(note);

      // Visual feedback
      btn.textContent = "Rögzítve";
      btn.disabled = true;
      if (input) input.disabled = true;
      if (doneLabel) show(doneLabel);
    });
  });

  // Wire "Ügy kezelése" buttons
  els.kbCategoryOverview.querySelectorAll(".kb-use-issue-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const issueId = btn.dataset.issueId;
      const issue = category.issues.find(i => i.id === issueId);
      if (issue) {
        hide(els.knowledgeBase);
        showCategoryIssues(category);
        showIssueDetail(issue);
      }
    });
  });
}

// ===== SIDEBAR INPUTS =====
function wireCallerInputs() {
  els.callerName.addEventListener("input", e => {
    state.caller.name = e.target.value;
    updateNotesPanel();
  });

  els.callerPhone.addEventListener("input", e => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 7);
    e.target.value = val;
    state.caller.phoneNumber = val;
  });

  els.phoneCountry.addEventListener("change", e => {
    state.caller.phoneCountry = e.target.value;
  });

  els.phoneArea.addEventListener("change", e => {
    state.caller.phoneArea = e.target.value;
  });

  els.callerTypeSelect.addEventListener("change", e => {
    state.caller.type = e.target.value;
    renderCategoryButtons();
    updateNotesPanel();
  });

  els.gdprSelect.addEventListener("change", e => {
    state.caller.gdpr = e.target.value;
    if (e.target.value === "Elutasítja") {
      show(els.gdprNotice);
    } else {
      hide(els.gdprNotice);
    }
  });

  els.callerBirth.addEventListener("change", e => {
    state.caller.birth = e.target.value;
  });

  els.callerMother.addEventListener("input", e => {
    state.caller.mother = e.target.value;
  });

  els.callerEmail.addEventListener("input", e => {
    state.caller.email = e.target.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!e.target.value || emailRegex.test(e.target.value)) {
      hide(els.emailError);
      els.callerEmail.classList.remove("invalid");
    } else {
      show(els.emailError);
      els.callerEmail.classList.add("invalid");
    }
  });

  // Adószám: only digits, max 10
  els.callerTaxId.addEventListener("input", e => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 10);
    e.target.value = val;
    state.caller.taxId = val;
    updateNotesPanel();
  });

  // TAJ szám: auto-format XXX-XXX-XXX, only digits
  els.callerTajId.addEventListener("input", e => {
    let digits = e.target.value.replace(/\D/g, "").slice(0, 9);
    let formatted = digits;
    if (digits.length > 6) {
      formatted = digits.slice(0, 3) + "-" + digits.slice(3, 6) + "-" + digits.slice(6);
    } else if (digits.length > 3) {
      formatted = digits.slice(0, 3) + "-" + digits.slice(3);
    }
    e.target.value = formatted;
    state.caller.tajId = formatted;
    updateNotesPanel();
  });

  els.callerTorzsId.addEventListener("input", e => {
    state.caller.torzsId = e.target.value;
    updateNotesPanel();
  });

  // Bankszámlaszám: auto-format XXXXXXXX-XXXXXXXX-XXXXXXXX, only digits
  els.callerBankAccount.addEventListener("input", e => {
    let digits = e.target.value.replace(/\D/g, "").slice(0, 24);
    let formatted = digits;
    if (digits.length > 16) {
      formatted = digits.slice(0, 8) + "-" + digits.slice(8, 16) + "-" + digits.slice(16);
    } else if (digits.length > 8) {
      formatted = digits.slice(0, 8) + "-" + digits.slice(8);
    }
    e.target.value = formatted;
    state.caller.bankAccount = formatted;
    // Show hint when exactly 16 digits entered
    if (digits.length === 16) {
      show(els.bankAccountHint);
    } else {
      hide(els.bankAccountHint);
    }
    updateNotesPanel();
  });

  // Bankszámlaszám: on blur, pad last 8 with zeros if only 16 digits
  els.callerBankAccount.addEventListener("blur", e => {
    const digits = e.target.value.replace(/\D/g, "");
    if (digits.length === 16) {
      const padded = digits + "00000000";
      const formatted = padded.slice(0, 8) + "-" + padded.slice(8, 16) + "-" + padded.slice(16, 24);
      e.target.value = formatted;
      state.caller.bankAccount = formatted;
      hide(els.bankAccountHint);
      updateNotesPanel();
    }
  });

  // Irányítószám: only digits, max 4
  els.callerZip.addEventListener("input", e => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = val;
    state.caller.zip = val;
    updateNotesPanel();
  });

  els.callerAddress.addEventListener("input", e => {
    state.caller.address = e.target.value;
    updateNotesPanel();
  });

  els.siteSelect.addEventListener("change", e => {
    state.caller.site = e.target.value;
  });

  els.companySelect.addEventListener("change", e => {
    state.caller.company = e.target.value;
  });

  // Confirm / Edit caller data
  els.callerConfirmBtn.addEventListener("click", () => {
    lockCallerInputs(true);
    updateNotesPanel();
  });

  els.callerEditBtn.addEventListener("click", () => {
    lockCallerInputs(false);
  });
}

function lockCallerInputs(lock) {
  const inputs = [
    els.callerName, els.callerPhone, els.phoneCountry, els.phoneArea,
    els.callerTypeSelect, els.gdprSelect, els.callerBirth, els.callerMother,
    els.callerEmail, els.callerTaxId, els.callerTajId, els.callerTorzsId,
    els.callerBankAccount, els.callerZip, els.callerAddress,
    els.siteSelect, els.companySelect
  ];

  inputs.forEach(input => {
    if (input) input.disabled = lock;
  });

  if (lock) {
    hide(els.callerConfirmBtn);
    show(els.callerEditBtn);
    els.callerEditBtn.classList.add("visible");
    document.querySelector(".sidebar-content").classList.add("confirmed");
  } else {
    show(els.callerConfirmBtn);
    hide(els.callerEditBtn);
    els.callerEditBtn.classList.remove("visible");
    document.querySelector(".sidebar-content").classList.remove("confirmed");
  }
}

// ===== ACTIONS =====
function wireActions() {
  els.backBtn.addEventListener("click", () => {
    if (state.currentIssue) {
      // Go back to issue list
      showCategoryIssues(state.currentCategory);
    } else {
      // Go back to category selection
      showCategorySelection();
    }
  });

  els.kbBackBtn.addEventListener("click", () => {
    if (kbCurrentCategory) {
      // Go back to KB category buttons
      showKnowledgeBase();
    } else {
      // Go back to complaint selection
      showCategorySelection();
    }
  });
  els.otherIssueBtn.addEventListener("click", showKnowledgeBase);

  // Informed checkbox
  els.informedCheck.addEventListener("change", (e) => {
    if (e.target.checked) {
      const text = els.informedCheckText.textContent;
      addNote(text);
      e.target.disabled = true;
    }
  });

  // "Következő ügy" - save current issue, go back to category selection
  els.nextIssueBtn.addEventListener("click", () => {
    if (state.currentIssue) {
      state.resolvedIssues.push({
        category: state.currentCategory,
        issue: state.currentIssue,
        notes: [...state.notes],
        forward: state.currentIssue.forward || null
      });
    }
    state.currentCategory = null;
    state.currentIssue = null;
    state.checkedQuestions = [];
    state.notes = [];
    questionAnswers = {};
    questionNotes = {};

    show(els.complaintSelection);
    hide(els.flowSection);
    hide(els.knowledgeBase);
    hide(els.finalAnswer);
    updateNotesPanel();
  });

  els.copyAnswerBtn.addEventListener("click", async () => {
    try {
      const text = buildNotesText();
      await navigator.clipboard.writeText(text);
      els.copyAnswerBtn.textContent = "Másolva!";
      setTimeout(() => { els.copyAnswerBtn.textContent = "Jegyzet másolása"; }, 1200);
    } catch {}
  });

  els.closeBtn.addEventListener("click", () => {
    state.status = "Lezárva";
    els.statusPill.textContent = "Lezárva";
    if (saveCase()) {
      els.closeBtn.textContent = "Mentve!";
      setTimeout(() => {
        els.closeBtn.textContent = "Hívás lezárása";
        fullReset();
      }, 1200);
    }
  });

  els.forwardBtn.addEventListener("click", () => {
    els.forwardName.textContent = state.caller.name || "-";

    // Collect all issues to forward
    const allIssues = [];
    state.resolvedIssues.forEach(ri => {
      allIssues.push({ category: ri.category, issue: ri.issue, notes: ri.notes, forward: ri.forward });
    });
    if (state.currentIssue) {
      allIssues.push({
        category: state.currentCategory,
        issue: state.currentIssue,
        notes: [...state.notes],
        forward: state.currentIssue.forward || null
      });
    }

    if (allIssues.length <= 1) {
      // Single issue mode
      show(els.forwardSingle);
      hide(els.forwardMulti);
      els.forwardProblem.textContent = state.currentIssue?.title || state.currentCategory?.name || "-";

      if (state.currentIssue?.forward) {
        const forwardOption = state.data.forwardOptions.find(f => f.name === state.currentIssue.forward);
        if (forwardOption) {
          els.forwardSelect.value = forwardOption.name;
        }
      }
    } else {
      // Multi-issue mode
      hide(els.forwardSingle);
      show(els.forwardMulti);

      let listHtml = "";
      allIssues.forEach((item, idx) => {
        const optionsHtml = state.data.forwardOptions.map(f => {
          const selected = f.name === item.forward ? 'selected' : '';
          return `<option value="${f.name}" ${selected}>${f.name}</option>`;
        }).join("");

        listHtml += `
          <div class="forward-issue-item">
            <div class="forward-issue-title">${idx + 1}. ${item.category.name} / ${item.issue.title}</div>
            <select class="forward-issue-select" data-idx="${idx}">
              <option value="">Válassz...</option>
              ${optionsHtml}
            </select>
          </div>`;
      });
      els.forwardIssueList.innerHTML = listHtml;
    }

    openModal(els.forwardModal);
  });

  els.forwardConfirmBtn.addEventListener("click", () => {
    // Collect all issues
    const allIssues = [];
    state.resolvedIssues.forEach(ri => {
      allIssues.push({ category: ri.category, issue: ri.issue, notes: ri.notes, forward: ri.forward });
    });
    if (state.currentIssue) {
      allIssues.push({
        category: state.currentCategory,
        issue: state.currentIssue,
        notes: [...state.notes],
        forward: state.currentIssue.forward || null
      });
    }

    if (allIssues.length <= 1) {
      // Single issue forward
      const choice = els.forwardSelect.value;
      if (!choice) return;
      state.forwardTo = choice;
      state.status = `Továbbítva: ${choice}`;
      els.statusPill.textContent = state.status;
      addNote(`Továbbítva: ${choice}`);
    } else {
      // Multi-issue forward
      const selects = els.forwardIssueList.querySelectorAll(".forward-issue-select");
      let allSelected = true;
      const forwards = [];
      selects.forEach(sel => {
        if (!sel.value) allSelected = false;
        forwards.push(sel.value);
      });
      if (!allSelected) return;

      // Update resolved issues with chosen forward destinations
      const forwardSummary = [];
      forwards.forEach((fw, idx) => {
        if (idx < state.resolvedIssues.length) {
          state.resolvedIssues[idx].forward = fw;
        }
        forwardSummary.push(`${allIssues[idx].issue.title} → ${fw}`);
      });
      // If current issue is the last one
      if (state.currentIssue && forwards.length > state.resolvedIssues.length) {
        const lastFw = forwards[forwards.length - 1];
        addNote(`Továbbítva: ${lastFw}`);
      }

      state.status = `Továbbítva (${allIssues.length} ügy)`;
      els.statusPill.textContent = state.status;
      state.forwardTo = forwardSummary.join("; ");
    }

    saveCase();
    closeModal(els.forwardModal);

    // Reset after forward - caller data stays
    setTimeout(() => {
      if (state.currentIssue) {
        state.resolvedIssues.push({
          category: state.currentCategory,
          issue: state.currentIssue,
          notes: [...state.notes],
          forward: state.forwardTo
        });
      }
      state.currentCategory = null;
      state.currentIssue = null;
      state.checkedQuestions = [];
      state.notes = [];
      state.status = "Nyitott";
      state.forwardTo = "";
      els.statusPill.textContent = "Nyitott";
      questionAnswers = {};
      questionNotes = {};

      show(els.complaintSelection);
      hide(els.flowSection);
      hide(els.knowledgeBase);
      hide(els.finalAnswer);
      updateNotesPanel();
    }, 1200);
  });

  els.copyNotesBtn.addEventListener("click", async () => {
    const text = buildNotesText();
    try {
      await navigator.clipboard.writeText(text);
      els.copyNotesBtn.textContent = "✓";
      setTimeout(() => { els.copyNotesBtn.textContent = "📋"; }, 1200);
    } catch {}
  });

  els.historyBtn.addEventListener("click", () => {
    renderHistoryList();
    openModal(els.historyModal);
  });

  els.clearHistoryBtn.addEventListener("click", () => {
    if (confirm("Biztosan törlöd az összes mentett esetet?")) {
      localStorage.removeItem(STORAGE_KEY);
      renderHistoryList();
    }
  });

  els.exportJSONBtn.addEventListener("click", exportJSON);
  els.exportCSVBtn.addEventListener("click", exportCSV);

  // Modal close handlers
  document.addEventListener("click", e => {
    const closeTarget = e.target.closest("[data-close]");
    if (closeTarget) {
      const target = closeTarget.dataset.close;
      if (target === "forward") closeModal(els.forwardModal);
      if (target === "history") closeModal(els.historyModal);
      if (target === "script") closeModal(els.scriptModal);
    }
  });
}

function buildNotesText() {
  const lines = [];
  lines.push(`Eset: ${els.caseId.textContent}`);
  if (state.caller.name) lines.push(`Ügyfél: ${state.caller.name}`);
  if (state.caller.type) lines.push(`Típus: ${state.caller.type}`);
  if (state.caller.taxId) lines.push(`Adószám: ${state.caller.taxId}`);
  if (state.caller.tajId) lines.push(`TAJ: ${state.caller.tajId}`);
  if (state.caller.torzsId) lines.push(`Törzsszám: ${state.caller.torzsId}`);
  if (state.caller.bankAccount) lines.push(`Bankszámla: ${state.caller.bankAccount}`);
  if (state.caller.zip || state.caller.address) {
    lines.push(`Lakcím: ${[state.caller.zip, state.caller.address].filter(Boolean).join(" ")}`);
  }

  // Resolved issues
  state.resolvedIssues.forEach((ri, idx) => {
    lines.push(`━━━ ${idx + 1}. ügy: ${ri.category.name} / ${ri.issue.title} ━━━`);
    if (ri.forward) lines.push(`Továbbítva: ${ri.forward}`);
    ri.notes.forEach(n => lines.push(n));
  });

  // Current issue
  const currentNum = state.resolvedIssues.length + 1;
  if (state.currentCategory || state.currentIssue) {
    if (state.resolvedIssues.length > 0) {
      const catName = state.currentCategory?.name || "";
      const issueName = state.currentIssue?.title || "";
      lines.push(`━━━ ${currentNum}. ügy: ${catName}${issueName ? ' / ' + issueName : ''} ━━━`);
    } else {
      if (state.currentCategory) lines.push(`Kategória: ${state.currentCategory.name}`);
      if (state.currentIssue) lines.push(`Probléma: ${state.currentIssue.title}`);
    }
  }
  state.notes.forEach(n => lines.push(n));

  if (els.manualNote.value) lines.push(`Megjegyzés: ${els.manualNote.value}`);
  lines.push(`Státusz: ${state.status}`);
  return lines.join("\n");
}

// ===== MODALS =====
function openModal(modal) {
  [els.forwardModal, els.historyModal, els.scriptModal].forEach(m => {
    if (m && m !== modal) closeModal(m);
  });
  show(modal);
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  hide(modal);
  modal.setAttribute("aria-hidden", "true");
}

// ===== HISTORY =====
function renderHistoryList() {
  const cases = getSavedCases();
  els.historyList.innerHTML = "";

  if (cases.length === 0) {
    show(els.historyEmpty);
    return;
  }
  hide(els.historyEmpty);

  cases.forEach(c => {
    const item = document.createElement("div");
    item.className = "history-item";
    const date = new Date(c.timestamp).toLocaleString("hu-HU");
    item.innerHTML = `
      <div class="history-item-header">
        <span class="history-item-id">${c.id}</span>
        <span class="history-item-status">${c.status || "Nyitott"}</span>
      </div>
      <div class="history-item-info">
        <div>${date}</div>
        ${c.caller?.name ? `<div>Ügyfél: ${c.caller.name}</div>` : ""}
        ${c.category ? `<div>Kategória: ${c.category}</div>` : ""}
        ${c.issue ? `<div>Probléma: ${c.issue}</div>` : ""}
      </div>
    `;
    els.historyList.appendChild(item);
  });
}

// ===== EXPORT =====
function exportJSON() {
  const cases = getSavedCases();
  if (!cases.length) return;
  const blob = new Blob([JSON.stringify(cases, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `esetek-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const cases = getSavedCases();
  if (!cases.length) return;

  const headers = ["ID", "Időpont", "Név", "Típus", "Kategória", "Probléma", "Státusz"];
  const rows = cases.map(c => [
    c.id,
    new Date(c.timestamp).toLocaleString("hu-HU"),
    c.caller?.name || "",
    c.caller?.type || "",
    c.category || "",
    c.issue || "",
    c.status || ""
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `esetek-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ===== INIT =====
function init(data) {
  state.data = data;

  // Greeting
  if (data.greeting) {
    els.greetingText.textContent = data.greeting;
  }

  // Quick scripts - open in modal
  if (data.quickScripts) {
    Object.values(data.quickScripts).forEach(script => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "script-btn";
      btn.textContent = script.label;
      btn.addEventListener("click", () => {
        els.scriptModalTitle.textContent = script.label;
        els.scriptModalText.textContent = script.text;
        els.scriptModalCopy.textContent = "Szöveg másolása";
        els.scriptModalCopy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(script.text);
            els.scriptModalCopy.textContent = "Másolva!";
            setTimeout(() => { els.scriptModalCopy.textContent = "Szöveg másolása"; }, 1200);
          } catch {}
        };
        openModal(els.scriptModal);
      });
      els.scriptButtons.appendChild(btn);
    });
  }

  // Caller types
  if (data.callerTypes) {
    fillSelect(els.callerTypeSelect, data.callerTypes, "Válassz típust");
  }

  // Sites
  if (data.sites) {
    fillSelect(els.siteSelect, data.sites, "Válassz telephelyet");
  }

  // Forward options
  if (data.forwardOptions) {
    fillSelect(els.forwardSelect, data.forwardOptions, "Válassz");
  }

  // Phone selects
  fillSelect(els.phoneCountry, [
    { value: "+36", label: "+36" },
    { value: "+43", label: "+43" },
    { value: "+49", label: "+49" }
  ], "");
  fillSelect(els.phoneArea, [
    { value: "20", label: "20" },
    { value: "30", label: "30" },
    { value: "70", label: "70" }
  ], "");
  els.phoneCountry.value = "+36";
  els.phoneArea.value = "30";

  // Company
  fillSelect(els.companySelect, [
    { value: "Cég1", label: "Cég1" },
    { value: "Cég2", label: "Cég2" },
    { value: "Cég3", label: "Cég3" },
    { value: "Egyéb", label: "Egyéb / nem ismert" }
  ], "Válassz céget");

  // Render category buttons
  renderCategoryButtons();

  // Wire inputs and actions
  wireCallerInputs();
  wireActions();

  // Initial state
  updateNotesPanel();
}

// ===== LOAD =====
fetch("data.json")
  .then(r => r.json())
  .then(init)
  .catch(err => {
    console.error("Failed to load data:", err);
    els.complaintButtons.innerHTML = '<p style="color:red">Nem sikerült betölteni az adatokat.</p>';
  });
