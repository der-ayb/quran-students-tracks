import "./style.css";
import "./fonts.css";
import * as bootstrap from "bootstrap";
import "@fortawesome/fontawesome-free/css/all.min.css";
import ceruleanThemeUrl from "bootswatch/dist/cerulean/bootstrap.rtl.min.css?url";
import yetiThemeUrl from "bootswatch/dist/yeti/bootstrap.rtl.min.css?url";
import flatlyThemeUrl from "bootswatch/dist/flatly/bootstrap.rtl.min.css?url";
import slateThemeUrl from "bootswatch/dist/slate/bootstrap.rtl.min.css?url";
import solarThemeUrl from "bootswatch/dist/solar/bootstrap.rtl.min.css?url";
import { fromNow, initAuth, uploadDBtoDrive } from "./auth.js";
import intlTelInput from "intl-tel-input";
import "intl-tel-input/styles";
import {
  calculateAgeYears,
  normalizeBirthDateValue,
} from "./studentBirthDate.js";
import yearSelectPlugin from "flatpickr-year-select-plugin";
// import 'flatpickr-year-select-plugin/dist/yearSelectPlugin.min.css';
import download from "downloadjs";
import flatpickr from "flatpickr";
import "flatpickr/dist/l10n/ar-dz";
import "./flatpickr-hijri-calendar.js";
import { DateTime } from "luxon";
import "flatpickr/dist/flatpickr.css";
import "flatpickr-hijri-calendar/dist/flatpickr-hijri-calendar.css";
import { registerSW } from "virtual:pwa-register";
import swal from "sweetalert";
import initSqlJs from "sql.js";

import { $ } from "jquery";
import JSZip from "jszip";
import DataTable from "datatables.net-bs5";
import "datatables.net-buttons-bs5";
// import "datatables.net-buttons/js/buttons.colVis.mjs";
import "datatables.net-buttons/js/buttons.html5.mjs";
import "datatables.net-buttons/js/buttons.print.mjs";
import "datatables.net-fixedcolumns-bs5";
import "datatables.net-fixedheader-bs5";
import "datatables.net-select-bs5";

window.bootstrap = bootstrap;

const themeUrls = {
  cerulean: ceruleanThemeUrl,
  yeti: yetiThemeUrl,
  flatly: flatlyThemeUrl,
  slate: slateThemeUrl,
  solar: solarThemeUrl,
};

DataTable.Buttons.jszip(JSZip);

// --- Initialize the application (async) ---
window._toastQueue = window._toastQueue || [];
window._toastReady = false;
initializeToast();
const nav_bar = document.querySelector(".nav-bar");
if (localStorage.getItem("newUser") == true) {
  showTab("pills-splash");
} else {
  init();
}

// Luxon locale is set to ar-DZ when creating DateTime instances
const devMode =
  window.location.hostname == "localhost" ||
  window.location.hostname.includes("ngrok-free");
export let project_db;
let quran_db, SQL;

const quranData = {
  surahs: [],
  pages: [],
  ahzab: [],
  SURAH_NAME_MAP: new Map(),
};
let monoStudyDates = [];
let polyStudyDates = [];
const DB_STORE_NAME = "my_sqlite-db";
const PROJECT_DB_KEY = "quranstudentsDB";
const QURAN_DB_KEY = "quranDB";
const evaluationLaddersValues = {
  retard: { initialPresenceMark: 30, retardPointsPerMinute: 0.4 },
  behavior: { ممتاز: 17, جيد: 8, متوسط: 3, سيء: -10, "سيئ جدا": -20 },
  clothing: { ممتاز: 10, جيد: 3, حسن: 2, "غير مقبول": -5 },
  haircut: { جيد: 5, متوسط: 2, "غير مقبول": -5 },
  requirments: { requirReducePerRepit: 10, requirReducePerAlert: 2 },
};
const minimizeBag = {};
export let workingClassroomId = localStorage.getItem("workingClassroomId");
let studentsTableDetailIsShow = false;
let studentsDayTableDetailIsShow = false;
let classroomsTableDetailIsShow = false;
let currentDayEditable = false;
let workingDay = new Date().toISOString().slice(0, 10);
let workingDayID = null;
let currentTabId = "pills-home";
export let loadingModalShowNumber = [];
let isGirls = null;
let isTalkinClassroom = null;
const currentTime = { hours: 0, minutes: 0 };
let teachersPoints = {};

const loginStatus = document.getElementById("loginStatus");
const myOffcanvas = document.getElementById("offcanvasTop");

const tabTitleLabel = document.getElementById("tabTitleLabel");
const workingClassroomSelect = document.getElementById("workingClassroom");
const dayDateInput = document.getElementById("dayDate");
const dayNoteContainer = document.getElementById("dayNoteContainer");
const statisticsDateInput = document.getElementById("statisticsrange");
const addQuranSelectionBtn = document.getElementById("addQuranSelectionBtn");
const retryBtn = document.getElementById("retryBtn");
const nextRequirementBtn = document.getElementById("nextRequirementBtn");
const retardInput = document.getElementById("retard");

const requirementsTable = document.getElementById("requirementsTable");
const secondAyahSelect = document.getElementById("second-ayah");
const firstAyahSelect = document.getElementById("first-ayah");
const secondSurahSelect = document.getElementById("second-surah");
const firstSurahSelect = document.getElementById("first-surah");
const requirEvaluationInput = document.getElementById("requirEvaluation");
const requirBookInput = document.getElementById("requirBook");
const saveStateErrorsInput = document.getElementById("saveStateErrors");
const saveStateAlertsInput = document.getElementById("saveStateAlerts");
const requirMoyenneInput = document.getElementById("requirMoyenne");
const requirRepitInput = document.getElementById("requirRepit");
const requirTeacherInput = document.getElementById("requirTeacher");

const studentNameInput = document.getElementById("studentName");
const clothingInput = document.getElementById("clothing");
const haircutInput = document.getElementById("haircut");
const behaviorInput = document.getElementById("behavior");
const prayerInput = document.getElementById("prayer");
const addedPointsInput = document.getElementById("addedPoints");
const evalMoyenne = document.getElementById("evalMoyenne");

const addNewStudyDayBtn = document.getElementById("addNewStudyDayBtn");
const obligatoryCheck = document.getElementById("obligatoryCheck");
const addNewDayBtn = document.getElementById("addNewDayBtn");
const requirsMoyenneInput = document.getElementById("requirsMoyenne");
const historyRequirBtn = document.getElementById("historyRequirBtn");
const requirQuantityDetailInput = document.getElementById(
  "requirQuantityDetail",
);
const requirQuantityInput = document.getElementById("requirQuantity");
const requirTypeInput = document.getElementById("requirType");

const classroomIdInput = document.getElementById("classroomId");
const mosqueInput = document.getElementById("mosque");
const placeInput = document.getElementById("place");
const sexInput = document.getElementById("sex");
const levelInput = document.getElementById("level");

const studentIdInput = document.getElementById("studentId");
const firstNameInput = document.getElementById("fname");
const lastNameInput = document.getElementById("lname");
const birthdateInput =
  document.getElementById("birthdate") || document.getElementById("birthyear");
const studentPhoneInput = document.getElementById("studentPhone");
const parentPhoneInput = document.getElementById("parentPhone");
let studentPhoneIntl;
let parentPhoneIntl;

const newStudentInfosForm = document.getElementById("newStudentInfosForm");
const newClassroomInfosForm = document.getElementById("newClassroomInfosForm");
const studentDayForm = document.getElementById("studentDayForm");
const studentDayFormSubmitBtn = document.getElementById(
  "studentDayFormSubmitBtn",
);
const minimizeModalBtn = document.getElementById("minimizeModalBtn");

const newStudentDayModalBody = document.getElementById(
  "newStudentDayModalBody",
);

let statisAllCheckbox = document.getElementById("statisAllCheckbox");
const statisticType = document.getElementById("statisticType");

const studentsDayInfos = {
  start_time: null,
  isObligatory: false,
  dayNote: "",
  secondDayInfos: null,
  secondDayIsWorkingDay: false,
};
const themeSelector = document.getElementById("themeSelector");
const themeTag = document.getElementById("themeStylesheet");
let savedTheme = localStorage.getItem("selectedTheme");
if (savedTheme && themeUrls[savedTheme]) {
  themeSelector.value = savedTheme;
}
themeTag.href = themeUrls[themeSelector.value] ?? themeUrls.solar;
const fontSelector = document.getElementById("fontSelect");
const outTimeInput = document.getElementById("outTimeInput");
const resumePagesCheck = document.getElementById("resumePagesCheck");
const signatureCheck = document.getElementById("signatureCheck");

const loadingModalText = document.getElementById("loadingText");
const loadingModalElement = document.getElementById("loadingModal");
const loadingModal = new bootstrap.Modal(loadingModalElement);

const studentDayModalElement = document.getElementById("newStudentDayModal");
const studentDayModal = new bootstrap.Modal(studentDayModalElement);

const maximizeModalBtn = document.getElementById("maximizeModalBtn");
const studentInfosModal = new bootstrap.Modal("#newStudentInfosModal");
const studentsExportModalElement = document.getElementById(
  "studentsExportModal",
);
const studentsExportModal = studentsExportModalElement
  ? new bootstrap.Modal(studentsExportModalElement)
  : null;
const editMultiStudentsEvaluationModalElement = document.getElementById(
  "editMultiStudentsEvaluationModal",
);
const editMultiStudentsEvaluationModal = editMultiStudentsEvaluationModalElement
  ? new bootstrap.Modal(editMultiStudentsEvaluationModalElement)
  : null;
const multiEvaluationTabs = document.getElementById("multiEvaluationTabs");
const showMultiEvaluationPane = () => {
  document
    .querySelectorAll("#multiEvaluationTabContent .tab-pane")
    .forEach((pane) => {
      const isSelected = pane.id === multiEvaluationTabs.value;
      pane.hidden = !isSelected;
      pane.classList.toggle("active", isSelected);
      pane.classList.toggle("show", isSelected);
    });
};
multiEvaluationTabs?.addEventListener("change", showMultiEvaluationPane);
const smsCustomizeModalElement = document.getElementById("smsCustomizeModal");
const smsCustomizeModal = smsCustomizeModalElement
  ? new bootstrap.Modal(smsCustomizeModalElement)
  : null;
let pendingSmsMessage = null;
const classroomInfosModal = new bootstrap.Modal("#newClassroomInfosModal");

const requirCollapse = new bootstrap.Collapse(
  document.getElementById("requirCollapse"),
);

const evaluationCollapse = new bootstrap.Collapse(
  document.getElementById("evaluationCollapse"),
);

function hideMaximizeModalBtn() {
  studentDayModalElement.style.display = "block";
  document.querySelector(".modal-backdrop")?.classList.remove("no-backdrop");
  maximizeModalBtn.style.display = "none";
  minimizeModalBtn.disabled = false;
}

function showMaximizeModalBtn() {
  studentDayModalElement.style.display = "none";
  document.querySelector(".modal-backdrop")?.classList.add("no-backdrop");
  maximizeModalBtn.style.removeProperty("display");
  document
    .querySelector(".container-fluid.modal-open")
    ?.style.removeProperty("overflow");
}

maximizeModalBtn.onclick = function () {
  minimizeBag.target.dispatchEvent(
    new CustomEvent("click", {
      detail: true,
    }),
  );
  hideMaximizeModalBtn();
};

async function initPlusMinusButtons(numberField) {
  const minusBtn = numberField.previousElementSibling;
  const plusBtn = numberField.nextElementSibling;

  minusBtn.addEventListener("click", () => {
    let currentValue = parseInt(numberField.value);
    if (!isNaN(currentValue) && currentValue > parseInt(numberField.min)) {
      numberField.value = currentValue - parseInt(numberField.step);
      numberField.dispatchEvent(new Event("change"));
    }
  });

  plusBtn.addEventListener("click", () => {
    let currentValue = parseInt(numberField.value);
    if (!isNaN(currentValue) && currentValue < parseInt(numberField.max)) {
      numberField.value = currentValue + parseInt(numberField.step);
      numberField.dispatchEvent(new Event("change"));
    } else if (isNaN(currentValue)) {
      // Handle empty field case
      numberField.value = parseInt(numberField.min) || 0;
      numberField.dispatchEvent(new Event("change"));
    }
  });
}

// back button event listenner
function isAnyOverlayOpen() {
  return (
    document.querySelector(
      '.modal.show:not(#loadingModal), .offcanvas.show, [role="dialog"]:not([aria-hidden="true"])',
    ) !== null
  );
}

function closeAnyOverlay() {
  // Bootstrap modal
  const modal = document.querySelector(".modal.show:not(#loadingModal)");
  if (modal && window.bootstrap) {
    bootstrap.Modal.getInstance(modal)?.hide();
    return true;
  }

  // Bootstrap offcanvas
  const offcanvas = document.querySelector(".offcanvas.show");
  if (offcanvas && window.bootstrap) {
    bootstrap.Offcanvas.getInstance(offcanvas)?.hide();
    return true;
  }

  // Generic fallback (click close button)
  const closeBtn = document.querySelector(
    '[data-bs-dismiss], [aria-label="Close"], .close, .btn-close',
  );
  if (closeBtn) {
    closeBtn.click();
    return true;
  }

  return false;
}

let allowExit = false;
history.pushState({ pwa: true }, "");
window.addEventListener("popstate", () => {
  // 1️⃣ Close any open overlay
  if (isAnyOverlayOpen()) {
    closeAnyOverlay();
    history.pushState({ pwa: true }, "");
    return;
  }

  // 2️⃣ Ask exit confirmation
  if (!allowExit) {
    window.showToast("info", "اضغط مرة أخرى للخروج من التطبيق.", 1000, false);
    allowExit = true;
    history.back();
  } else {
    history.pushState({ pwa: true }, "");
  }
});

themeSelector.onchange = async function () {
  const theme = this.value;
  localStorage.setItem("selectedTheme", theme);
  await setAppSetting("selectedTheme", theme);
  themeTag.href = themeUrls[theme] ?? themeUrls.solar;

  // Optimize theme-specific style injection/removal
  const styleId = "darkThemeStyle";
  let styleNode = document.getElementById(styleId);

  if (
    themeSelector.options[themeSelector.selectedIndex].text.includes("(dark)")
  ) {
    if (!styleNode) {
      styleNode = document.createElement("style");
      styleNode.id = styleId;
      styleNode.textContent = `
        .btn, .form-select,.form-control, .input-group-text {
          padding-bottom: 5px !important;
          padding-top: 5px !important;
        }
      `;
      document.head.appendChild(styleNode);
    }
    document.getElementById("classroomsListTable").classList.add("table-dark");
    document.getElementById("studentsListTable").classList.add("table-dark");
    document.getElementById("dayListTable").classList.add("table-dark");
    document.getElementById("statisticsTable").classList.add("table-dark");
  } else {
    if (styleNode) styleNode.remove();
    document
      .getElementById("classroomsListTable")
      .classList.remove("table-dark");
    document.getElementById("studentsListTable").classList.remove("table-dark");
    document.getElementById("dayListTable").classList.remove("table-dark");
    document.getElementById("statisticsTable").classList.remove("table-dark");
  }
};

outTimeInput.onchange = async function () {
  const outTime = this.value;
  localStorage.setItem("selectedOutTime", outTime);
};

fontSelector.onchange = async function () {
  const font = this.value;
  document.body.style.fontFamily = font;
  localStorage.setItem("selectedFont", font);
};

// Initialize
document.addEventListener("DOMContentLoaded", async function () {
  // theme selector
  if (savedTheme) {
    themeSelector.dispatchEvent(new Event("change"));
  }

  const savedOutTime = localStorage.getItem("selectedOutTime");
  if (savedOutTime) {
    outTimeInput.value = savedOutTime;
  }

  // font change
  const savedFont = localStorage.getItem("selectedFont");
  if (savedFont) {
    fontSelector.value = savedFont;
    fontSelector.dispatchEvent(new Event("change"));
  }

  // set birthdate input limits
  if (birthdateInput) {
    const today = new Date();
    birthdateInput._flatpickr = flatpickr(birthdateInput, {
      onReady: function(selectedDates, dateStr, instance) {
        const yearDropdown = instance.calendarContainer.querySelector(".flatpickr-monthDropdown-years");
        const currentMonthContainer = instance.calendarContainer.querySelector(".flatpickr-current-month");
        const yearsWrapper = instance.calendarContainer.querySelector(".flatpickr-years");

        if (yearDropdown && currentMonthContainer) {
          // Moves the select element right after .numInputWrapper
          currentMonthContainer.appendChild(yearDropdown);

          // Optional: remove the now-empty top bar
          if (yearsWrapper) {
            yearsWrapper.remove();
            instance.calendarContainer.querySelector(".numInputWrapper").hidden = true; // Hide the default year input
          }
        }
      },
      dateFormat: "Y-m-d",
      maxDate: new Date(
        today.getFullYear() - 3,
        today.getMonth(),
        today.getDate(),
      ),
      minDate: new Date(
        today.getFullYear() - 97,
        today.getMonth(),
        today.getDate(),
      ),
      disableMobile: true,
      locale: {
        ...flatpickr.l10ns.ar,
        firstDayOfWeek: 6,
      },
      plugins: [
        hijriCalendarPlugin(DateTime, {
          showHijriDates: true,
          showHijriToggle: false,
        }),
        yearSelectPlugin({
          start: 30,
          end: 20,
        }),
      ],
    });
  }

  const createPhoneInput = (input) =>
    intlTelInput(input, {
      initialCountry: "dz",
      countryOrder: ["dz"],
      loadUtils: () => import("intl-tel-input/utils"),
    });
  if (studentPhoneInput) studentPhoneIntl = createPhoneInput(studentPhoneInput);
  if (parentPhoneInput) parentPhoneIntl = createPhoneInput(parentPhoneInput);

  // init Plus Minus buttons
  initPlusMinusButtons(saveStateErrorsInput);
  initPlusMinusButtons(saveStateAlertsInput);
  initPlusMinusButtons(addedPointsInput);
  initPlusMinusButtons(prayerInput);
  initPlusMinusButtons(requirMoyenneInput);
  initPlusMinusButtons(requirRepitInput);
  // parse evaluation ladder selects
  populateEvalSelects();
});

// --- IndexedDB Promisified ---
function openDatabaseAsync() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PROJECT_DB_KEY, 1);
    request.onupgradeneeded = function (event) {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
        db.createObjectStore(DB_STORE_NAME);
      }
    };
    request.onsuccess = function () {
      resolve(request.result);
    };
    request.onerror = function (e) {
      reject(e.target.error);
    };
  });
}

async function saveToIndexedDB(data, db_key = PROJECT_DB_KEY) {
  const idb = await openDatabaseAsync();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(DB_STORE_NAME, "readwrite");
    const store = tx.objectStore(DB_STORE_NAME);
    store.put(data, db_key);
    tx.oncomplete = () => {
      idb.close();
      if (db_key == PROJECT_DB_KEY) {
        localStorage.setItem("lastSaveAt", new Date());
        localStorage.setItem("newSaveExists", true);
      }
      resolve();
    };
    tx.onerror = (e) => {
      idb.close();
      reject(e.target.error);
    };
  });
}

async function loadFromIndexedDB(callback) {
  const idb = await openDatabaseAsync();
  return new Promise((resolve) => {
    const tx = idb.transaction(DB_STORE_NAME, "readonly");
    const store = tx.objectStore(DB_STORE_NAME);
    const getProjectRequest = store.get(PROJECT_DB_KEY);
    const getQuranRequest = store.get(QURAN_DB_KEY);

    let projectResult, quranResult;
    let projectDone = false,
      quranDone = false;

    function maybeCallback() {
      if (projectDone && quranDone) {
        callback(projectResult, quranResult);
        resolve();
        idb.close();
      }
    }

    getProjectRequest.onsuccess = () => {
      projectResult = getProjectRequest.result || null;
      projectDone = true;
      maybeCallback();
    };
    getQuranRequest.onsuccess = () => {
      quranResult = getQuranRequest.result || null;
      quranDone = true;
      maybeCallback();
    };

    getProjectRequest.onerror = () => {
      projectResult = null;
      projectDone = true;
      maybeCallback();
    };
    getQuranRequest.onerror = () => {
      quranResult = null;
      quranDone = true;
      maybeCallback();
    };
  });
}

// --- File Reading Async ---
function ensureStudentPhoneColumn(db) {
  const columns = db.exec("PRAGMA table_info(students);")[0]?.values ?? [];
  if (columns.some((column) => column[1] === "student_phone")) return false;

  db.run("ALTER TABLE students ADD COLUMN student_phone TEXT;");
  return true;
}

function ensureStudentBirthDateColumn(db) {
  const columns = db.exec("PRAGMA table_info(students);")[0]?.values ?? [];
  if (columns.some((column) => column[1] === "birthdate")) return false;

  if (columns.some((column) => column[1] === "birthyear")) {
    db.run("ALTER TABLE students RENAME COLUMN birthyear TO birthdate;");
  } else {
    db.run("ALTER TABLE students ADD COLUMN birthdate TEXT;");
  }
  return true;
}

function ensureStudentPausedColumn(db) {
  const columns = db.exec("PRAGMA table_info(students);")[0]?.values ?? [];
  if (columns.some((column) => column[1] === "is_paused")) return false;

  db.run(
    "ALTER TABLE students ADD COLUMN is_paused BOOLEAN NOT NULL DEFAULT 0;",
  );
  return true;
}

function ensureAppSettingsTable(db) {
  const exists =
    db.exec(
      "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'app_settings';",
    ).length > 0;
  db.run(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const legacyTheme = localStorage.getItem("selectedTheme");
  let themeMigrated = false;
  if (
    legacyTheme &&
    !db.exec("SELECT 1 FROM app_settings WHERE key = ?;", ["selectedTheme"])
      .length
  ) {
    db.run("INSERT INTO app_settings (key, value) VALUES (?, ?);", [
      "selectedTheme",
      legacyTheme,
    ]);
    themeMigrated = true;
  }
  return !exists || themeMigrated;
}

function getAppSetting(key) {
  if (!project_db) return null;
  return (
    project_db.exec("SELECT value FROM app_settings WHERE key = ?;", [key])[0]
      ?.values[0]?.[0] ?? null
  );
}

async function setAppSetting(key, value) {
  if (!project_db) return;
  project_db.run(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = CURRENT_TIMESTAMP;`,
    [key, String(value)],
  );
  await saveToIndexedDB(project_db.export());
}

window.getAppSetting = getAppSetting;
window.setAppSetting = setAppSetting;

function applyDatabaseAppSettings() {
  const theme = getAppSetting("selectedTheme");
  if (theme && themeUrls[theme]) {
    savedTheme = theme;
    themeSelector.value = theme;
    themeSelector.dispatchEvent(new Event("change"));
  }
}

function ensureColumnsChanges(db) {
  const birthDateColumnAdded = ensureStudentBirthDateColumn(db);
  const phoneColumnAdded = ensureStudentPhoneColumn(db);
  const pausedColumnAdded = ensureStudentPausedColumn(db);
  const pausedStudentsMigrated = migratePausedStudents(db);
  const appSettingsTableAdded = ensureAppSettingsTable(db);
  return (
    birthDateColumnAdded ||
    phoneColumnAdded ||
    pausedColumnAdded ||
    pausedStudentsMigrated ||
    appSettingsTableAdded
  );
}

function migratePausedStudents(db) {
  const storedPausedStudents = localStorage.getItem("pausedStudents");
  if (!storedPausedStudents) return false;

  let pausedStudents;
  try {
    pausedStudents = JSON.parse(storedPausedStudents);
  } catch {
    return false;
  }
  if (!Array.isArray(pausedStudents)) return false;

  pausedStudents.forEach((studentId) => {
    db.run("UPDATE students SET is_paused = 1 WHERE id = ?;", [studentId]);
  });
  localStorage.removeItem("pausedStudents");
  return true;
}

export async function loadDBFromFile(file, downloaded = false) {
  const arrayBuffer = await file.arrayBuffer();
  try {
    project_db = new SQL.Database(new Uint8Array(arrayBuffer));
    ensureColumnsChanges(project_db);
    await saveToIndexedDB(project_db.export());
    if (downloaded) localStorage.removeItem("newSaveExists");
    window.showToast("success", "تم تحميل قاعدة البيانات.");
    setTimeout(() => window.location.reload(), 1000);
  } catch (e) {
    hideLoadingModal();
    console.error("Error loading DB from file:", e);
    throw e;
  }
}

// --- Fetch and Read File Async ---
async function fetchAndPutIntoIndexedDBFile(
  db_key,
  url,
  onSuccessCallback = function () {},
) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch file from:" + url);
    const blob = await response.blob();
    const uInt8Array = new Uint8Array(await blob.arrayBuffer());
    const db = new SQL.Database(uInt8Array);
    if (db_key === PROJECT_DB_KEY) {
      ensureColumnsChanges(db);
    }
    await saveToIndexedDB(db.export(), db_key);
    onSuccessCallback(db);
    return true;
  } catch (error) {
    console.error("Error reading file:" + error);
    return false;
  }
}

async function addServiceWorker() {
  const updateSW = registerSW({
    onNeedRefresh() {
      swal({
        title: "تم التماس تحديث جديد",
        text: "هل تريد تحديث التطبيق ؟",
        icon: "info",
        buttons: ["لا", "نعم"],
      }).then((willReload) => {
        if (willReload) {
          updateSW(true); // This triggers the SW to skip waiting and reload the page
        }
      });
    },
    onRegistered(r) {
      window.addEventListener(
        "online",
        async () => {
          r.update();
        },
        { once: true },
      );

      document.getElementById("checkForUpdatesBtn").onclick =
        async function () {
          if (!navigator.onLine) {
            showToast("warning", "لا يوجد اتصال بالإنترنت.");
            return;
          }
          await showLoadingModal("جاري التحقق من التحديثات");
          r.update();
          hideLoadingModal();
        };
    },
  });
}

// --- Initialization Async ---
async function init() {
  SQL = await initSqlJs({
    locateFile: (file) => `/${file}`,
  });

  await loadFromIndexedDB(async (savedProjectData, savedQuranData) => {
    if (savedProjectData) {
      project_db = new SQL.Database(new Uint8Array(savedProjectData));
      const columnsChanged = ensureColumnsChanges(project_db);
      if (columnsChanged) {
        await saveToIndexedDB(project_db.export());
      }
      applyDatabaseAppSettings();
      if (savedQuranData) {
        quran_db = new SQL.Database(new Uint8Array(savedQuranData));
      } else {
        if (!(await downloadQuranDB())) {
          window.showToast(
            "error",
            "فشل في إنشاء قاعدة بيانات جديدة، تأكد من الاتصال بالإنترنت.",
          );
          return;
        }
      }
      localStorage.setItem("newUser", false);
      await initializeAyatdata(quran_db);
      initEvaluationLaddersValues(project_db);
      await InitDatePickers();
      showTab("pills-home");
      nav_bar.style.removeProperty("display");
      if (document.readyState === "complete") {
        addServiceWorker();
      } else {
        window.addEventListener("load", () => {
          setTimeout(addServiceWorker, 200);
        });
      }
      // display synchronization badge
      if (localStorage.getItem("newSaveExists"))
        document.querySelectorAll(".syncBadge").forEach((syncBadge) => {
          syncBadge.style.removeProperty("display");
        });
    } else {
      showTab("pills-splash");
    }
  });
}

// --- Download Quran DB Async ---
async function downloadQuranDB() {
  return await fetchAndPutIntoIndexedDBFile(
    QURAN_DB_KEY,
    "/quran.sqlite",
    async (db) => {
      quran_db = db;
      await initializeAyatdata(db);
      await InitDatePickers();
    },
  );
}

// --- Async Utility for DataTable Reload ---
async function initOrReloadDataTable(
  selector,
  tableData,
  tableColumns,
  options = {},
  TableDetailIsShow = false,
  shoulDestroy = false,
  getTable = false,
) {
  if (DataTable.isDataTable(selector)) {
    if (shoulDestroy) {
      $(selector).DataTable().destroy();
      $(selector).empty();
    } else {
      return $(selector).DataTable().clear().rows.add(tableData).draw();
    }
  }
  let table;
  if (typeof tableColumns[0] === "object") {
    table = new DataTable(selector, {
      data: tableData,
      columns: tableColumns,
      ...options,
    });
  } else {
    function isHijriDate(text) {
      const hijriRegex =
        /(?:الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)[\s\u200F]*(\d{1,2})[\s\u200F]+(محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة)[\s\u200F]+(\d{4})[\s\u200F]*هـ/;

      return hijriRegex.test(text);
    }
    function parseHijri(text) {
      const hijriRegex =
        /(?:الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)[\s\u200F]*(\d{1,2})[\s\u200F]+(محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة)[\s\u200F]+(\d{4})[\s\u200F]*هـ/;
      const match = text.match(hijriRegex);
      if (!match) return null;

      return {
        day: match[0].split(" ")[0] + " " + match[1],
        month: match[2],
        year: match[3],
      };
    }

    function buildMonthGroups(headers) {
      const groups = [];
      let current = null;

      headers.forEach((h) => {
        if (isHijriDate(h)) {
          const { year, month } = parseHijri(h);
          const key = `${year}-${month}`;

          if (!current || current.key !== key) {
            current = {
              key,
              year,
              month,
              count: 1,
            };
            groups.push(current);
          } else {
            current.count++;
          }
        } else {
          current = null;
        }
      });

      return groups;
    }

    function buildThead(headers) {
      const thead = document.createElement("thead");
      const trMonths = document.createElement("tr");
      const trDays = document.createElement("tr");

      const monthGroups = buildMonthGroups(headers);
      let monthIndex = 0;

      headers.forEach((h) => {
        const isDate = isHijriDate(h);

        // ───── MONTH ROW ─────
        if (!isDate) {
          const th = document.createElement("th");
          th.className = `text-center ${[0, 1].includes(headers.indexOf(h)) ? "" : "header-rotated"}`;
          th.rowSpan = 2;
          th.textContent = h;
          trMonths.appendChild(th);
        } else {
          const g = monthGroups[monthIndex];
          if (g) {
            const th = document.createElement("th");
            th.className = `text-center no-sort`;
            th.colSpan = g.count;

            const monthName = g.month;
            th.textContent = `${monthName} ${g.year} هـ`;

            trMonths.appendChild(th);
            monthIndex++;
          }
        }

        // ───── DAY ROW ─────
        if (isDate) {
          const { day } = parseHijri(h);
          const th = document.createElement("th");
          th.textContent = day;
          trDays.appendChild(th);
        }
      });

      thead.appendChild(trMonths);
      thead.appendChild(trDays);
      return thead;
    }

    function buildTbody(data, headers) {
      const tbody = document.createElement("tbody");

      data.forEach((row) => {
        const tr = document.createElement("tr");

        headers.forEach((h) => {
          const td = document.createElement("td");
          td.className = `text-center ${["المجموع", "الترتيب", "المعدل", "إلزامي (%)", "النسبة (%)"].includes(h.trim()) ? "fw-bold" : ""}`;
          td.textContent = row[h] ?? "";
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });

      return tbody;
    }

    const tableEl = document.getElementById("statisticsTable");
    tableEl.innerHTML = "";
    tableEl.appendChild(buildThead(tableColumns));
    tableEl.appendChild(buildTbody(tableData, tableColumns));
    table = new DataTable(tableEl, {
      ...options,
    });
  }

  if (TableDetailIsShow) table.buttons(0).trigger();
  if (getTable) return table;
}

let pdfMakeInitialization;
async function initializePdfMake() {
  if (!pdfMakeInitialization) {
    pdfMakeInitialization = (async () => {
      await import("./pdfmake.js");
      await import("./vfs_fonts.js");
      DataTable.Buttons.pdfMake(pdfMake);
    })().catch((error) => {
      pdfMakeInitialization = null;
      throw error;
    });
  }
  return pdfMakeInitialization;
}

// show loading modal
function setLoadingModalText(text) {
  if (text) {
    loadingModalText.style.display = "block";
    loadingModalText.innerText = text + "...";
  } else {
    loadingModalText.style.display = "none";
  }
}

window.showLoadingModal = function (text = null) {
  setLoadingModalText(text);
  loadingModalShowNumber.push(text);
  if (loadingModalShowNumber.length > 1) return;

  return new Promise((resolve) => {
    // Listen for when modal is fully shown
    const handleShown = () => {
      loadingModalElement.removeEventListener("shown.bs.modal", handleShown);
      resolve(loadingModal);
    };

    loadingModalElement.addEventListener("shown.bs.modal", handleShown);
    loadingModal.show();
  });
};

window.hideLoadingModal = async function () {
  loadingModalShowNumber.pop();
  if (!loadingModalShowNumber.length) {
    loadingModal.hide();
  } else {
    setLoadingModalText(
      loadingModalShowNumber[loadingModalShowNumber.length - 1],
    );
  }
};

// --- Event Handlers Async ---
export async function createNewDB() {
  if (
    project_db &&
    !(await swal({
      text: "سيتم استبدال قاعدة البيانات الحالية. هل أنت متأكد ؟",
      icon: "warning",
      buttons: ["لا", "نعم"],
    }))
  ) {
    return;
  }

  await showLoadingModal("جاري إنشاء قاعدة بيانات جديدة");
  if (
    !(await fetchAndPutIntoIndexedDBFile(
      PROJECT_DB_KEY,
      "/default.sqlite3",
      (db) => {
        project_db = db;
      },
    )) ||
    !(await downloadQuranDB())
  ) {
    hideLoadingModal();
    window.showToast(
      "error",
      "فشل في إنشاء قاعدة بيانات جديدة، تأكد من الاتصال بالإنترنت.",
    );
    return;
  }
  window.showToast("success", "تم إنشاء قاعدة بيانات جديدة.");
  localStorage.removeItem("workingClassroomId");
  window.location.reload();
}

document.getElementById("downloadDBbtn").onclick = async function () {
  const data = project_db.export();
  download(data, "quran_students.sqlite3", "application/x-sqlite3");
};
if (!navigator.canShare) {
  document.getElementById("shareDBbtn")?.remove();
} else
  document.getElementById("shareDBbtn").onclick = async function () {
    const data = project_db.export();
    const file = new File([data], "quran_students.sqlite3", {
      type: "application/x-sqlite3",
    });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: "قاعدة بيانات طلاب القرآن",
          files: [file],
        });
      } catch (error) {
        console.log("Error sharing file:", error);
        window.showToast("error", "فشل في مشاركة الملف.");
      }
    } else {
      window.showToast("warning", "المشاركة غير مدعومة على هذا الجهاز.");
    }
  };
document.getElementById("importDBbtn").onchange = async (e) => {
  if (e.target.files) {
    if (
      project_db &&
      !(await swal({
        text: "سيتم استبدال قاعدة البيانات الحالية. هل أنت متأكد ؟",
        icon: "warning",
        buttons: ["لا", "نعم"],
      }))
    ) {
      e.target.value = "";
      return;
    }
    await showLoadingModal("جاري استيراد قاعدة البيانات");
    try {
      await loadDBFromFile(e.target.files[0]);
    } catch (e) {
      window.showToast(
        "error",
        "فشل في استرداد قاعدة البيانات. تأكد من صحة الملف.",
      );
    }
  }
};

export async function asyncDB() {
  if (!navigator.onLine) {
    window.showToast("warning", "لا يوجد اتصال بالإنترنت.");
    return;
  }

  if (project_db) {
    await showLoadingModal("جاري المزامنة");
    try {
      if (await uploadDBtoDrive(project_db.export())) {
        window.showToast("success", "تمت المزامنة بنجاح.");
        localStorage.removeItem("newSaveExists");
        document.querySelectorAll(".syncBadge").forEach((syncBadge) => {
          syncBadge.style.display = "none";
        });
      }
    } catch (e) {
      console.log(e);
      window.showToast("error", e.message);
    }
    hideLoadingModal();
  }
}

function changeWorkingClassroomHandler(option = null) {
  if (!option)
    option =
      workingClassroomSelect.options[workingClassroomSelect.selectedIndex];

  isTalkinClassroom = option.text.includes("تلقين");
  document
    .querySelector(".evaluationsRange")
    ?.classList.toggle("d-none", isTalkinClassroom);
  obligatoryCheck.disabled = isTalkinClassroom;
  isGirls = option.dataset.sex === "إناث";
  haircutInput.disabled = isGirls;
  smsIncludeHaircut.disabled = isGirls;
}

// classrooms tab
workingClassroomSelect.onchange = async function () {
  workingClassroomId = this.value;
  localStorage.setItem("workingClassroomId", workingClassroomId);
  changeWorkingClassroomHandler(this.options[this.selectedIndex]);
  reinitStatisticTable();
  getStudyDays();
  const radioBtn = document.getElementById(`classRadio-${workingClassroomId}`);
  if (radioBtn) radioBtn.checked = true;
};

async function getStudyDays() {
  if (typeof statisticsDateInput._flatpickr === "undefined") return;
  monoStudyDates =
    project_db
      .exec(
        `SELECT date FROM education_day WHERE second_day IS NULL AND class_room_id = ${workingClassroomId};`,
      )[0]
      ?.values?.map((row) => row[0]) ?? [];

  polyStudyDates =
    project_db
      .exec(
        `SELECT date FROM education_day WHERE second_day IS NOT NULL AND class_room_id = ${workingClassroomId};`,
      )[0]
      ?.values?.map((row) => row[0]) ?? [];

  statisticsDateInput._flatpickr.setDate(
    statisticsDateInput._flatpickr.selectedDates.length
      ? [
          statisticsDateInput._flatpickr.selectedDates[0],
          statisticsDateInput._flatpickr.selectedDates.at(-1),
        ]
      : [workingDay, workingDay],
    true,
  );
}

newClassroomInfosForm.onsubmit = (e) => {
  e.preventDefault();
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  const mosque = mosqueInput.value;
  const place = placeInput.value;
  const sex = sexInput.value;
  const level = levelInput.value;

  if (!mosque || !place || !sex || !level) {
    window.showToast("error", "الرجاء ملء جميع الحقول.");
    return;
  }
  try {
    if (classroomIdInput.value) {
      project_db.run(
        "UPDATE class_rooms SET mosque = ?, place = ?, sex = ? ,level = ? WHERE id = ?;",
        [mosque, place, sex, level, classroomIdInput.value],
      );
      window.showToast("success", "تم تعديل القسم بنجاح.");
    } else {
      project_db.run(
        "INSERT INTO class_rooms (mosque, place, sex, level) VALUES (?, ?, ?,?);",
        [mosque, place, sex, level],
      );
      newClassroomInfosForm.reset();
      window.showToast("success", `تم إضافة القسم بنجاح.`);
    }
    saveToIndexedDB(project_db.export());
    classroomInfosModal.hide();
    loadClassRoomsList();
  } catch (e) {
    console.error(e);
    window.showToast("error", "Error: " + e.message);
  }
};

async function loadClassRoomsList() {
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  try {
    workingClassroomSelect.options.length = 0;
    const results = project_db.exec(
      "SELECT * FROM class_rooms ORDER BY place;",
    );
    const data = [];
    if (results.length) {
      const result = results[0];
      // Cache commonly used references
      const columns = result.columns;
      const columnIndexes = {
        id: columns.indexOf("id"),
        mosque: columns.indexOf("mosque"),
        place: columns.indexOf("place"),
        sex: columns.indexOf("sex"),
        level: columns.indexOf("level"),
      };

      result.values.forEach((row) => {
        // Create button group once
        const button_group = document.createElement("div");
        button_group.className = "btn-group btn-group-sm";
        button_group.setAttribute("role", "group");
        button_group.setAttribute("aria-label", "Basic example");

        // Extract values once
        const classroomId = row[columnIndexes.id];
        const mosque = row[columnIndexes.mosque];
        const place = row[columnIndexes.place];
        const sex = row[columnIndexes.sex];
        const level = row[columnIndexes.level];

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-info btn-sm";
        editBtn.innerHTML = "تعديل";
        editBtn.onclick = () => {
          classroomInfosModal.show();
          classroomIdInput.value = classroomId;
          mosqueInput.value = mosque;
          placeInput.value = place;
          sexInput.value = sex;
          levelInput.value = level;
        };
        button_group.appendChild(editBtn);

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-danger btn-sm";
        deleteBtn.innerHTML = "حذف";
        CreateOnClickUndo(deleteBtn, async () => {
          if (
            !project_db ||
            !(await swal({
              text: "هل أنت متأكد أنك تريد حذف هذا القسم ؟",
              icon: "warning",
              buttons: ["لا", "نعم"],
            }))
          ) {
            return;
          }
          try {
            project_db.run("DELETE FROM class_rooms WHERE id = ?;", [
              classroomId,
            ]);
            saveToIndexedDB(project_db.export());
            deleteTableRow("#classroomsListTable", "id", classroomId);
            window.showToast("success", `تم حذف القسم بنجاح.`);
          } catch (e) {
            window.showToast("warning", "Error: " + e.message);
          }
        });
        button_group.appendChild(deleteBtn);

        // Add data row
        data.push({
          select: "",
          id: classroomId,
          mosque,
          place,
          sex,
          level,
          actions: button_group,
        });

        // Add select option
        const displayText = [mosque, place, sex, level].join(" - ");
        const option = new Option(displayText, classroomId);
        Object.assign(option.dataset, { sex });
        workingClassroomSelect.add(option);
      });
      if (workingClassroomId) {
        workingClassroomSelect.value = workingClassroomId;
        changeWorkingClassroomHandler();
      } else {
        workingClassroomSelect.options[0].selected = true;
        workingClassroomSelect.dispatchEvent(new Event("change"));
      }
    }
    await initOrReloadDataTable(
      "#classroomsListTable",
      data,
      [
        { data: "select" },
        { data: "id" },
        { data: "mosque" },
        { data: "place" },
        { data: "sex" },
        { data: "level" },
        { data: "actions", className: "py-1" },
      ],
      {
        select: {
          style: "multi",
          selector: "td:first-child",
          headerCheckbox: "select-page",
        },
        destroy: true,
        columnDefs: [
          {
            targets: 0,
            render: DataTable.render.select(),
          },
          { visible: false, targets: [1, 5, 6] },
          {
            targets: 6,
            orderable: false,
          },
        ],
        searching: false,
        scrollX: true,
        info: false,
        language: {
          search: "بحث",
          emptyTable: "لا توجد بيانات في الجدول.",
        },
        paging: false,
        responsive: true,

        layout: {
          topStart: {
            buttons: [
              {
                text: '<i class="fa-solid fa-table-cells"></i>',
                action: async function (e, dt, button, config) {
                  const columns = dt.columns([1, 5, 6]);
                  const isVisible = dt.column(columns[0][0]).visible();

                  columns.visible(!isVisible);
                  classroomsTableDetailIsShow = !isVisible;
                  dt.button(0).text(
                    isVisible
                      ? '<i class="fa-solid fa-table-cells">'
                      : '<i class="fa-solid fa-table"></i>',
                  );
                },
              },
              {
                text: '<i class="fa-solid fa-thumbtack"></i>',
                action: async function (e, dt) {
                  const selectedRows = dt
                    .rows({ selected: true })
                    .data()
                    .toArray();
                  if (selectedRows.length === 0) {
                    window.showToast("info", "الرجاء اختيار أقسام أولاً.");
                    return;
                  }

                  if (tabTitleLabel.nextElementSibling)
                    tabTitleLabel.nextElementSibling.remove();

                  let element = `
                      <div class="btn-group" role="group" aria-label="Basic radio toggle button group">
                      `;
                  selectedRows.forEach((row) => {
                    element += `
                        <input type="radio" class="btn-check" name="btnradio" id="classRadio-${row.id}" autocomplete="off" ${workingClassroomId == row.id ? "checked" : ""}>
                        <label class="btn btn-outline-primary" for="classRadio-${row.id}">${row.sex}</label>
                    `;
                  });
                  element += `
                      </div>`;
                  tabTitleLabel.parentElement.insertAdjacentHTML(
                    "beforeend",
                    element,
                  );
                  selectedRows.forEach((row) => {
                    document.getElementById(`classRadio-${row.id}`).onchange =
                      () => {
                        workingClassroomSelect.value = row.id;
                        workingClassroomSelect.dispatchEvent(
                          new Event("change"),
                        );
                        showTab();
                      };
                  });
                },
              },
              {
                text: "إضافة ✚",
                className: "btn btn-primary",
                attr: {
                  "data-bs-toggle": "modal",
                  "data-bs-target": "#newClassroomInfosModal",
                },
              },
            ],
          },
        },
      },
      classroomsTableDetailIsShow,
    );
  } catch (e) {
    window.showToast("warning", "Error: " + e.message);
  }
}
function create_phone_button_group(phoneValue) {
  let button_group = "غير متوفر";
  if (phoneValue) {
    button_group = document.createElement("div");
    button_group.className = "btn-group btn-group-sm";
    button_group.setAttribute("role", "group");
    button_group.setAttribute("aria-label", "Basic example");
    // call
    const callBtn = document.createElement("a");
    callBtn.href = "tel:" + phoneValue;
    callBtn.className = "btn btn-success btn-sm";
    callBtn.innerHTML = '<i class="fa-solid fa-phone-flip"></i>';
    button_group.appendChild(callBtn);
    // sms
    const smsBtn = document.createElement("a");
    smsBtn.href = "sms:" + phoneValue;
    smsBtn.className = "btn btn-info btn-sm";
    smsBtn.innerHTML = '<i class="fa-solid fa-comment-sms"></i>';
    button_group.appendChild(smsBtn);
  }
  return button_group;
}

function sendSmsToSelectedStudents(dt, phoneColumn) {
  const selectedRows = dt.rows({ selected: true }).data().toArray();
  if (selectedRows.length === 0) {
    window.showToast("info", "الرجاء اختيار طلاب أولاً.");
    return;
  }

  const phones = selectedRows
    .map((row) => row[phoneColumn])
    .filter((phoneGroup) => typeof phoneGroup !== "string")
    .map((phoneGroup) =>
      phoneGroup
        .querySelector('a[href^="tel:"]')
        ?.getAttribute("href")
        .slice(4),
    )
    .filter(Boolean);

  if (phones.length === 0) {
    window.showToast("info", "لا توجد أرقام هاتف ضمن التحديد.");
    return;
  }

  window.location.href = `sms:${phones.join(",")}`;
}

// students tab
async function loadStudentsList() {
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  try {
    const results = project_db.exec(
      "SELECT * FROM students WHERE class_room_id = ?;",
      [workingClassroomId],
    );
    const data = [];

    if (results.length) {
      const result = results[0];
      result.values.forEach((row) => {
        const isPaused = row[result.columns.indexOf("is_paused")] === 1;
        // action buttons
        const action_button_group = document.createElement("div");
        action_button_group.className = "btn-group btn-group-sm";
        action_button_group.setAttribute("role", "group");
        action_button_group.setAttribute("aria-label", "Basic example");
        // pause
        const pauseBtn = document.createElement("button");
        pauseBtn.className = "btn btn-sm" + (!isPaused ? " active" : "");
        pauseBtn.setAttribute("data-bs-toggle", "button");
        pauseBtn.innerHTML = !isPaused
          ? 'إيقاف <i class="fa-solid fa-pause"></i>'
          : 'تفعيل <i class="fa-solid fa-play"></i>';
        pauseBtn.onclick = async function () {
          if (
            !isPaused &&
            !(await swal({
              text: "هل أنت متأكد أنك تريد إيقاف هذا الطالب ؟",
              icon: "warning",
              buttons: ["لا", "نعم"],
            }))
          ) {
            return;
          }
          project_db.run("UPDATE students SET is_paused = ? WHERE id = ?;", [
            isPaused ? 0 : 1,
            row[0],
          ]);
          await saveToIndexedDB(project_db.export());
          await loadStudentsList();
        };
        action_button_group.appendChild(pauseBtn);
        // Edit
        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-info btn-sm";
        editBtn.innerHTML = '<i class="fa-solid fa-user-pen"></i> تعديل';
        editBtn.onclick = function () {
          studentInfosModal.show();
          const studentId = row[0];
          const result = project_db.exec(
            "SELECT * FROM students WHERE id = ?;",
            [studentId],
          );
          studentIdInput.value = studentId;
          firstNameInput.value =
            result[0].values[0][result[0].columns.indexOf("fname")];
          lastNameInput.value =
            result[0].values[0][result[0].columns.indexOf("lname")];
          const birthDateIndex = result[0].columns.indexOf("birthdate");
          const birthYearIndex = result[0].columns.indexOf("birthyear");
          const rawBirthDate =
            birthDateIndex >= 0
              ? result[0].values[0][birthDateIndex]
              : birthYearIndex >= 0
                ? result[0].values[0][birthYearIndex]
                : "";
          const birthdate = normalizeBirthDateValue(rawBirthDate);
          if (birthdateInput._flatpickr) {
            birthdateInput._flatpickr.setDate(birthdate, false);
          } else {
            birthdateInput.value = birthdate;
          }
          const studentPhoneIndex = result[0].columns.indexOf("student_phone");
          studentPhoneIntl?.setNumber(
            studentPhoneIndex >= 0
              ? result[0].values[0][studentPhoneIndex] || ""
              : "",
          );
          parentPhoneIntl?.setNumber(
            result[0].values[0][result[0].columns.indexOf("parent_phone")] ||
              "",
          );
        };
        action_button_group.appendChild(editBtn);
        // Delete
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-danger btn-sm";
        deleteBtn.innerHTML = '<i class="fa-solid fa-user-slash"></i> حذف';
        CreateOnClickUndo(deleteBtn, async () => {
          const studentId = row[0];
          if (
            !(await swal({
              text: "هل أنت متأكد أنك تريد حذف هذا الطالب ؟",
              icon: "warning",
              buttons: ["لا", "نعم"],
            }))
          ) {
            return;
          }
          if (!project_db) {
            window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
            return;
          }
          try {
            project_db.run("DELETE FROM students WHERE id = ?;", [studentId]);
            saveToIndexedDB(project_db.export());
            deleteTableRow("#studentsListTable", "id", row[0]);
            window.showToast(
              "success",
              `تم حذف الطالب${isGirls ? "ة" : ""} بنجاح.`,
            );
          } catch (e) {
            window.showToast("warning", "Error: " + e.message);
          }
        });
        action_button_group.appendChild(deleteBtn);

        // phone buttons
        const studentPhoneValue =
          row[result.columns.indexOf("student_phone")] || "";
        const parentPhoneValue =
          row[result.columns.indexOf("parent_phone")] || "";

        const birthDateColumnIndex = result.columns.indexOf("birthdate");
        const birthYearColumnIndex = result.columns.indexOf("birthyear");
        const rawBirthDate =
          birthDateColumnIndex >= 0
            ? row[birthDateColumnIndex]
            : birthYearColumnIndex >= 0
              ? row[birthYearColumnIndex]
              : null;

        data.push({
          select: "",
          id: row[0],
          isPaused,
          num: data.length + 1,
          name:
            row[result.columns.indexOf("fname")] +
            " " +
            row[result.columns.indexOf("lname")],
          history: `<i onclick="showRequirementsHistory(${row[0]})" class="fa-solid fa-clock-rotate-left"></i>`,
          age: calculateAgeYears(rawBirthDate),
          birthdateExport: normalizeBirthDateValue(rawBirthDate),
          parentPhone: create_phone_button_group(parentPhoneValue),
          studentPhone: create_phone_button_group(studentPhoneValue),
          actions: action_button_group,
          studentPhoneExport: studentPhoneValue,
          parentPhoneExport: parentPhoneValue,
        });
      });
    }

    await initOrReloadDataTable(
      "#studentsListTable",
      data,
      [
        { data: "select" },
        { data: "id" },
        { data: "num", className: "text-center px-0" },
        { data: "name" },
        { data: "history", className: "text-right px-0" },
        { data: "age", className: "text-center px-0" },
        { data: "parentPhone", className: "py-1" },
        { data: "studentPhone", className: "py-1" },
        { data: "actions", className: "py-1" },
        { data: "studentPhoneExport", visible: false },
        { data: "parentPhoneExport", visible: false },
        { data: "birthdateExport", visible: false },
      ],
      {
        select: {
          style: "multi",
          selector: "td:first-child",
          headerCheckbox: "select-page",
        },
        destroy: true,
        order: [[2, "asc"]],
        columnDefs: [
          {
            targets: 0,
            render: DataTable.render.select(),
          },
          { visible: false, targets: [1, 7, 8] },
          {
            targets: [0, 4, 6, 7, 8],
            orderable: false,
          },
          {
            targets: [4],
            width: "5px",
          },
        ],
        searching: false,
        scrollX: true,
        info: false,
        language: {
          search: "بحث",
          emptyTable: "لا توجد بيانات في الجدول.",
        },
        paging: false,
        responsive: true,

        layout: {
          topStart: {
            buttons: [
              {
                text: '<i class="fa-solid fa-table-cells">',
                action: async function (e, dt) {
                  const columns = dt.columns([7, 8]);
                  const isVisible = dt.column(columns[0][0]).visible();

                  columns.visible(!isVisible);
                  studentsTableDetailIsShow = !isVisible;
                  dt.button(0).text(
                    isVisible
                      ? '<i class="fa-solid fa-table-cells">'
                      : '<i class="fa-solid fa-table"></i>',
                  );
                },
              },
              {
                extend: "collection",
                text: '<i class="fa-solid fa-comment-sms">',
                attr: {
                  title: "إرسال رسالة نصية",
                  "aria-label": "إرسال رسالة نصية",
                },
                buttons: [
                  {
                    text: "الأولياء",
                    action: (e, dt) =>
                      sendSmsToSelectedStudents(dt, "parentPhone"),
                  },
                  {
                    text: "الطلبة",
                    action: (e, dt) =>
                      sendSmsToSelectedStudents(dt, "studentPhone"),
                  },
                ],
              },
              {
                text: '<i class="fa-solid fa-file-export"></i>',
                attr: {
                  title: "تصدير قائمة التلاميذ",
                  "aria-label": "تصدير قائمة التلاميذ",
                },
                action: function () {
                  if (!studentsExportModal) {
                    window.showToast("error", "نافذة التصدير غير موجودة.");
                    return;
                  }
                  studentsExportModal.show();
                },
              },
              {
                text: "إضافة ✚",
                className: "btn btn-primary",
                attr: {
                  "data-bs-toggle": "modal",
                  "data-bs-target": "#newStudentInfosModal",
                },
              },
            ],
          },
        },
      },
      studentsTableDetailIsShow,
    );
  } catch (e) {
    window.showToast("warning", "Error: " + e.message);
  }
}

function formatStudentBirthDate(value, calendar) {
  const birthDate = DateTime.fromISO(value, { zone: "utc" });
  if (!birthDate.isValid) return value || "";
  if (calendar === "hijri") {
    return birthDate
      .setLocale("ar-DZ")
      .reconfigure({ outputCalendar: "islamic-umalqura" })
      .toFormat("dd LLLL yyyy");
  }
  return birthDate.toFormat("yyyy-LL-dd");
}

document
  .querySelectorAll("#smsCustomizeModal [data-sms-option]")
  .forEach((input) => {
    const savedOption = localStorage.getItem(
      `smsMessageOption_${input.dataset.smsOption}`,
    );
    input.checked = savedOption === null ? true : savedOption === "true";
  });

const smsIncludeRequirements = document.getElementById(
  "smsIncludeRequirements",
);
const smsRequirementDetailOptions = document.querySelectorAll(
  '#smsCustomizeModal [data-sms-option^="requirement"]:not([data-sms-option="requirements"])',
);
const syncSmsRequirementOptions = () => {
  smsRequirementDetailOptions.forEach((input) => {
    input.disabled = !smsIncludeRequirements.checked;
  });
};
smsIncludeRequirements?.addEventListener("change", syncSmsRequirementOptions);
syncSmsRequirementOptions();

const smsIncludeDate = document.getElementById("smsIncludeDate");
const smsDateFormatOptions = document.querySelectorAll(
  '#smsCustomizeModal input[name="smsDateFormat"]',
);
smsDateFormatOptions.forEach((input) => {
  input.checked =
    input.value === (localStorage.getItem("smsMessageDateFormat") || "hijri");
});
const syncSmsDateFormatOptions = () => {
  smsDateFormatOptions.forEach((input) => {
    input.disabled = !smsIncludeDate.checked;
  });
};
smsIncludeDate?.addEventListener("change", syncSmsDateFormatOptions);
syncSmsDateFormatOptions();

const buildSmsDateMessage = () => {
  const date = new Date(`${workingDay}T12:00:00`);
  let format = "ar-DZ-u-ca-islamic-umalqura"
  if (document.getElementById("smsIncludeGregorianDate")?.checked) {
    format = "ar-DZ-u-ca-gregory"
  }
  const formatter = new Intl.DateTimeFormat(format, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `-----${formatter.format(date)}`;
};

const buildSmsMessage = () => {
  if (!pendingSmsMessage) return "";
  if (!pendingSmsMessage.isPresent)
    return pendingSmsMessage.absenceMessage || "";

  const selectedOptions = Array.from(
    document.querySelectorAll("#smsCustomizeModal [data-sms-option]:checked"),
  );
  const selectedRequirementOptions = new Set(
    selectedOptions.map((input) => input.dataset.smsOption),
  );
  return (
    pendingSmsMessage.name +
    "------\n" +
    selectedOptions
      .map((input) => {
        const part = pendingSmsMessage.parts[input.dataset.smsOption];
        return typeof part === "function"
          ? part(selectedRequirementOptions)
          : part;
      })
      .filter(Boolean)
      .join("\n")
  );
};

const updateSmsPreview = () => {
  const preview = document.getElementById("smsPreview");
  if (preview) preview.textContent = buildSmsMessage();
};

document
  .querySelectorAll("#smsCustomizeModal [data-sms-option]")
  .forEach((input) => input.addEventListener("change", updateSmsPreview));
smsDateFormatOptions.forEach((input) =>
  input.addEventListener("change", updateSmsPreview),
);
smsCustomizeModalElement?.addEventListener("shown.bs.modal", updateSmsPreview);

const getDefaultMessagePlatforms = () => {
  try {
    const savedPlatforms = JSON.parse(
      localStorage.getItem("defaultMessagePlatform") || "{}",
    );
    return savedPlatforms && typeof savedPlatforms === "object"
      ? savedPlatforms
      : {};
  } catch {
    return {};
  }
};

const rememberMessagePlatform = (phone, platform) => {
  if (!phone || !["sms", "telegram", "whatsapp"].includes(platform)) return;
  const savedPlatforms = getDefaultMessagePlatforms();
  savedPlatforms[phone] = platform;
  localStorage.setItem(
    "defaultMessagePlatform",
    JSON.stringify(savedPlatforms),
  );
};

const promoteSmsPlatform = (platform) => {
  const sendButton = smsSendButtonGroup?.querySelector("#smsSendConfirmBtn");
  const menuItem = Array.from(
    smsSendButtonGroup?.querySelectorAll(".dropdown-item[data-sms-channel]") ||
      [],
  ).find((item) => item.dataset.smsChannel === platform);
  if (!sendButton || !menuItem || sendButton.dataset.smsChannel === platform)
    return;

  const previousHtml = sendButton.innerHTML;
  const previousChannel = sendButton.dataset.smsChannel;
  sendButton.innerHTML = menuItem.innerHTML;
  sendButton.dataset.smsChannel = menuItem.dataset.smsChannel;
  menuItem.innerHTML = previousHtml;
  menuItem.dataset.smsChannel = previousChannel;
};

const sendSmsPreview = async (channel) => {
  if (!pendingSmsMessage) {
    window.showToast("error", "تعذر إعداد رسالة SMS.");
    return;
  }

  const message =
    document.getElementById("smsPreview")?.value ?? buildSmsMessage();

  document
    .querySelectorAll("#smsCustomizeModal [data-sms-option]:checked")
    .forEach((input) =>
      localStorage.setItem(
        `smsMessageOption_${input.dataset.smsOption}`,
        "true",
      ),
    );

  document
    .querySelectorAll("#smsCustomizeModal [data-sms-option]:not(:checked)")
    .forEach((input) =>
      localStorage.setItem(
        `smsMessageOption_${input.dataset.smsOption}`,
        "false",
      ),
    );

  smsDateFormatOptions.forEach(
    (input) =>
      input.checked &&
      localStorage.setItem("smsMessageDateFormat", input.value),
  );

  if (!message.trim()) {
    window.showToast("warning", "يرجى اختيار معلومة واحدة على الأقل.");
    return;
  }

  const { phone } = pendingSmsMessage;
  rememberMessagePlatform(phone, channel);
  if (channel === "copy") {
    try {
      await navigator.clipboard.writeText(message);
      window.showToast("success", "تم نسخ الرسالة.");
    } catch {
      window.showToast("error", "تعذر نسخ الرسالة.");
    }
    return;
  }

  pendingSmsMessage = null;
  smsCustomizeModal?.hide();
  const whatsappPhone = phone.replace(/\D/g, "");
  if (channel === "whatsapp") {
    window.open(
      `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  } else if (channel === "telegram") {
    window.open(
      `https://t.me/${whatsappPhone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  } else {
    window.location.href = `sms:${phone}?body=${encodeURIComponent(message)}`;
  }
};

const smsSendButtonGroup = document
  .getElementById("smsSendConfirmBtn")
  ?.closest(".btn-group");

smsSendButtonGroup?.addEventListener("click", (event) => {
  const menuItem = event.target.closest(".dropdown-item[data-sms-channel]");
  if (menuItem && smsSendButtonGroup.contains(menuItem)) {
    promoteSmsPlatform(menuItem.dataset.smsChannel);
    return;
  }

  const sendButton = event.target.closest("#smsSendConfirmBtn");
  if (sendButton) sendSmsPreview(sendButton.dataset.smsChannel);
});

async function exportStudents(fileType) {
    const checkedExportsColumnsInputs = document.querySelectorAll(
      "#studentsExportModal [data-export-column]:checked",
    );
    const selectedColumns = Array.from(checkedExportsColumnsInputs, (input) =>
      Number(input.dataset.exportColumn),
    ).reverse();
    if (!selectedColumns.length) {
      window.showToast("warning", "يرجى اختيار عمود واحد على الأقل.");
      return;
    }

    const birthDateCalendar = document.querySelector(
      'input[name="studentBirthDateCalendar"]:checked',
    ).value;
    const activeStudentsOnly = document.getElementById(
      "exportActiveStudentsOnly",
    ).checked;
    if (fileType === "pdf") await initializePdfMake();

    const table = $("#studentsListTable").DataTable();
    const exportButton = table.button().add(0, {
      extend: fileType === "excel" ? "excelHtml5" : "pdfHtml5",
      title: "قائمة التلاميذ",
      filename: "قائمة التلاميذ",
      exportOptions: {
        columns: selectedColumns,
        rows: (_index, rowData) => !activeStudentsOnly || !rowData.isPaused,
        modifier: { search: "applied", order: "applied" },
        format: {
          header: (data, column) => {
            if (data) {
              return data.replace(/<[^>]*>/g, " ").trim(); // Clean HTML if any
            }

            const targetInput =
              checkedExportsColumnsInputs[selectedColumns.length - column - 1];

            if (targetInput && targetInput.labels && targetInput.labels[0]) {
              let cleanText = targetInput.labels[0].textContent || "";
              return cleanText
                .replace(/[\r\n\t]/g, " ")
                .replace(/\s+/g, " ")
                .trim();
            }

            return "";
          },
          body: (data, row, column) =>
            column === 11
              ? formatStudentBirthDate(data, birthDateCalendar)
              : data,
        },
      },
      ...(fileType === "pdf"
        ? {
            customize: (doc) => {
              doc.pageSize = "A4";
              doc.pageOrientation = "portrait";
              doc.pageMargins = [20, 40, 20, 40];
              doc.defaultStyle.alignment = "right";
              const exportTable = doc.content[1];
              const tableWidths = {
                "#": 13,
                الاسم: 100,
                "تاريخ الميلاد": 70,
                "هاتف الولي": 70,
                "هاتف التلميذ": 70,
              };
              exportTable.table.widths = exportTable.table.body[0].map(
                (i) => tableWidths[i.text],
              );

              exportTable.absolutePosition = {
                x:
                  500 -
                  exportTable.table.widths.reduce(
                    (accumulator, currentValue) => accumulator + currentValue,
                    0,
                  ),
                y: 100,
              };

              // set layout
              exportTable.layout = {
                hLineWidth: function () {
                  return 1;
                },
                vLineWidth: function () {
                  return 1;
                },
                hLineColor: function () {
                  return "black";
                },
                vLineColor: function () {
                  return "black";
                },
              };
            },
          }
        : {}),
    });

    studentsExportModal.hide();
    exportButton.trigger();
    exportButton.remove();
}

document
  .getElementById("studentsExportExcelBtn")
  ?.addEventListener("click", () => exportStudents("excel"));
document
  .getElementById("studentsExportPdfBtn")
  ?.addEventListener("click", () => exportStudents("pdf"));

// day students list tab
newStudentInfosForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  const fname = firstNameInput.value;
  const lname = lastNameInput.value;
  const birthdate = normalizeBirthDateValue(birthdateInput.value);
  await Promise.all([studentPhoneIntl?.promise, parentPhoneIntl?.promise]);
  const studentPhone = studentPhoneInput.value.trim()
    ? studentPhoneIntl.getNumber()
    : null;
  const parentPhone = parentPhoneInput.value.trim()
    ? parentPhoneIntl.getNumber()
    : null;

  if (!fname || !birthdate || !lname) {
    window.showToast("error", "الرجاء ملء جميع الحقول.");
    return;
  }
  if (
    (studentPhone && !studentPhoneIntl.isValidNumber()) ||
    (parentPhone && !parentPhoneIntl.isValidNumber())
  ) {
    window.showToast("error", "يرجى إدخال رقم هاتف صالح.");
    return;
  }
  try {
    const studentColumns =
      project_db.exec("PRAGMA table_info(students);")[0]?.values ?? [];
    const hasLegacyBirthyear = studentColumns.some(
      (column) => column[1] === "birthyear",
    );
    if (studentIdInput.value) {
      project_db.run(
        hasLegacyBirthyear
          ? "UPDATE students SET fname = ?, lname = ?, birthdate = ?, birthyear = ?, student_phone = ?, parent_phone = ? WHERE id = ?;"
          : "UPDATE students SET fname = ?, lname = ?, birthdate = ?, student_phone = ?, parent_phone = ? WHERE id = ?;",
        hasLegacyBirthyear
          ? [
              fname,
              lname,
              birthdate,
              birthdate,
              studentPhone,
              parentPhone,
              studentIdInput.value,
            ]
          : [
              fname,
              lname,
              birthdate,
              studentPhone,
              parentPhone,
              studentIdInput.value,
            ],
      );
      window.showToast(
        "success",
        `تم تعديل الطالب${isGirls ? "ة" : ""} بنجاح.`,
      );
    } else {
      project_db.run(
        hasLegacyBirthyear
          ? "INSERT INTO students (fname, lname, birthdate, birthyear, student_phone, parent_phone, class_room_id, is_paused) VALUES (?, ?, ?, ?, ?, ?, ?, 0);"
          : "INSERT INTO students (fname, lname, birthdate, student_phone, parent_phone, class_room_id, is_paused) VALUES (?, ?, ?, ?, ?, ?, 0);",
        hasLegacyBirthyear
          ? [
              fname,
              lname,
              birthdate,
              birthdate,
              studentPhone,
              parentPhone,
              workingClassroomId,
            ]
          : [
              fname,
              lname,
              birthdate,
              studentPhone,
              parentPhone,
              workingClassroomId,
            ],
      );
      newStudentInfosForm.reset();
      studentIdInput.value = "";
      window.showToast(
        "success",
        `تم إضافة الالطالب${isGirls ? "ة" : ""} بنجاح.`,
      );
    }
    saveToIndexedDB(project_db.export());
    studentInfosModal.hide();
    loadStudentsList();
  } catch (e) {
    console.error(e);
    window.showToast("error", "Error: " + e.message);
  }
});

document
  .getElementById("newStudentInfosModal")
  .addEventListener("show.bs.modal", function () {
    newStudentInfosForm.reset();
    studentIdInput.value = "";
    studentPhoneIntl?.setNumber("");
    parentPhoneIntl?.setNumber("");
  });

document
  .getElementById("newClassroomInfosModal")
  .addEventListener("show.bs.modal", function () {
    newClassroomInfosForm.reset();
    classroomIdInput.value = "";
  });

document
  .getElementById("newStudentInfosModal")
  .addEventListener("shown.bs.modal", function () {
    const submitButton = document.querySelector(
      "#newStudentInfosModal [type='submit']",
    );
    if (studentIdInput.value) {
      submitButton.textContent = "تحديث";
    } else {
      submitButton.textContent = "إضافة";
    }
  });

document
  .getElementById("newClassroomInfosModal")
  .addEventListener("shown.bs.modal", function () {
    const submitButton = document.querySelector(
      "#newClassroomInfosModal [type='submit']",
    );
    if (classroomIdInput.value) {
      submitButton.textContent = "تحديث";
    } else {
      submitButton.textContent = "إضافة";
    }
  });

requirBookInput.oninput = function () {
  const quranSelectionSection = document.getElementById(
    "quranSelectionSection",
  );

  if (this.value === "القرآن الكريم") {
    quranSelectionSection.style.removeProperty("display");
    audioFileBtn.style.removeProperty("display");
    requirQuantityDetailInput.style.display = "none";
    requirQuantityInput.readOnly = true;
    nextRequirementBtn.disabled = false;
  } else {
    requirQuantityDetailInput.style.removeProperty("display");
    quranSelectionSection.style.display = "none";
    audioFileBtn.style.display = "none";
    requirQuantityInput.readOnly = false;
    requirQuantityInput.value = "0";
    nextRequirementBtn.disabled = true;
  }
  requirQuantityDetailInput.value = "";
  requirEvaluationInput.value = "10.00";
  saveStateErrorsInput.value = "0";
  saveStateAlertsInput.value = "0";
  requirRepitInput.value = "0";
  // secondAyahSelect.dispatchEvent(new Event("change"));
};

function setAttendanceInputValue(value) {
  let radioId = null;
  switch (value) {
    case 1:
      radioId = "present";
      break;
    case 0:
      radioId = "JustifiedAbsence";
      break;
    default:
      radioId = "UnjustifiedAbsence";
  }
  const radio = document.getElementById(radioId);
  radio.checked = true;
  onChangeAttendanceInputState(radio);
}

function getAttendanceInputValue() {
  switch (document.querySelector(`input[name=attendance]:checked`).id) {
    case "present":
      return 1;
    case "JustifiedAbsence":
      return 0;
    default:
      return 2;
  }
}

function onChangeAttendanceInputState(radio = null) {
  const selectedRadio =
    radio || document.querySelector(`input[name=attendance]:checked`);
  if (!selectedRadio) {
    return;
  }
  if (selectedRadio.id !== "present") {
    newStudentDayModalBody.style.display = "none";
  } else {
    try {
      evalMoyenne.value = calcEvaluationMoyenne(
        retardInput.value,
        clothingInput.value,
        haircutInput.value,
        behaviorInput.value,
        prayerInput.value,
        addedPointsInput.value,
      );
    } catch (e) {
      console.log(e);
    }
    newStudentDayModalBody.style.display = "block";
  }
}

function calcEvaluationMoyenne(
  retard,
  clothing,
  haircut,
  behavior,
  prayer,
  addedPoints,
) {
  let moyenne = 0;
  moyenne +=
    evaluationLaddersValues["retard"]["initialPresenceMark"] -
    parseInt(retard > -1 ? retard : 0) *
      evaluationLaddersValues["retard"]["retardPointsPerMinute"];
  moyenne += parseInt(clothing) || 0;
  moyenne += parseInt(haircut) || 0;
  moyenne += parseInt(behavior) || 0;
  moyenne += parseInt(prayer) || 0;
  moyenne += parseFloat(addedPoints) || 0;
  return moyenne.toFixed(2);
}

function calcRequirementMoyenne(quantity, evaluation, type, repit) {
  let value = 0;
  if (type === "حفظ") {
    value = evaluation * (quantity / 2);
  } else {
    value = evaluation * (quantity / 4);
  }

  const isUpdate = addQuranSelectionBtn.innerText === "تحديث";
  const rows = requirementsTable.querySelectorAll("tbody tr");
  let position;
  if (!isUpdate) {
    position = rows.length + 1;
  } else {
    position =
      Array.from(rows).findIndex((tr) =>
        tr.querySelector(".btn-success:disabled"),
      ) + 1;
  }
  const baseQuantity = type === "حفظ" ? quantity : quantity / 2;
  value += baseQuantity / position;
  value -=
    repit * (evaluationLaddersValues.requirments?.requirReducePerRepit || 10);

  return (value > 0.25 ? value : 0.25).toFixed(2);
}

function calcRequirementsMoyenne() {
  const headers = Array.from(
    requirementsTable.querySelectorAll("thead th"),
  ).map((header) => header.textContent.trim());
  const moyenneIndex = headers.indexOf("المعدل");

  let moyenne = 0;

  requirementsTable.querySelectorAll("tbody tr").forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (moyenneIndex !== -1) {
      moyenne += parseFloat(cells[moyenneIndex]?.textContent.trim() || "0");
    }
  });

  return (moyenne ? moyenne : 0).toFixed(2);
}

function calcRequirementEvaluation(
  requirQuantity,
  requirType,
  saveStateErrors,
  saveStateAlerts,
) {
  const errorValue = parseFloat(
    10 / (requirQuantity * (requirType === "حفظ" ? 2 : 1)),
  );
  const alertsValue = parseFloat(
    10 / (requirQuantity * (requirType === "حفظ" ? 8 : 4)),
  );
  const result = parseFloat(
    10 -
      errorValue * parseFloat(saveStateErrors) -
      alertsValue * parseFloat(saveStateAlerts),
  );
  return result > 0 ? result.toFixed(2) : 0;
}

function calcGlobalMoyenne(requirsMoyenne, evalMoyenne) {
  let globalEvaluation = 0;
  globalEvaluation = parseFloat(requirsMoyenne) + parseFloat(evalMoyenne);
  globalEvaluation = globalEvaluation > 0 ? globalEvaluation : 0;
  return globalEvaluation.toFixed(2);
}

$([
  retardInput,
  behaviorInput,
  prayerInput,
  clothingInput,
  haircutInput,
  addedPointsInput,
]).on("change input", () => {
  studentDayFormSubmitBtn.disabled = false;
  studentDayFormSubmitBtn.nextElementSibling.disabled = false;

  evalMoyenne.value = calcEvaluationMoyenne(
    retardInput.value,
    clothingInput.value,
    haircutInput.value,
    behaviorInput.value,
    prayerInput.value,
    addedPointsInput.value,
  );
});

function setRequirEvalInput() {
  requirEvaluationInput.value = calcRequirementEvaluation(
    requirQuantityInput.value,
    requirTypeInput.value,
    saveStateErrorsInput.value,
    saveStateAlertsInput.value,
  );
  requirMoyenneInput.value = calcRequirementMoyenne(
    requirQuantityInput.value,
    requirEvaluationInput.value,
    requirTypeInput.value,
    requirRepitInput.value,
  );
  document.getElementById("audioFileBtn").href =
    `quran://surah/${firstSurahSelect.value}/ayah/${firstAyahSelect.value}`;
}

$([
  // requirTypeInput,
  saveStateErrorsInput,
  saveStateAlertsInput,
  requirRepitInput,
]).on("change input", setRequirEvalInput);

// Helper function to build requirements list
function fillReuirementsTable(
  detailDataJson,
  student_id,
  setRequirementFields = true,
) {
  requirementsTable.querySelector("tbody").innerHTML = "";
  detailDataJson.forEach((item, index, arr) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item["الكتاب"]}</td>
      <td>${item["النوع"]}</td>
      <td>${item["المقدار"]}</td>
      <td>${item["التفاصيل"]}</td>
      <td>${item["التقدير"]}</td>
      <td>${item["الأخطاء"] || ""}</td>
      <td>${item["التنبيهات"] || ""}</td>
      <td>${item["المعدل"]}</td>
      <td>${item["المعرض"] || ""}</td>
      <td>${item["الإعادة"] || ""}</td>
      <td>
        <div class="btn-group" role="group" aria-label="Vertical button group">
          <button type="button" class="btn btn-success" onclick="editRequirement(this);"><i class="fa-solid fa-pen-to-square"></i></button>
          <button class="btn btn-danger btn-sm" onclick="removeRequirItem(this,${student_id})"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </td>
      <td>${item["الحصة المسائية"] || ""}</td>`;
    requirementsTable.querySelector("tbody").appendChild(row);

    if (setRequirementFields && index === arr.length - 1) {
      getNextRequirement({
        الكتاب: item["الكتاب"],
        النوع: item["النوع"],
        التفاصيل: item["التفاصيل"],
      });
    }
  });
}

function buildRequirList() {
  const requirList = [];
  const headers = Array.from(
    requirementsTable.querySelectorAll("thead th"),
  ).map((header) => header.textContent.trim());
  const rows = requirementsTable.querySelectorAll("tbody tr");
  rows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    const rowData = {};
    cells.forEach((cell, index) => {
      const key = headers[index];
      if (key) rowData[key] = cell.textContent.trim();
    });
    requirList.push(rowData);
  });
  return requirList;
}

function update_student_day_notes(
  studentId,
  working_day_id,
  is_talkin_classroom,
  attendance,
) {
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }

  const attendanceInputValue = getAttendanceInputValue();

  // Handle requirements insertion for present students
  if (attendanceInputValue === 1) {
    const requirList = buildRequirList();
    if (requirList.length) {
      project_db.run(
        "INSERT OR REPLACE INTO day_requirements (student_id, day_id, detail, moyenne) VALUES (?, ?, ?, ?);",
        [
          studentId,
          working_day_id,
          JSON.stringify(requirList),
          requirsMoyenneInput.value || "0",
        ],
      );
    } else {
      project_db.run(
        `DELETE FROM day_requirements WHERE student_id = ? AND day_id = ?;`,
        [studentId, working_day_id],
      );
    }
  }

  if (is_talkin_classroom) {
    if (attendanceInputValue === 1) {
      project_db.run(
        "INSERT OR REPLACE INTO day_evaluations (student_id, day_id, attendance) VALUES (?, ?, ?);",
        [studentId, working_day_id, attendanceInputValue],
      );
    } else if (attendanceInputValue === 2) {
      project_db.run(
        "DELETE FROM day_evaluations WHERE student_id = ? AND day_id = ?;",
        [studentId, working_day_id],
      );
      project_db.run(
        "DELETE FROM day_requirements WHERE student_id = ? AND day_id = ?;",
        [studentId, working_day_id],
      );
    }
    saveToIndexedDB(project_db.export());
    loadDayStudentsList();
    return;
  }

  // Insert or update evaluations for present or justified absence
  if (attendanceInputValue === 0 || attendanceInputValue === 1) {
    if (!studentsDayInfos.secondDayIsWorkingDay) {
      project_db.run(
        "INSERT INTO day_evaluations (student_id, day_id, attendance, retard, clothing, haircut, behavior, prayer, added_points, moyenne) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(student_id, day_id) DO UPDATE SET attendance=excluded.attendance, retard=excluded.retard, clothing=excluded.clothing, haircut=excluded.haircut, behavior=excluded.behavior, prayer=excluded.prayer, added_points=excluded.added_points, moyenne=excluded.moyenne;",
        [
          studentId,
          working_day_id,
          attendanceInputValue,
          attendanceInputValue === 1 ? retardInput.value : null,
          parseInt(clothingInput.value) || null,
          parseInt(haircutInput.value) || null,
          parseInt(behaviorInput.value) || null,
          parseInt(prayerInput.value) || null,
          parseInt(addedPointsInput.value) || null,
          attendanceInputValue === 1 ? evalMoyenne.value : 0,
        ],
      );
    } else {
      project_db.run(
        `INSERT INTO day_evaluations (student_id, day_id, attendance, second_day) VALUES (?, ?, ?, ?) ON CONFLICT(student_id, day_id) DO UPDATE SET second_day=excluded.second_day;`,
        [
          studentId,
          working_day_id,
          2,
          JSON.stringify({
            attendance: attendanceInputValue,
            retard: attendanceInputValue === 1 ? retardInput.value : null,
            clothing: parseInt(clothingInput.value) || null,
            haircut: parseInt(haircutInput.value) || null,
            behavior: parseInt(behaviorInput.value) || null,
            prayer: parseInt(prayerInput.value) || null,
            added_points: parseInt(addedPointsInput.value) || null,
            moyenne: attendanceInputValue === 1 ? evalMoyenne.value : 0,
          }),
        ],
      );
    }
  }

  let evaluationsIsDeleted = false;
  // Delete evaluations for unjustified absence
  if (attendanceInputValue === 2) {
    if (!studentsDayInfos.secondDayIsWorkingDay) {
      project_db.run(
        "UPDATE day_evaluations SET attendance = 2, retard = NULL, clothing = NULL, haircut = NULL, behavior = NULL, prayer = NULL, added_points = NULL, moyenne = NULL WHERE student_id = ? AND day_id = ?;",
        [studentId, working_day_id],
      );
      project_db.run(
        "DELETE FROM day_evaluations WHERE student_id = ? AND day_id = ? AND second_day IS NULL;",
        [studentId, working_day_id],
      );
      evaluationsIsDeleted = project_db.getRowsModified() > 0;
    } else {
      project_db.run(
        "UPDATE day_evaluations SET second_day = NULL WHERE student_id = ? AND day_id = ?;",
        [studentId, working_day_id],
      );
      if ([null, 2].includes(attendance)) {
        project_db.run(
          "DELETE FROM day_evaluations WHERE student_id = ? AND day_id = ?;",
          [studentId, working_day_id],
        );
        evaluationsIsDeleted = project_db.getRowsModified() > 0;
      }
    }
  }

  // Delete requirements for any absence
  if (attendanceInputValue === 0 || attendanceInputValue === 2) {
    if (
      evaluationsIsDeleted ||
      (studentsDayInfos.secondDayIsWorkingDay &&
        [null, 2, 0].includes(attendance))
    ) {
      project_db.run(
        "DELETE FROM day_requirements WHERE student_id = ? AND day_id = ?;",
        [studentId, working_day_id],
      );
    } else if (!studentsDayInfos.secondDayIsWorkingDay) {
      project_db.run(
        "DELETE FROM day_requirements WHERE student_id = ? AND day_id = ? AND EXISTS (SELECT 1 FROM day_evaluations WHERE student_id = ? AND day_id = ? AND (second_day IS NULL OR json_extract(second_day, '$.attendance') = 0));",
        [studentId, working_day_id, studentId, working_day_id],
      );
    }
    console.log("day_requirements deleted: ", project_db.getRowsModified() > 0);
  }

  if (!studentsDayInfos.secondDayIsWorkingDay) {
    Object.keys(teachersPoints).forEach((key) => {
      project_db.run(
        `UPDATE day_evaluations SET added_points = COALESCE(added_points, 0) + ? ,
                                  moyenne = COALESCE(moyenne, 0) + ?
                                  WHERE student_id = ?  
                                  AND day_id = ?;`,
        [teachersPoints[key], teachersPoints[key], key, working_day_id],
      );
    });
  } else {
    Object.keys(teachersPoints).forEach((key) => {
      project_db.run(
        `UPDATE day_evaluations SET second_day = json_set(
              COALESCE(second_day, '{}'), 
              '$.moyenne', COALESCE(json_extract(second_day, '$.moyenne'), 0) + ?,
              '$.added_points', COALESCE(json_extract(second_day, '$.added_points'), 0) + ?
          )
          WHERE student_id = ? AND day_id = ?;`,
        [teachersPoints[key], teachersPoints[key], key, working_day_id],
      );
    });
  }

  teachersPoints = {};
  saveToIndexedDB(project_db.export());
  loadDayStudentsList();
}

function calcRetardTime(secondDayIsWorkingDay) {
  let retardTime = 0;
  const now = DateTime.now();
  const startTime = DateTime.fromFormat(
    secondDayIsWorkingDay
      ? studentsDayInfos.secondDayInfos.start_time
      : studentsDayInfos.start_time,
    "HH:mm",
  );
  // For accurate diff calculation, set the date to today for both
  const startTimeToday = now.set({
    hour: startTime.hour,
    minute: startTime.minute + 1,
  });
  return Math.round(now.diff(startTimeToday, "minutes").minutes);
}

function checkAuthorizedOut(requirsMoyenne, minutesToAdd) {
  const time = studentsDayInfos.secondDayIsWorkingDay
    ? studentsDayInfos.secondDayInfos.start_time
    : studentsDayInfos.start_time;
  const now = new Date();
  const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
  const [h, m] = time.split(":").map(Number);
  const newTimeObj =
    h * 60 + m + (minutesToAdd + outTimeInput.valueAsNumber || 0);
  const difference = newTimeObj - currentTotalMinutes;
  return parseFloat(requirsMoyenne) !== 0 && difference < 0;
}

async function showOffCanvas(title, body, side = "top") {
  myOffcanvas.classList.remove(
    "offcanvas-top",
    "offcanvas-end",
    "offcanvas-start",
    "offcanvas-bottom",
  );
  myOffcanvas.classList.add(`offcanvas-${side}`);
  document.getElementById("offcanvasTopLabel").textContent = `${title}:`;
  document.getElementById("offcanvas-body").innerHTML = body;
  if (!myOffcanvas.classList.contains("show"))
    new bootstrap.Offcanvas(myOffcanvas).show();
}

window.markPresence = async function (
  studentId,
  isPrePriorityObj,
  noRetard = false,
) {
  const retard_time = noRetard
    ? 0
    : calcRetardTime(studentsDayInfos.secondDayIsWorkingDay);
  if (!studentsDayInfos.secondDayIsWorkingDay) {
    project_db.run(
      `INSERT INTO day_evaluations (student_id, day_id, attendance, retard, clothing, haircut, behavior, prayer, added_points, moyenne, second_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(student_id, day_id) DO UPDATE SET
           attendance = excluded.attendance,
           retard = excluded.retard,
           clothing = excluded.clothing,
           haircut = excluded.haircut,
           behavior = excluded.behavior,
           prayer = excluded.prayer,
           added_points = excluded.added_points,
           moyenne = excluded.moyenne`,
      [
        studentId,
        workingDayID,
        1,
        retard_time,
        null,
        null,
        null,
        null,
        null,
        calcEvaluationMoyenne(retard_time, null, null, null, null, null),
        null,
      ],
    );
  } else {
    project_db.run(
      `INSERT INTO day_evaluations (student_id, day_id, attendance, retard, clothing, haircut, behavior, prayer, added_points, moyenne, second_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(student_id, day_id) DO UPDATE SET
           second_day = excluded.second_day`,
      [
        studentId,
        workingDayID,
        2,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        JSON.stringify({
          attendance: 1,
          retard: retard_time,
          clothing: null,
          haircut: null,
          behavior: null,
          prayer: null,
          added_points: null,
          moyenne: calcEvaluationMoyenne(
            retard_time,
            null,
            null,
            null,
            null,
            null,
          ),
        }),
      ],
    );
  }

  if (isPrePriorityObj) {
    const prePriorityObj = localStorage.getItem(
      "priority_" + workingClassroomId,
    );
    const maxPriority = Math.max(
      ...Object.values(JSON.parse(prePriorityObj)).map((i) => {
        if (typeof i === "number") {
          return i;
        } else {
          return 0;
        }
      }),
    );
    localStorage.setItem(
      "priority_" + workingClassroomId,
      JSON.stringify({
        ...JSON.parse(
          localStorage.getItem("priority_" + workingClassroomId) || "{}",
        ),
        [`${studentId}`]: maxPriority + 1,
      }),
    );
  }

  saveToIndexedDB(project_db.export());
  await loadDayStudentsList();
};

function showAppointmentTimePicker(secondDay = false) {
  setAppointementTimeToNow();
  updateAppointmentTimeDisplay();
  addNewStudyDayBtn.onclick = () => {
    addNewStudyDay((secondDay = secondDay));
  };
  obligatoryCheck.checked = true;
  new bootstrap.Modal("#timeModal").show();
}

function updateAppointmentTimeDisplay() {
  const h = currentTime.hours.toString().padStart(2, "0");
  const m = currentTime.minutes.toString().padStart(2, "0");
  document.getElementById("timeDisplay").textContent = `${h}:${m}`;
}

function adjustApointementTimeMinutes(minutes) {
  currentTime.minutes = Math.floor(currentTime.minutes / 15) * 15;
  if (currentTime.minutes === 60) {
    currentTime.hours++;
    currentTime.minutes = 0;
  }
  currentTime.minutes += minutes;

  // Handle overflow/underflow
  while (currentTime.minutes >= 60) {
    currentTime.hours++;
    currentTime.minutes -= 60;
  }
  while (currentTime.minutes < 0) {
    currentTime.hours--;
    currentTime.minutes += 60;
  }

  // Wrap hours
  if (currentTime.hours < 0) currentTime.hours = 23;
  if (currentTime.hours > 23) currentTime.hours = 0;

  updateAppointmentTimeDisplay();
}

function setAppointementTimeToNow() {
  const now = new Date();
  currentTime.hours = now.getHours();
  currentTime.minutes = now.getMinutes();
  updateAppointmentTimeDisplay();
}

async function addNewStudyDay(secondDay = false) {
  if (!project_db) {
    indow.showToast("info", "لا يوجد قاعدة بيانات مفتوحة....");
    return;
  }

  const h = currentTime.hours.toString().padStart(2, "0");
  const m = currentTime.minutes.toString().padStart(2, "0");
  const appointment_time = `${h}:${m}`;
  if (appointment_time == null) {
    window.showToast("error", "يرجى اختيار وقت البدء.");
    return;
  } else if (!/^(2[0-3]|[0-1]?[\d]):[0-5][\d]$/.test(appointment_time)) {
    window.showToast("error", "يرجى اختيار وقت صحيح.");
    return;
  }
  if (!secondDay) {
    try {
      project_db.run(
        `INSERT OR IGNORE INTO evaluation_ladder (id, detail) VALUES (1, '${JSON.stringify(
          evaluationLaddersValues,
        )}');`,
      );
      project_db.run(
        "INSERT OR REPLACE INTO education_day (date,time, notes,class_room_id,evaluation_ladder_id,isObligatory) VALUES (?,?, ?,?,(SELECT id FROM evaluation_ladder ORDER BY rowid DESC LIMIT 1),?);",
        [
          workingDay,
          appointment_time,
          null,
          workingClassroomId,
          obligatoryCheck.checked,
        ],
      );
    } catch (error) {
      console.error(error);
      if (
        String(error).includes(
          "table education_day has no column named isObligatory",
        )
      ) {
        project_db.run(
          "ALTER TABLE education_day ADD COLUMN isObligatory BOOLEAN DEFAULT 1;",
        );
        project_db.run(
          "INSERT OR REPLACE INTO education_day (date,time, notes,class_room_id,evaluation_ladder_id,isObligatory) VALUES (?,?, ?,?,(SELECT id FROM evaluation_ladder ORDER BY rowid DESC LIMIT 1),?);",
          [
            workingDay,
            appointment_time,
            null,
            workingClassroomId,
            obligatoryCheck.checked,
          ],
        );
      }
    }
    studentsDayInfos.start_time = appointment_time;
  } else {
    project_db.run("UPDATE education_day SET second_day = ? WHERE id = ?;", [
      JSON.stringify({
        start_time: appointment_time,
        isObligatory: obligatoryCheck.checked,
        dayNote: "",
      }),
      workingDayID,
    ]);
  }

  saveToIndexedDB(project_db.export());
  getStudyDays();
  await loadDayStudentsList();
}

function setOrGetOptionValueByText(selector, text, get = false) {
  for (let i = 0; i < selector.options.length; i++) {
    if (selector.options[i].text === text) {
      if (!get) {
        selector.selectedIndex = i;
        selector.dispatchEvent(new Event("change"));
        return;
      } else {
        return selector.options[i].value;
      } // Exit the loop once the option is found and selected
    }
  }
}

async function showStudentDayModal(
  is_talkin_classroom = false,
  isMaximizeModal = false,
) {
  studentDayModal.show();
  studentDayModalElement.dispatchEvent(new Event("show.bs.modal"));
  studentDayFormSubmitBtn.disabled = true;
  studentDayFormSubmitBtn.nextElementSibling.disabled = true;

  newStudentDayModalBody.style.display = "block";
  document
    .getElementById("present")
    .parentElement.style.removeProperty("display");

  if (!isMaximizeModal) {
    document.getElementById("evaluationCollapse").parentElement.style.display =
      !isTalkinClassroom ? "block" : "none";
    document.getElementById("JustifiedAbsence").disabled =
      (studentsDayInfos.secondDayIsWorkingDay
        ? studentsDayInfos.secondDayInfos.isObligatory
        : studentsDayInfos.isObligatory) && !isTalkinClassroom
        ? false
        : true;
  } else {
    document.getElementById("evaluationCollapse").parentElement.style.display =
      !is_talkin_classroom ? "block" : "none";
    document.getElementById("JustifiedAbsence").disabled =
      minimizeBag.justifiedAbsenceInputDisabled;
  }
}

function parseRequirment(requir, book, bulletin = false) {
  if (book !== "القرآن الكريم")
    return `${book} ${bulletin ? ")" : "("}  ${requir.length > 35 ? requir.slice(0, 35) + "... " : requir} ${bulletin ? "(" : ")"}`;
  const reqlist = requir.split(requir.includes("#") ? "#" : " ");
  if (reqlist[0] == reqlist[4]) {
    const numberOfAyahs = quranData.surahs.find(
      (surah) => surah.name == reqlist[0],
    ).numberOfAyahs;
    if (numberOfAyahs == reqlist[6]) {
      if (reqlist[2] == 1)
        return `سورة ${reqlist[0]} ${bulletin ? ")" : "("}كاملة${bulletin ? "(" : ")"}`;
      else
        return `سورة ${reqlist[0]} ${bulletin ? ") " : "("}${reqlist[2]} -  النهاية ${bulletin ? "(" : ")"}`;
    }
    return `سورة ${reqlist[0]} ${bulletin ? ") " : "("}${reqlist[2]} - ${reqlist[6]}${bulletin ? " (" : ")"}`;
  } else {
    const numberOfAyahs = quranData.surahs.find(
      (surah) => surah.name == reqlist[4],
    ).numberOfAyahs;
    return `من ${reqlist[0]} (${reqlist[2]})  إلى ${reqlist[4]} ${bulletin ? ") " : "("}${numberOfAyahs == reqlist[6] ? "النهاية" : reqlist[6]}${bulletin ? "(" : ")"}`;
  }
}

window.showRequirementsHistory = function (student_id, page = 1) {
  let requirs = [];
  let requirsDates = [];
  let requirsDayIds = [];
  project_db
    .exec(
      ` SELECT dr.detail,dr.day_id,(SELECT date FROM education_day 
        WHERE id = dr.day_id) AS day_date FROM day_requirements dr
        WHERE dr.student_id = ${student_id} ORDER BY dr.day_id DESC
        LIMIT ${page * 10}`,
    )[0]
    ?.values.forEach((row) => {
      requirs.push(row[0]);
      requirsDayIds.push(row[1]);
      requirsDates.push(row[2]);
    });
  requirsDates = requirsDates.map((date) => new Date(date));
  showOffCanvas(
    `المتطلبات السابقة`,
    `<ul class="list-group"> ${requirs
      .map(
        (i, index) =>
          `<li class="list-group-item">
            <strong>${new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
              day: "numeric",
              month: "long",
              weekday: "long",
            }).format(
              requirsDates[index],
            )} (${DateTime.fromJSDate(requirsDates[index]).hasSame(DateTime.now(), "day") ? "اليوم" : fromNow(requirsDates[index]).replace("منذ", "قبل")})
            </strong> ` +
          `<i onclick="window.showAdvanceChart(${student_id},'${requirsDates[index]}')" class="col-1 fa-solid fa-chart-simple"></i><i onclick="window.editHistoricalStudentDay(${student_id},${requirsDayIds[index]},this)" class="col-1 fa-solid fa-pen-to-square" role="button" title="تعديل هذا اليوم"></i>` +
          (index === 0 && JSON.parse(i).at(-1)["الكتاب"] === "القرآن الكريم"
            ? `<a href="${getNextRequirement(
                JSON.parse(i).at(-1),
                false,
              )}" class="fa-solid fa-file-audio" target="_blank" rel="noopener noreferrer"></a>`
            : "") +
          `<ul class="list-group list-group-flush mt-2">` +
          JSON.parse(i)
            .map(
              (i) =>
                `<li class="list-group-item px-0 py-1">${i["النوع"]} - ${parseRequirment(i["التفاصيل"], i["الكتاب"])}</li> `,
            )
            .reverse()
            .join("") +
          `</ul>
          </li>`,
      )
      .join(
        "",
      )}</ul><button class="btn btn-link text-center w-100" onclick="showRequirementsHistory(${student_id},${page + 1})">أقدم...</button>
      `,
    "start",
  );
};

window.editStudentDay = function (
  studentId,
  isEvaluation = true,
  event = null,
) {
  const openEditor = window.studentDayEditors?.[`${workingDayID}:${studentId}`];
  if (!openEditor) {
    window.showToast(
      "warning",
      "تعذر العثور على بيانات هذا التلميذ لهذا اليوم.",
    );
    return;
  }
  return openEditor(isEvaluation, event || { target: null, detail: false });
};

window.editHistoricalStudentDay = async function (studentId, dayId, button) {
  if (myOffcanvas.classList.contains("show")) {
    const hidden = new Promise((resolve) =>
      myOffcanvas.addEventListener("hidden.bs.offcanvas", resolve, {
        once: true,
      }),
    );
    bootstrap.Offcanvas.getOrCreateInstance(myOffcanvas).hide();
    await hidden;
  }
  const day = project_db?.exec(
    `SELECT date, class_room_id FROM education_day WHERE id = ?`,
    [dayId],
  )[0]?.values[0];
  if (!day) {
    window.showToast("warning", "لم يتم العثور على هذا اليوم.");
    return;
  }
  const [date, classroomId] = day;
  if (Number(classroomId) !== Number(workingClassroomId)) {
    window.showToast("warning", "هذا اليوم لا ينتمي إلى القسم الحالي.");
    return;
  }
  const selectedWorkingDay = workingDay;
  const selectedDayEditable = currentDayEditable;
  workingDay = date;
  currentDayEditable = false;
  try {
    await loadDayStudentsList(studentId);
  } finally {
    // Keep the date picker and app's selected day unchanged. The editor closure
    // retains the historical day ID for saving this student's changes.
    workingDay = selectedWorkingDay;
    currentDayEditable = selectedDayEditable;
  }
  const openEditor = window.studentDayEditors?.[`${dayId}:${studentId}`];
  if (!openEditor) {
    window.showToast("warning", "تعذر فتح تحرير هذا اليوم.");
    return;
  }
  window.editStudentDay(studentId, false, { target: button, detail: false });
};

window.showAdvanceChart = function (student_id, date) {
  new bootstrap.Offcanvas(
    document.getElementById("avanceChartOffcanvas"),
  ).show();
  buildAvanceChart(student_id, getDatesInRange(new Date(date), new Date()));
};

window.changeObligatory = async function (switchElement, secondDay = false) {
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  try {
    if (secondDay) {
      project_db.run(
        "UPDATE education_day SET second_day = json_set(second_day, '$.isObligatory', json(?)) WHERE id = ?;",
        [switchElement.checked ? "true" : "false", workingDayID],
      );
    } else {
      project_db.run(
        "UPDATE education_day SET isObligatory = ? WHERE id = ?;",
        [switchElement.checked, workingDayID],
      );
    }
    saveToIndexedDB(project_db.export());
    loadDayStudentsList();
  } catch (e) {
    console.error(e);
    window.showToast("error", "Error: " + e.message);
  }
};

function isEditableDay(shouldCurrentDay = false) {
  const now = new Date();
  if (shouldCurrentDay && now.toISOString().slice(0, 10) != workingDay)
    return false;
  if (!currentDayEditable && now.toISOString().slice(0, 10) != workingDay)
    return false;

  const [targetHours, targetMinutes] = (
    studentsDayInfos.secondDayIsWorkingDay
      ? studentsDayInfos.secondDayInfos.start_time
      : studentsDayInfos.start_time
  )
    .split(":")
    .map(Number);

  const targetTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    targetHours,
    targetMinutes,
  );

  // Convert to minutes
  return (
    currentDayEditable || Math.floor((now - targetTime) / (1000 * 60)) <= 4 * 60
  );
}

function getAttendanceValue(data) {
  const data1 = data.replace("🟢", "");
  if (data1.includes("في الوقت")) return 0;
  else if (data1.includes("بعد")) {
    return parseInt(data1.replace("بعد", "").replace("د", ""));
  } else if (data1.includes("قبل")) {
    return parseInt(data1.replace("قبل", "").replace("د", "")) * -1;
  } else if (data1.includes("غياب مبرر")) {
    return 1440;
  } else {
    return 1441;
  }
}

function getMultiStudentEvaluation(studentId) {
  if (studentsDayInfos.secondDayIsWorkingDay) {
    const result = project_db.exec(
      "SELECT second_day FROM day_evaluations WHERE student_id = ? AND day_id = ?;",
      [studentId, workingDayID],
    );
    if (!result.length || !result[0].values[0][0]) return null;
    try {
      const values = JSON.parse(result[0].values[0][0]);
      return Number(values.attendance) === 1 ? values : null;
    } catch {
      return null;
    }
  }

  const result = project_db.exec(
    "SELECT attendance, retard, clothing, haircut, behavior, prayer, added_points FROM day_evaluations WHERE student_id = ? AND day_id = ?;",
    [studentId, workingDayID],
  );
  if (!result.length) return null;
  const values = Object.fromEntries(
    result[0].columns.map((column, index) => [
      column,
      result[0].values[0][index],
    ]),
  );
  return Number(values.attendance) === 1 ? values : null;
}

function showMultiStudentsEvaluationModal(students) {
  if (!editMultiStudentsEvaluationModal) return;

  const fields = [
    {
      key: "retard",
      label: "وقت الحضور",
      type: "number",
      min: "-1000",
      step: "1",
    },
    { key: "behavior", label: "السلوك", type: "select", source: behaviorInput },
    {
      key: "clothing",
      label: "الهندام",
      type: "select",
      source: clothingInput,
    },
    { key: "haircut", label: "الحلاقة", type: "select", source: haircutInput },
    { key: "prayer", label: "الصلاة", type: "number", min: "-1000", step: "5" },
    {
      key: "added_points",
      label: "نقاط إضافية",
      type: "number",
      min: "-1000",
      step: "1",
    },
  ];
  const rowContainers = Object.fromEntries(
    fields.map((field) => {
      const id =
        field.key === "added_points"
          ? "multiAddedPointsRows"
          : `multi${field.key[0].toUpperCase()}${field.key.slice(1)}Rows`;
      const container = document.getElementById(id);
      container.replaceChildren();
      return [field.key, container];
    }),
  );
  for (const field of fields.filter((item) => item.type === "select")) {
    const bulkSelect = document.getElementById(
      `multiAll${field.key[0].toUpperCase()}${field.key.slice(1)}`,
    );
    bulkSelect.innerHTML = field.source.innerHTML;
    bulkSelect.disabled = field.key === "haircut" && isGirls;
    bulkSelect.nextElementSibling.disabled = field.key === "haircut" && isGirls;
  }
  for (const field of fields.filter((item) => item.type === "number")) {
    const key =
      field.key === "added_points"
        ? "AddedPoints"
        : `${field.key[0].toUpperCase()}${field.key.slice(1)}`;
    const bulkInput = document.getElementById(`multiAll${key}`);
    bulkInput.value = "";
    bulkInput.disabled = false;
    bulkInput.nextElementSibling.disabled = false;
  }

  for (const student of students) {
    const currentValues = getMultiStudentEvaluation(student.id);
    if (!currentValues) continue;
    for (const field of fields) {
      const group = document.createElement("div");
      group.className = "input-group mb-2";
      group.dataset.studentId = student.id;
      group.dataset.present = "true";

      const nameLabel = document.createElement("span");
      nameLabel.className = "input-group-text multi-student-name";
      nameLabel.textContent = student.name;
      group.appendChild(nameLabel);

      let input;
      if (field.type === "select") {
        input = document.createElement("select");
        input.className = "form-select form-select-sm text-center";
        for (const option of field.source.options) {
          input.appendChild(option.cloneNode(true));
        }
      } else {
        input = document.createElement("input");
        input.type = "number";
        input.className = "form-control form-control-sm text-center";
        input.step = field.step;
        input.min = field.min;
        input.max = "1000";
      }
      input.dataset.evaluationField = field.key;
      input.setAttribute("aria-label", `${student.name}: ${field.label}`);
      input.value = currentValues[field.key] ?? "0";
      input.disabled = field.key === "haircut" && isGirls;
      group.appendChild(input);
      rowContainers[field.key].appendChild(group);
    }
  }
  editMultiStudentsEvaluationModal.show();
}

document
  .querySelectorAll("[data-apply-evaluation-to-all]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      const field = button.dataset.applyEvaluationToAll;
      const controlKey =
        field === "added_points"
          ? "AddedPoints"
          : `${field[0].toUpperCase()}${field.slice(1)}`;
      const bulkInput = document.getElementById(`multiAll${controlKey}`);
      if (bulkInput.value === "") {
        window.showToast("warning", "أدخل قيمة أولًا.");
        return;
      }
      const targetId =
        field === "added_points"
          ? "multiAddedPointsRows"
          : `multi${controlKey}Rows`;
      const rowInputs = document.querySelectorAll(
        `#${targetId} [data-present='true'] [data-evaluation-field]`,
      );
      let appliedCount = 0;
      rowInputs.forEach((input) => {
        if (input.disabled) return;
        input.value = bulkInput.value;
        appliedCount += 1;
      });
      if (appliedCount) {
        window.showToast(
          "success",
          `تم تطبيق القيمة على ${appliedCount} تلميذًا.`,
        );
      } else {
        window.showToast(
          "warning",
          "لا يوجد تلاميذ حاضرون لتطبيق القيمة عليهم.",
        );
      }
    });
  });

document
  .getElementById("saveMultiStudentsEvaluationBtn")
  ?.addEventListener("click", async () => {
    if (!project_db || !workingDayID) {
      window.showToast("error", "تعذر العثور على يوم الدراسة الحالي.");
      return;
    }

    let updatedStudents = 0;
    try {
      project_db.run("BEGIN TRANSACTION;");
      for (const row of document.querySelectorAll(
        "#multiRetardRows [data-present='true']",
      )) {
        const studentId = Number(row.dataset.studentId);
        const values = getMultiStudentEvaluation(studentId);
        if (!values) continue;

        for (const field of [
          "retard",
          "behavior",
          "clothing",
          "haircut",
          "prayer",
          "added_points",
        ]) {
          const input = document.querySelector(
            `#multi${field === "added_points" ? "AddedPoints" : field[0].toUpperCase() + field.slice(1)}Rows [data-student-id="${studentId}"] [data-evaluation-field]`,
          );
          if (!input || input.disabled) continue;
          const value = Number(input.value);
          values[field] = field === "retard" ? value || 0 : value || null;
        }
        values.moyenne = calcEvaluationMoyenne(
          values.retard,
          values.clothing,
          values.haircut,
          values.behavior,
          values.prayer,
          values.added_points,
        );

        if (studentsDayInfos.secondDayIsWorkingDay) {
          project_db.run(
            "UPDATE day_evaluations SET second_day = ? WHERE student_id = ? AND day_id = ?;",
            [JSON.stringify(values), studentId, workingDayID],
          );
        } else {
          project_db.run(
            "UPDATE day_evaluations SET retard = ?, clothing = ?, haircut = ?, behavior = ?, prayer = ?, added_points = ?, moyenne = ? WHERE student_id = ? AND day_id = ? AND attendance = 1;",
            [
              values.retard,
              values.clothing,
              values.haircut,
              values.behavior,
              values.prayer,
              values.added_points,
              values.moyenne,
              studentId,
              workingDayID,
            ],
          );
        }
        updatedStudents += 1;
      }
      project_db.run("COMMIT;");
      await saveToIndexedDB(project_db.export());
      editMultiStudentsEvaluationModal.hide();
      window.showToast(
        updatedStudents ? "success" : "warning",
        updatedStudents
          ? `تم تحديث تقييم ${updatedStudents} تلميذًا.`
          : "لم يتم تحديث أي تقييم.",
      );
      await loadDayStudentsList();
    } catch (error) {
      try {
        project_db.run("ROLLBACK;");
      } catch {}
      window.showToast("error", `تعذر تحديث التقييمات: ${error.message}`);
    }
  });

async function loadDayStudentsList(includeStudentId = null) {
  window.studentDayEditors = {};
  dayNoteContainer.style.display = "none";
  if (!project_db) {
    window.showToast("info", "لا توجد قاعدة بيانات مفتوحة....");
    return;
  }

  const dayResult = project_db.exec(
    `SELECT * FROM education_day WHERE class_room_id = ? AND date = ?`,
    [workingClassroomId, workingDay],
  );
  if (!dayResult.length) {
    if (DataTable.isDataTable("#dayListTable")) {
      $("#dayListTable").DataTable().destroy();
    }
    addNewDayBtn.style.display = "block";
    document.getElementById("dayListTable").style.display = "none";
    return;
  }

  // fill evaluation ladder
  const newEvalLaddersValues = JSON.parse(
    project_db.exec("SELECT detail FROM evaluation_ladder WHERE id = ?;", [
      dayResult[0].values[0][
        dayResult[0].columns.indexOf("evaluation_ladder_id")
      ],
    ])[0].values[0],
  );

  const updateEvaluation = () => {
    if (newEvalLaddersValues !== evaluationLaddersValues) {
      Object.assign(evaluationLaddersValues, newEvalLaddersValues);
      populateEvalSelects();
    }
  };

  if (
    !studentDayModalElement.classList.contains("show") &&
    maximizeModalBtn.style.display === "none"
  ) {
    updateEvaluation();
  } else {
    studentDayModalElement.addEventListener("show.bs.modal", updateEvaluation, {
      once: true,
    });
  }

  workingDayID = dayResult[0].values[0][dayResult[0].columns.indexOf("id")];
  try {
    studentsDayInfos.secondDayInfos = JSON.parse(
      dayResult[0].values[0][dayResult[0].columns.indexOf("second_day")],
    );
  } catch (e) {
    await project_db.run(
      "ALTER TABLE education_day ADD COLUMN second_day text CHECK(JSON_VALID(second_day) OR second_day IS NULL);",
    );
    await project_db.run(
      "ALTER TABLE day_evaluations ADD COLUMN second_day text CHECK(JSON_VALID(second_day) OR second_day IS NULL);",
    );
    studentsDayInfos.secondDayInfos = null;
    saveToIndexedDB(project_db.export());
    loadDayStudentsList();
    return;
  }
  if (!studentsDayInfos.secondDayInfos)
    studentsDayInfos.secondDayIsWorkingDay = false;
  const secondDayIsWorkingDay = studentsDayInfos.secondDayIsWorkingDay;

  studentsDayInfos.start_time =
    dayResult[0].values[0][dayResult[0].columns.indexOf("time")] || null;

  studentsDayInfos.dayNote =
    dayResult[0].values[0][dayResult[0].columns.indexOf("notes")] || "";
  dayNoteContainer.style.display =
    (!secondDayIsWorkingDay && studentsDayInfos.dayNote) ||
    (secondDayIsWorkingDay && studentsDayInfos.secondDayInfos.dayNote)
      ? "block"
      : "none";
  dayNoteContainer.innerHTML = `<em>${secondDayIsWorkingDay ? studentsDayInfos.secondDayInfos.dayNote : studentsDayInfos.dayNote}</em>`;

  studentsDayInfos.isObligatory =
    dayResult[0].values[0][dayResult[0].columns.indexOf("isObligatory")];
  document.getElementById("dayListTable").style.display = "block";
  addNewDayBtn.style.display = "none";

  try {
    const results = project_db.exec(`
      SELECT 
          s.id AS studentId,  
          s.fname AS studentFName,
          s.lname AS studentLName,
          s.parent_phone AS parentPhone,
          dr.detail AS "detail",
          dr.moyenne AS "requirsMoyenne",
          de.attendance AS "attendance",
          ${
            !secondDayIsWorkingDay && !isTalkinClassroom
              ? `
              de.retard AS "retard",
              de.clothing AS "clothing", 
              de.haircut AS "haircut",
              de.behavior AS "behavior",
              de.prayer AS "prayer",
              de.added_points AS "added_points",
              de.moyenne AS "evalMoyenne",`
              : ""
          }
          de.second_day AS "secondDay"
      FROM students s
      LEFT JOIN day_requirements dr ON s.id = dr.student_id AND dr.day_id = '${workingDayID}'
      LEFT JOIN day_evaluations de ON s.id = de.student_id AND de.day_id = '${workingDayID}'
      WHERE (s.class_room_id = ${workingClassroomId} AND COALESCE(s.is_paused, 0) = 0)
         OR s.id = ${Number(includeStudentId) || 0}
      GROUP BY s.id, studentFName , studentLName
      ORDER BY (s.id = ${Number(includeStudentId) || 0}) DESC, s.id
      LIMIT 100`);

    const data = [];
    requirTeacherInput.options.length = 0;
    requirTeacherInput.add(new Option("المعلم", "0", true));
    let prePriorityObj = localStorage.getItem("priority_" + workingClassroomId);
    if (JSON.parse(prePriorityObj)?.date !== workingDay) {
      prePriorityObj = null;
    }

    if (results.length) {
      const result = results[0];
      result.values.forEach((row) => {
        let retardValue,
          clothingValue,
          attendanceValue,
          haircutValue,
          behaviorValue,
          prayerValue,
          addedPointsValue,
          evalMoyenneValue;

        if (isTalkinClassroom) {
          retardValue = null;
          clothingValue = null;
          haircutValue = null;
          behaviorValue = null;
          prayerValue = null;
          addedPointsValue = null;
          evalMoyenneValue = null;
          attendanceValue = row[result.columns.indexOf("attendance")];
        } else if (!secondDayIsWorkingDay) {
          retardValue = row[result.columns.indexOf("retard")];
          clothingValue = row[result.columns.indexOf("clothing")];
          haircutValue = row[result.columns.indexOf("haircut")];
          behaviorValue = row[result.columns.indexOf("behavior")];
          prayerValue = row[result.columns.indexOf("prayer")];
          addedPointsValue = row[result.columns.indexOf("added_points")];
          evalMoyenneValue = row[result.columns.indexOf("evalMoyenne")]
            ? parseFloat(row[result.columns.indexOf("evalMoyenne")]).toFixed(2)
            : null;
          attendanceValue = row[result.columns.indexOf("attendance")];
          if (attendanceValue == "2") attendanceValue = null;
        } else {
          const secondDayData = JSON.parse(
            row[result.columns.indexOf("secondDay")],
          );
          retardValue = secondDayData?.retard ?? null;
          clothingValue = secondDayData?.clothing ?? null;
          haircutValue = secondDayData?.haircut ?? null;
          behaviorValue = secondDayData?.behavior ?? null;
          prayerValue = secondDayData?.prayer ?? null;
          addedPointsValue = secondDayData?.added_points ?? null;
          evalMoyenneValue = secondDayData?.moyenne ?? null;
          attendanceValue = secondDayData?.attendance ?? null;
        }

        const student_id = row[result.columns.indexOf("studentId")];
        const full_name =
          row[result.columns.indexOf("studentFName")] +
          " " +
          row[result.columns.indexOf("studentLName")];
        const detailDataJson = JSON.parse(
          row[result.columns.indexOf("detail")] || "[]",
        );
        // fill teacher options
        if (
          attendanceValue == "1" &&
          !Array.from(requirTeacherInput.options)
            .map((option) => option.value)
            .includes(student_id)
        ) {
          requirTeacherInput.add(new Option(full_name, student_id));
        }

        const is_talkin_classroom = isTalkinClassroom;
        function openStudentDayEditor(isEvaluation = true, event = null) {
          const preStudentsRetrys = localStorage.getItem("studentsRetrys")
            ? JSON.parse(localStorage.getItem("studentsRetrys"))
            : {};
          const nextRequirements = localStorage.getItem("nextRequirements")
            ? JSON.parse(localStorage.getItem("nextRequirements"))
            : {};
          setTimeout(() => {
            if (
              nextRequirements[student_id] &&
              requirBookInput.value == "القرآن الكريم"
            ) {
              firstSurahSelect.value =
                nextRequirements[student_id]["firstSurah"];
              firstSurahSelect.dispatchEvent(new Event("change"));
              firstAyahSelect.value = nextRequirements[student_id]["firstAyah"];
              firstAyahSelect.dispatchEvent(new Event("change"));
              secondSurahSelect.value =
                nextRequirements[student_id]["secondSurah"];
              secondSurahSelect.dispatchEvent(new Event("change"));
              secondAyahSelect.value =
                nextRequirements[student_id]["secondAyah"];
              secondAyahSelect.dispatchEvent(new Event("change"));
            }

            requirRepitInput.value = preStudentsRetrys[student_id] || 0;
            requirRepitInput.dispatchEvent(new Event("input"));
          }, 200);
          retryBtn.onclick = async () => {
            preStudentsRetrys[student_id] = preStudentsRetrys[student_id]
              ? preStudentsRetrys[student_id] + 1
              : 1;

            localStorage.setItem(
              "studentsRetrys",
              JSON.stringify(preStudentsRetrys),
            );
            studentDayModal.hide();
          };
          nextRequirementBtn.onclick = async () => {
            nextRequirements[student_id] = {
              firstSurah: firstSurahSelect.value,
              firstAyah: firstAyahSelect.value,
              secondSurah: secondSurahSelect.value,
              secondAyah: secondAyahSelect.value,
            };

            localStorage.setItem(
              "nextRequirements",
              JSON.stringify(nextRequirements),
            );
            studentDayModal.hide();
          };

          addQuranSelectionBtn.addEventListener(
            "click",
            async () => {
              delete preStudentsRetrys[student_id];
              localStorage.setItem(
                "studentsRetrys",
                JSON.stringify(preStudentsRetrys),
              );
              delete nextRequirements[student_id];
              localStorage.setItem(
                "nextRequirements",
                JSON.stringify(nextRequirements),
              );
            },
            { once: true },
          );

          teachersPoints = {};
          hideMaximizeModalBtn();

          if (
            !studentDayModalElement.classList.contains("show") &&
            maximizeModalBtn.style.display === "none"
          ) {
            minimizeModalBtn.disabled = false;
            minimizeBag.target = event.target;
          } else {
            minimizeModalBtn.disabled = true;
          }

          showStudentDayModal(is_talkin_classroom, event.detail === true);

          for (const option of requirTeacherInput.options) {
            option.disabled = option.value == student_id;
          }

          studentNameInput.value = full_name;

          if (isEvaluation && !isTalkinClassroom) {
            evaluationCollapse.show();
            requirCollapse.hide();
          } else {
            evaluationCollapse.hide();
            requirCollapse.show();
            setTimeout(() => {
              requirBookInput.scrollIntoView({ behavior: "instant" });
            }, 200);
          }

          setAttendanceInputValue(
            event.detail === true ? minimizeBag.attendance : attendanceValue,
          );

          if (event.detail === true) {
            retardInput.value = minimizeBag.retard || "0";
            clothingInput.value = minimizeBag.clothing || "0";
            haircutInput.value = minimizeBag.haircut || "0";
            behaviorInput.value = minimizeBag.behavior || "0";
            prayerInput.value = minimizeBag.prayer || "0";
            addedPointsInput.value = minimizeBag.addedPoints || "0";
            retardInput.dispatchEvent(new Event("change"));
          } else {
            if (!isTalkinClassroom) {
              retardInput.value =
                retardValue !== null
                  ? retardValue
                  : calcRetardTime(secondDayIsWorkingDay);
              clothingInput.value = clothingValue || "0";
              haircutInput.value = haircutValue || "0";
              behaviorInput.value = behaviorValue || "0";
              prayerInput.value = prayerValue || "0";
              addedPointsInput.value = addedPointsValue || "0";
              evalMoyenne.value =
                parseFloat(evalMoyenneValue).toFixed(2) ||
                calcEvaluationMoyenne(
                  retardInput.value,
                  clothingInput.value,
                  haircutInput.value,
                  behaviorInput.value,
                  prayerInput.value,
                  addedPointsInput.value,
                );
            }
          }

          historyRequirBtn.onclick = () =>
            window.showRequirementsHistory(student_id);

          if (event.detail === true) {
            fillReuirementsTable(
              minimizeBag.preRequirementsList,
              student_id,
              false,
            );
            requirsMoyenneInput.value = calcRequirementsMoyenne();
            requirTypeInput.value = minimizeBag.requirType;
            requirBookInput.value = minimizeBag.requirBook;
            requirBookInput.dispatchEvent(new Event("input"));
            if (minimizeBag.requirBook == "القرآن الكريم") {
              firstSurahSelect.value = minimizeBag["firstSurah"];
              firstSurahSelect.dispatchEvent(new Event("change"));
              firstAyahSelect.value = minimizeBag["firstAyah"];
              firstAyahSelect.dispatchEvent(new Event("change"));
              secondSurahSelect.value = minimizeBag["secondSurah"];
              secondSurahSelect.dispatchEvent(new Event("change"));
              secondAyahSelect.value = minimizeBag["secondAyah"];
              secondAyahSelect.dispatchEvent(new Event("change"));
            } else {
              requirQuantityDetailInput.value =
                minimizeBag["requirQuantityDetail"];
              requirQuantityInput.value = minimizeBag["requirQuantity"];
            }
            saveStateErrorsInput.value = minimizeBag["errors"];
            saveStateAlertsInput.value = minimizeBag["alerts"];
            setTimeout(() => {
              requirRepitInput.value = minimizeBag["requirRepit"];
              requirRepitInput.dispatchEvent(new Event("input"));
            }, 400);
            requirTeacherInput.value = minimizeBag["teacher"];
          } else {
            if (!detailDataJson.length) {
              requirementsTable.querySelector("tbody").innerHTML = "";
              const lsR = project_db.exec(`
                    SELECT dr.detail
                    FROM day_requirements dr
                    INNER JOIN education_day ed ON dr.day_id = ed.id
                    WHERE dr.student_id = ${student_id}
                    ORDER BY ed.date DESC
                    LIMIT 1;`);
              getNextRequirement(
                lsR.length ? JSON.parse(lsR[0].values[0][0]).at(-1) : null,
              );
            } else {
              fillReuirementsTable(detailDataJson, student_id);
            }
            requirsMoyenneInput.value =
              row[result.columns.indexOf("requirsMoyenne")] || "0.00";
          }

          requirTypeInput.onchange = function () {
            getNextRequirement(
              JSON.parse(
                project_db.exec(
                  `SELECT 
                (
                  SELECT j.value 
                  FROM json_each(t.detail) AS j
                  WHERE j.value ->> '$.النوع' = '${this.value}'
                  ORDER BY j.rowid DESC 
                  LIMIT 1
                ) AS last_matching_item
              FROM day_requirements AS t
              WHERE t.student_id = ${student_id} AND last_matching_item IS NOT NULL
              ORDER BY t.rowid DESC 
              LIMIT 1;`,
                )[0]?.values[0] || null,
              ),
              true,
              false,
            );
          };

          studentDayModalElement.addEventListener(
            "hide.bs.modal",
            (event) => {
              requirTypeInput.onchange = null;
            },
            { once: true },
          );

          const working_day_id = workingDayID;
          studentDayFormSubmitBtn.onclick = async function () {
            if (!project_db) {
              window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
              return;
            }
            update_student_day_notes(
              student_id,
              working_day_id,
              is_talkin_classroom,
              row[result.columns.indexOf("attendance")],
            );
            this.disabled = true;
            this.nextElementSibling.disabled = true;
          };
        }

        window.studentDayEditors[`${workingDayID}:${student_id}`] = (
          isEvaluation = true,
          event = null,
        ) => openStudentDayEditor(isEvaluation, event);

        // edit button
        const evaluationDayContainer = !isTalkinClassroom
          ? document.createElement("div")
          : null;
        if (!isTalkinClassroom) {
          const evaluationDayIcon = isEditableDay()
            ? document.createElement("i")
            : null;
          if (evaluationDayIcon) {
            evaluationDayIcon.className = "fa-solid fa-pen-to-square";
            evaluationDayIcon.onclick = (e) =>
              window.editStudentDay(student_id, true, e);
          }

          if (!attendanceValue) {
            evaluationDayContainer.append("/           ");
          } else if (
            evaluationDayIcon &&
            clothingValue == null &&
            haircutValue == null &&
            behaviorValue == null
          ) {
            evaluationDayIcon.textContent = "   " + evalMoyenneValue;
          } else {
            evaluationDayContainer.append(evalMoyenneValue + "   ");
          }
          if (evaluationDayIcon)
            evaluationDayContainer.append(evaluationDayIcon);
        }

        const requirsMoyenneValue =
          row[result.columns.indexOf("requirsMoyenne")] || "0.00";
        const parentPhone = row[result.columns.indexOf("parentPhone")];
        const studentFName = row[result.columns.indexOf("studentFName")];

        const requirmentsDayValue = attendanceValue
          ? requirsMoyenneValue
          : null;

        const addRequirsBtn =
          attendanceValue && isEditableDay()
            ? document.createElement("i")
            : null;
        if (addRequirsBtn) {
          addRequirsBtn.className = "fa-solid fa-square-plus";
          addRequirsBtn.style.cssText =
            "transform: scale(1.5); cursor: pointer;";

          addRequirsBtn.onclick = (e) => {
            window.editStudentDay(student_id, false, e);
          };
        }

        const retardText = !isTalkinClassroom
          ? retardValue < 0
            ? `قبل ${-retardValue} د `
            : retardValue == 0
              ? `في الوقت `
              : `بعد ${retardValue} د `
          : `حاضر${isGirls ? "ة" : ""}`;

        const attendanceText =
          attendanceValue == 1
            ? `<div class='mt-1'>${retardText}${
                isEditableDay(true) &&
                !isTalkinClassroom &&
                checkAuthorizedOut(requirsMoyenneValue, retardValue)
                  ? "🟢"
                  : ""
              }</div>`
            : attendanceValue == 0
              ? "غياب مبرر"
              : isEditableDay()
                ? `<button oncontextmenu="const cscy=window.scrollY;markPresence(${student_id},${prePriorityObj ? true : false},true);window.scrollTo({top: cscy,behavior: 'instant'});" 
                           onclick="const cscy=window.scrollY;markPresence(${student_id},${prePriorityObj ? true : false});window.scrollTo({top: cscy,behavior: 'instant'});" 
                           class="btn btn-sm btn-outline-primary fs-6 px-1" style=" cursor: pointer;">حاضر${isGirls ? "ة" : ""}</button>`
                : "غائب" + (isGirls ? "ة" : "");

        const requirementsSmsMessage = (selectedRequirements) =>
          !detailDataJson.length
            ? `لم ${isGirls ? "ت" : "ي"}عرض أي متطلبات اليوم.`
            : (detailDataJson.length > 1 ? "\n*" : "") +
              detailDataJson
                .map((detail) => {
                  const errorsCount =
                    detail["الأخطاء"] && detail["الأخطاء"].includes(" ")
                      ? parseInt(detail["الأخطاء"].split(" ")[0]) +
                        parseInt(detail["الأخطاء"].split(" ")[4])
                      : parseInt(detail["الأخطاء"]);
                  const alertsCount = parseInt(detail["التنبيهات"]);
                  const fields = [];
                  if (selectedRequirements.has("requirementEvaluation")) {
                    fields.push(`بتقدير ${formatEval(detail["التقدير"])}`);
                  }
                  if (detail["الكتاب"] === "القرآن الكريم") {
                    if (selectedRequirements.has("requirementErrors")) {
                      fields.push(`${errorsCount} أخطاء`);
                    }
                    if (selectedRequirements.has("requirementAlerts")) {
                      fields.push(`${alertsCount} تنبيهات`);
                    }
                  }
                  return `${detail["النوع"]} [${parseRequirment(detail["التفاصيل"], detail["الكتاب"])}]${
                    fields.length ? ` ${fields.join(" . ")}` : ""
                  }`;
                })
                .join("\n*");

        const getEvaluationLabel = (type, value) => {
          if (value == null || Number(value) === 0) return null;
          const entry = Object.entries(evaluationLaddersValues[type]).find(
            ([, mark]) => Number(mark) === Number(value),
          );
          return entry?.[0] ?? value;
        };
        const smsMessageParts = {
          retard:
            attendanceValue == 1 && retardValue != null
              ? `الحضور: ${
                  retardValue <= 0 ? `في الوقت ` : `بعد ${retardValue} د `
                }`
              : null,
          behavior:
            attendanceValue == 1 &&
            behaviorValue != null &&
            Number(behaviorValue) !== 0
              ? `السلوك: ${getEvaluationLabel("behavior", behaviorValue)}`
              : null,
          clothing:
            attendanceValue == 1 &&
            clothingValue != null &&
            Number(clothingValue) !== 0
              ? `الهندام: ${getEvaluationLabel("clothing", clothingValue)}`
              : null,
          haircut:
            !isGirls &&
            attendanceValue == 1 &&
            haircutValue != null &&
            Number(haircutValue) !== 0
              ? `الحلاقة: ${getEvaluationLabel("haircut", haircutValue)}`
              : null,
          requirements:
            attendanceValue == 1
              ? (selectedRequirements) =>
                  `المطلوب:${requirementsSmsMessage(selectedRequirements)}`
              : null,
          nextRequirements:
            localStorage.getItem("nextRequirements") &&
            JSON.parse(localStorage.getItem("nextRequirements"))[student_id]
              ? `المطلوب القادم:${parseRequirment(
                  `${
                    quranData.surahs[
                      JSON.parse(localStorage.getItem("nextRequirements"))[
                        student_id
                      ]["firstSurah"]
                    ].name
                  }#-#${JSON.parse(localStorage.getItem("nextRequirements"))[student_id]["firstAyah"]}#إلى#${
                    quranData.surahs[
                      JSON.parse(localStorage.getItem("nextRequirements"))[
                        student_id
                      ]["secondSurah"]
                    ].name
                  }#-#${JSON.parse(localStorage.getItem("nextRequirements"))[student_id]["secondAyah"]}`,
                  "القرآن الكريم",
                  false,
                )}`
              : null,
          date: buildSmsDateMessage,
        };
        const absenceSmsMessage = `السلام عليكم. ليكن في علمكم أن إبن${isGirls ? "ت" : ""}كم ${studentFName} غائب${isGirls ? "ة" : ""} عن حصة تحفيظ القرآن اليوم`;

        const historyContent = document.createElement("span");
        historyContent.innerHTML = `<i onclick="showRequirementsHistory(${row[0]})" class="fa-solid fa-clock-rotate-left"></i>`;
        if (parentPhone && isEditableDay()) {
          const smsButton = document.createElement("button");
          smsButton.type = "button";
          smsButton.className = "btn fa-solid fa-comment-sms px-2";
          smsButton.setAttribute(
            "aria-label",
            `إنشاء رسالة SMS إلى ولي ${full_name}`,
          );
          smsButton.addEventListener("click", () => {
            if (attendanceValue != 1) {
              rememberMessagePlatform(parentPhone, "sms");
              const dateMessage = smsIncludeDate.checked
                ? buildSmsDateMessage()
                : "";
              const message = [absenceSmsMessage, dateMessage]
                .filter(Boolean)
                .join("\n");
              window.location.href = `sms:${parentPhone}?body=${encodeURIComponent(message)}`;
              return;
            }
            if (!smsCustomizeModal) {
              window.showToast("error", "نافذة تخصيص رسالة SMS غير موجودة.");
              return;
            }
            pendingSmsMessage = {
              name: full_name,
              phone: parentPhone,
              isPresent: attendanceValue == 1,
              parts: smsMessageParts,
              absenceMessage: absenceSmsMessage,
            };
            promoteSmsPlatform(
              getDefaultMessagePlatforms()[parentPhone] || "sms",
            );
            updateSmsPreview();
            smsCustomizeModal.show();
          });
          historyContent.appendChild(smsButton);
        }

        data.push({
          select: "",
          id: student_id,
          student: full_name,
          history: historyContent,
          attendance: attendanceText,
          evaluation:
            attendanceValue && !isTalkinClassroom
              ? calcGlobalMoyenne(requirsMoyenneValue, evalMoyenneValue)
              : null,
          evalMoyenne: evaluationDayContainer,
          requirsMoyenne: requirmentsDayValue,
          priority:
            retardValue !== null && prePriorityObj
              ? JSON.parse(prePriorityObj)[student_id] || "/"
              : "/",
          actions: addRequirsBtn,
        });
      });
    } else {
      window.showToast("success", "لا يوجد تلاميذ.");
      showTab("pills-students");
      return;
    }
    const table = await initOrReloadDataTable(
      "#dayListTable",
      data,
      [
        { data: "select" },
        { data: "id", visible: false },
        { data: "student", className: "fw-bold fs-6 pb-0" },
        { data: "history", className: "px-0 pb-0" },
        {
          data: "attendance",
          className: "text-start pb-0 pt-1",
          type: "num",
          render: function (data, type, row) {
            if (type === "sort") {
              return getAttendanceValue(data);
            }
            return data;
          },
        },
        {
          data: "evaluation",
          visible: !isTalkinClassroom,
          className: "text-center fw-bold fs-5 pb-1",
          type: "num",
          defaultContent: "/",
          render: function (data, type, row) {
            if (type === "sort" && !data) {
              return -1;
            }
            return data;
          },
        },
        {
          data: "evalMoyenne",
          visible: !isTalkinClassroom,
          className: "text-center",
          type: "num",
          defaultContent: "/",
          render: function (data, type, row) {
            if (type === "sort") {
              if (!data || data === "/") return -1;
              else if (typeof data === "object")
                return parseFloat(data.innerHTML.split("  ")[0]);
            }
            return data;
          },
        },
        {
          data: "requirsMoyenne",
          className: "text-center",
          type: "num",
          defaultContent: "/",
          render: function (data, type, row) {
            if (type === "sort") {
              if (!data || data === "/") return -1;
            }
            return data;
          },
        },
        {
          data: "priority",
          type: "num",
          className: "fw-bold",
          render: function (data, type, row) {
            if (type === "sort") {
              if (!data || data === "/") return 1440;
            }
            return data;
          },
        },
        { data: "actions" },
      ],
      {
        select: {
          style: "multi",
          selector: "td:first-child",
          headerCheckbox: "select-page",
        },
        fixedHeader: true,
        destroy: true,
        searching: false,
        scrollX: true,
        info: false,
        language: {
          search: "بحث",
          emptyTable: "لا توجد بيانات في الجدول.",
        },
        fixedColumns: {
          start: 0,
          end: 1,
        },
        paging: false,
        responsive: true,
        order: [[1, "asc"]],
        columnDefs: [
          {
            targets: 0,
            render: DataTable.render.select(),
          },
          { targets: [0, 1, -1], orderable: false },
        ],
        layout: {
          topStart: {
            buttons: [
              // {
              //   extend: "colvis",
              //   text: '<i class="fa-solid fa-table"></i>',
              // },
              {
                extend: "collection",
                text: '<i class="fa-solid fa-arrow-down-short-wide"></i>',
                fade: 0,
                autoClose: true,
                buttons: [
                  {
                    text: "ترتيب عشوائي للجميع",
                    action: async function (e, dt) {
                      randomizePriority(dt, false);
                    },
                  },
                  {
                    text: "ترتيب عشوائي (حسب الوقت)",
                    action: async function (e, dt) {
                      randomizePriority(dt, true);
                    },
                  },
                  {
                    text: "إعادة تعيين الترتيب",
                    action: async function (e, dt) {
                      localStorage.removeItem("priority_" + workingClassroomId);
                      loadDayStudentsList();
                    },
                  },
                ],
              },
              {
                text: '<i class="fa-solid fa-1"></i>',
                className: "d-none",
                action: async function (e, dt) {
                  studentsDayInfos.secondDayIsWorkingDay =
                    !studentsDayInfos.secondDayIsWorkingDay;
                  dt.button(1).text(
                    studentsDayInfos.secondDayIsWorkingDay
                      ? '<i class="fa-solid fa-2"></i>'
                      : '<i class="fa-solid fa-1"></i>',
                  );
                  loadDayStudentsList();
                },
              },
              {
                text: '<i class="fa-solid fa-pen-to-square"></i>',
                action: async function (e, dt) {
                  if (!isEditableDay()) {
                    currentDayEditable = true;
                    loadDayStudentsList();
                    return;
                  }

                  if (isTalkinClassroom) {
                    window.showToast(
                      "info",
                      "هذه الميزة غير متوفرة في أفواج التلقين.",
                    );
                    return;
                  }

                  const selectedRows = dt
                    .rows()
                    .data()
                    .toArray();

                  if (selectedRows.length === 0) {
                    window.showToast("info", "الرجاء اختيار تلاميذ.");
                    return;
                  }
                  showMultiStudentsEvaluationModal(
                    selectedRows
                      .map((row) => ({ id: Number(row.id), name: row.student }))
                      .filter((student) => Number.isFinite(student.id)),
                  );
                },
              },
              {
                text: '<i class="fa-solid fa-arrows-rotate"></i>',
                action: async function () {
                  await loadDayStudentsList();
                },
              },
              {
                extend: "collection",
                text: "المزيد",
                fade: 0,
                autoClose: true,
                buttons: [
                  {
                    text: '<i class="fa-solid fa-plus"></i> إضافة حصة ثانية',
                    className: "add-second-day-btn d-none",
                    action: async function () {
                      showAppointmentTimePicker(true);
                    },
                  },
                  {
                    text: '<i class="fa-solid fa-minus"></i> حذف الحصة الثانية',
                    className: "d-none",
                    action: async function () {
                      if (
                        !(await swal({
                          text: "هل تريد إلغاء الحصة الثانية ؟",
                          icon: "warning",
                          buttons: ["لا", "نعم"],
                        }))
                      )
                        return;

                      if (!project_db) {
                        window.showToast(
                          "info",
                          "لا يوجد قاعدة بيانات مفتوحة.",
                        );
                        return;
                      }
                      try {
                        project_db.run(
                          "UPDATE education_day SET second_day = NULL WHERE id = ?;",
                          [workingDayID],
                        );
                        project_db.run(
                          "UPDATE day_evaluations SET second_day = NULL WHERE student_id IN (SELECT id FROM students WHERE class_room_id = ?) AND day_id = ?;",
                          [workingClassroomId, workingDayID],
                        );
                      } catch (e) {
                        console.error(e);
                        window.showToast("error", "Error: " + e.message);
                      }
                      saveToIndexedDB(project_db.export());
                      getStudyDays();
                      loadDayStudentsList();
                    },
                  },
                  {
                    text: '<i class="fa-regular fa-comment"></i> ملاحظة الحصة',
                    action: async function () {
                      swal("أكتب ملاحظة:", {
                        content: {
                          element: "input",
                          attributes: {
                            placeholder: studentsDayInfos.secondDayIsWorkingDay
                              ? studentsDayInfos.secondDayInfos.dayNote
                              : studentsDayInfos.dayNote,
                          },
                        },
                        buttons: [
                          {
                            text: "إلغاء",
                            value: false,
                            visible: true,
                            className: "",
                            closeModal: true,
                          },
                          "حفظ",
                        ],
                      }).then((value) => {
                        if (value !== false) {
                          if (!project_db) {
                            window.showToast(
                              "info",
                              "لا يوجد قاعدة بيانات مفتوحة.",
                            );
                            return;
                          }
                          try {
                            if (studentsDayInfos.secondDayIsWorkingDay) {
                              project_db.run(
                                "UPDATE education_day SET second_day = json_set(second_day, '$.dayNote', ?) WHERE id = ?;",
                                [value || null, workingDayID],
                              );
                            } else {
                              project_db.run(
                                "UPDATE education_day SET notes = ? WHERE id = ?;",
                                [value || null, workingDayID],
                              );
                            }
                            saveToIndexedDB(project_db.export());
                            dayNoteContainer.style.display = value
                              ? "block"
                              : "none";
                            dayNoteContainer.innerHTML = `<em>${value}</em>`;
                            studentsDayInfos.dayNote = value;
                          } catch (e) {
                            console.error(e);
                            window.showToast("error", "Error: " + e.message);
                          }
                        }
                      });
                    },
                  },
                  {
                    text: '<i class="fa-solid fa-circle-info"></i> معلومات اليوم',
                    className: "border-top",
                    action: async function () {
                      showOffCanvas(
                        "معلومات اليوم",
                        `<div class="mx-3">
                        ${studentsDayInfos.secondDayInfos ? "<div class='fs-5'>الحصة الأولى:</div>" : ""}
                          <div class="form-check form-switch ${isTalkinClassroom ? "d-none" : ""}">
                            <input class="form-check-input" type="checkbox" role="switch" onchange="changeObligatory(this)" ${studentsDayInfos.isObligatory ? "checked" : ""}>
                            <label class="form-check-label" >حصة إلزامية</label>
                          </div>
                          <p>وقت بدء الحصة: <strong>${
                            studentsDayInfos.start_time || "غير محدد"
                          }</strong><br>
                          عدد التلاميذ الحاضرين: <strong>${
                            project_db.exec(
                              `SELECT COUNT(*) FROM day_evaluations WHERE day_id = ${workingDayID} AND attendance = 1;`,
                            )[0].values[0][0]
                          }</strong><br>
                          ملاحظة اليوم: <em>${studentsDayInfos.dayNote || "لا توجد ملاحظة"}</em><br>
                          </p>
                        </div>
                        ${
                          studentsDayInfos.secondDayInfos
                            ? `<div class="mx-3">
                              <div class='fs-5'>الحصة الثانية:</div>
                              <div class="form-check form-switch">
                                <input class="form-check-input" type="checkbox" role="switch" onchange="changeObligatory(this,true)" ${studentsDayInfos.secondDayInfos.isObligatory ? "checked" : ""}>
                                <label class="form-check-label" >حصة إلزامية</label>
                              </div>
                              <p>وقت بدء الحصة: <strong>${
                                studentsDayInfos.secondDayInfos.start_time ||
                                "غير محدد"
                              }</strong><br>
                              عدد التلاميذ الحاضرين: <strong>${
                                project_db.exec(
                                  `SELECT COUNT(*) FROM day_evaluations WHERE day_id = ${workingDayID} AND (json_extract(second_day, '$.attendance') = 1);`,
                                )[0].values[0][0]
                              }</strong><br>
                              ملاحظة اليوم: <em>${studentsDayInfos.secondDayInfos.dayNote || "لا توجد ملاحظة"}</em><br>
                              </p>
                            </div>`
                            : ""
                        }
                      `,
                      );
                    },
                  },
                  {
                    text: "❌ إلغاء اليوم",
                    action: async function () {
                      if (
                        !(await swal({
                          text: "هل تريد إلغاء هذا اليوم ؟",
                          icon: "warning",
                          buttons: ["لا", "نعم"],
                        }))
                      )
                        return;
                      project_db.run(
                        `DELETE FROM day_evaluations WHERE day_id = ?;`,
                        [workingDayID],
                      );
                      project_db.run(
                        `DELETE FROM day_requirements WHERE day_id = ?;`,
                        [workingDayID],
                      );
                      project_db.run(
                        "DELETE FROM education_day WHERE id = ?;",
                        [workingDayID],
                      );
                      saveToIndexedDB(project_db.export());
                      getStudyDays();
                      loadDayStudentsList();
                    },
                  },
                ],
              },
            ],
          },
        },
      },
      studentsDayTableDetailIsShow,
      false,
      true,
    );
    table.columns([6, 5]).visible(!isTalkinClassroom);
    table.columns([0, 8]).visible(isEditableDay());
    if (!isTalkinClassroom) {
      if (studentsDayInfos.secondDayInfos === null) {
        table.buttons(1).nodes().addClass("d-none");
        table.button("4-0").nodes().removeClass("d-none");
        table.button("4-1").nodes().addClass("d-none");
      } else {
        table.buttons(1).nodes().removeClass("d-none");
        table.button("4-0").nodes().addClass("d-none");
        table.button("4-1").nodes().removeClass("d-none");
      }
    }

    function randomizePriority(dt, onlySameRetardtime) {
      var rows = [];
      const priorityObj = {};
      dt.rows().every(function (index) {
        var rowData = this.data();
        var attendance = getAttendanceValue(rowData.attendance);
        var isPresent =
          attendance !== null &&
          attendance !== "null" &&
          attendance !== "" &&
          attendance !== 1440 &&
          attendance !== 1441 &&
          attendance !== undefined;

        rows.push({
          index: index,
          data: rowData,
          position: attendance,
          hasPosition: isPresent,
        });
      });

      // Separate rows with and without position
      var rowsWithPosition = rows.filter((row) => row.hasPosition);
      var rowsWithoutPosition = rows.filter((row) => !row.hasPosition);

      if (onlySameRetardtime) {
        // Group by position
        var groups = {};
        rowsWithPosition.forEach(function (row) {
          if (!groups[row.position]) {
            groups[row.position] = [];
          }
          groups[row.position].push(row);
        });

        // Randomize each group separately
        var allRandomized = [];
        var groupKeys = Object.keys(groups).sort((a, b) => a - b);

        groupKeys.forEach(function (key) {
          var group = groups[key];
          // Shuffle within group
          for (var i = group.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = group[i];
            group[i] = group[j];
            group[j] = temp;
          }
          allRandomized = allRandomized.concat(group);
        });

        // Assign priorities sequentially (1 to N) based on position groups
        var priorityCounter = 1;
        allRandomized.forEach(function (row) {
          // dt.cell(row.index, 8).data(priorityCounter++);
          priorityObj[row.data.id] = priorityCounter++;
        });
      } else {
        // Shuffle ALL rows with position (original behavior)
        for (var i = rowsWithPosition.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var temp = rowsWithPosition[i];
          rowsWithPosition[i] = rowsWithPosition[j];
          rowsWithPosition[j] = temp;
        }

        // Assign priorities (start from 1)
        var priorityCounter = 1;
        rowsWithPosition.forEach(function (row) {
          // dt.cell(row.index, 8).data(priorityCounter++);
          priorityObj[row.data.id] = priorityCounter++;
        });
      }

      // Mark rows without position with '-'
      rowsWithoutPosition.forEach(function (row) {
        priorityObj[row.data.id] = null;
      });

      // dt.draw();
      localStorage.setItem(
        "priority_" + workingClassroomId,
        JSON.stringify({
          ...JSON.parse(
            localStorage.getItem("priority_" + workingClassroomId) || "{}",
          ),
          ...{ date: workingDay },
          ...priorityObj,
        }),
      );
      loadDayStudentsList();
    }
  } catch (e) {
    console.error(e);
    window.showToast("error", "Error: " + e.message);
  }
}

function formatHijriDate(date, isRange = false, year = false) {
  date.setHours(new Date().getHours());
  const formatter = new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "long",
    year: year ? "numeric" : undefined,
  });
  return `${formatter.format(date)} ${isRange ? "" : `(${DateTime.fromJSDate(date).hasSame(DateTime.now(), "day") ? "اليوم" : fromNow(date).replace("منذ", "قبل")})`}`;
}

async function InitDatePickers() {
  dayDateInput._flatpickr = flatpickr(dayDateInput, {
    mode: "single",
    altInput: true,
    altFormat: "D j F",
    dateFormat: "Y-m-d",
    maxDate: "today",
    onDayCreate: async function (dObj, dStr, fp, dayElem) {
      const dayFormat = fp.formatDate(dayElem.dateObj, "Y-m-d");
      if (monoStudyDates.includes(dayFormat)) {
        dayElem.classList.add(
          "fs-6",
          "fw-bold",
          "border-info",
          "rounded-1",
          "border",
          "border-2",
        );
      }
      if (polyStudyDates.includes(dayFormat)) {
        dayElem.classList.add(
          "fs-6",
          "fw-bold",
          "border-info",
          "rounded-1",
          "border",
          "border-4",
        );
      }
    },
    onChange: async function (selectedDates, dateStr, instance) {
      if (selectedDates.length > 0) {
        if (dateStr == new Date().toISOString().slice(0, 10)) {
          document
            .getElementsByClassName("date-icon")[0]
            .style.removeProperty("color");
        } else {
          document.getElementsByClassName("date-icon")[0].style.color =
            "#00ff4c";
        }
        workingDay = dateStr;
        currentDayEditable = false;
        // studentsDayInfos.secondDayIsWorkingDay = false;
        await loadDayStudentsList();
        instance.altInput.value = formatHijriDate(selectedDates[0]);
      }
    },
    disableMobile: "true",
    locale: {
      ...flatpickr.l10ns.ar,
      firstDayOfWeek: 6,
    },
    plugins: [
      hijriCalendarPlugin(DateTime, {
        showHijriDates: true,
        showHijriToggle: false,
      }),
    ],
  });
  // statistics date picker
  const islamicDateFormatter = new Intl.DateTimeFormat(
    "ar-DZ-u-ca-islamic-umalqura",
    {
      day: "numeric",
    },
  );

  const getIslamicDayOfMonth = (date) =>
    parseInt(islamicDateFormatter.format(date));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(
    Math.min(today.getTime(), new Date(workingDay).getTime()),
  );
  const todayIslamicDay = getIslamicDayOfMonth(today);

  // Get current Islamic month start
  const currentMonthStart = new Date(today);
  currentMonthStart.setDate(today.getDate() - (todayIslamicDay - 1));

  // Get previous Islamic month dates
  const previousMonthEnd = new Date(currentMonthStart);
  previousMonthEnd.setDate(previousMonthEnd.getDate() - 1);

  const previousMonthStartIslamicDay = getIslamicDayOfMonth(previousMonthEnd);
  const previousMonthStart = new Date(previousMonthEnd);
  previousMonthStart.setDate(
    previousMonthStart.getDate() - (previousMonthStartIslamicDay - 1),
  );

  const firstDayOfLastOctober = new Date(
    today.getMonth() < 10 ? today.getFullYear() - 1 : today.getFullYear(),
    9,
    1,
  );

  // Helper function for date manipulation
  const fp_incr = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  // Helper for getting last Saturday (week end in your logic)
  const getLastSaturday = (date) => {
    const result = new Date(date);
    const day = result.getDay(); // 0 = Sunday, 6 = Saturday
    result.setDate(result.getDate() - day + (day === 6 ? 0 : -1));
    return result;
  };

  const lastSaturday = getLastSaturday(today);
  const prevWeekSaturday = new Date(lastSaturday);
  prevWeekSaturday.setDate(prevWeekSaturday.getDate() - 7);

  statisticsDateInput._flatpickr = flatpickr(statisticsDateInput, {
    mode: "range",
    altInput: true,
    dateFormat: "Y-m-d",
    maxDate: "today",
    onDayCreate: async function (dObj, dStr, fp, dayElem) {
      const dayFormat = fp.formatDate(dayElem.dateObj, "Y-m-d");
      if (monoStudyDates.includes(dayFormat)) {
        dayElem.classList.add(
          "fs-6",
          "fw-bold",
          "border-info",
          "rounded-1",
          "border",
          "border-2",
        );
      }
      if (polyStudyDates.includes(dayFormat)) {
        dayElem.classList.add(
          "fs-6",
          "fw-bold",
          "border-info",
          "rounded-1",
          "border",
          "border-4",
        );
      }
    },
    onChange: async function (selectedDates, dateStr, instance) {
      if (
        ![
          "اليوم",
          "أمس",
          "الأسبوع الحالي",
          "الأسبوع الماضي",
          "الشهر الحالي",
          "الشهر الماضي",
        ].includes(instance.altInput.value)
      ) {
        if (selectedDates.length === 2) {
          const startHijri = formatHijriDate(selectedDates[0], true);
          const endHijri = formatHijriDate(selectedDates[1], true);
          instance.altInput.value = `${startHijri} - ${endHijri}`;
        } else if (selectedDates.length === 1) {
          instance.altInput.value = formatHijriDate(selectedDates[0], true);
        }
      }
      instance.altInput.value += ` (${
        monoStudyDates.filter((dateStr) => {
          const currentDate = new Date(dateStr);
          currentDate.setHours(0, 0, 0, 0);
          return (
            currentDate >=
              DateTime.fromJSDate(selectedDates[0]).startOf("day").toJSDate() &&
            currentDate <=
              DateTime.fromJSDate(selectedDates[1]).startOf("day").toJSDate()
          );
        }).length +
        polyStudyDates.filter((dateStr) => {
          const currentDate = new Date(dateStr);
          currentDate.setHours(0, 0, 0, 0);
          return (
            currentDate >=
              DateTime.fromJSDate(selectedDates[0]).startOf("day").toJSDate() &&
            currentDate <=
              DateTime.fromJSDate(selectedDates[1]).startOf("day").toJSDate()
          );
        }).length *
          2
      })`;
      reinitStatisticTable();
    },
    disableMobile: "true",
    locale: {
      ...flatpickr.l10ns.ar,
      firstDayOfWeek: 6,
    },
    plugins: [
      hijriCalendarPlugin(DateTime, {
        showHijriDates: true,
        showHijriToggle: false,
      }),
      rangeFlatpickrPlugin,
    ],
    ranges: {
      اليوم: [endDate, endDate],
      "الأسبوع الحالي": [lastSaturday, endDate],
      "الأسبوع الماضي": [prevWeekSaturday, fp_incr(prevWeekSaturday, 6)],
      "الشهر الحالي": [currentMonthStart, endDate],
      "الشهر الماضي": [previousMonthStart, previousMonthEnd],
      "الموسم الحالي": [firstDayOfLastOctober, endDate],
    },
    rangesOnly: false, // only show the ranges menu unless the custom range button is selected
    rangesAllowCustom: true, // adds a Custom Range button to show the calendar
    rangesCustomLabel: "تخصيص",
  });
  getStudyDays();
}

function initializeToast() {
  window.showToast = function (type, message, delay = 4000, closeBtn = true) {
    if (!window._toastReady) {
      window._toastQueue.push({ message, type, delay, closeBtn });
      return;
    }
    window._realShowToast(message, type, delay, closeBtn);
  };

  function createToastElement(message, type, closeBtn) {
    const el = document.createElement("div");
    const bg =
      type === "error"
        ? "bg-danger text-white"
        : type === "success"
          ? "bg-success text-white"
          : type === "warning"
            ? "bg-warning text-dark"
            : "bg-info text-white";
    el.className = `toast ${bg} border-0`;
    el.setAttribute("role", "alert");
    el.setAttribute("aria-live", "assertive");
    el.setAttribute("aria-atomic", "true");
    el.innerHTML = `
          <div class="d-flex">
            <div class="toast-body text-center">${message}</div>
            ${closeBtn ? `<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>` : ""}
          </div>
        `;
    return el;
  }
  window._realShowToast = function (
    message,
    type,
    delay = 4000,
    closeBtn = true,
  ) {
    if (!toastWrapper) {
      alert(message);
      return;
    }
    const el = createToastElement(message, type, closeBtn);
    toastWrapper.appendChild(el);

    if (window.bootstrap && typeof window.bootstrap.Toast === "function") {
      try {
        const bsToast = new bootstrap.Toast(el, { delay });
        bsToast.show();
        el.addEventListener("hidden.bs.toast", () => el.remove());
        return;
      } catch (err) {
        console.warn("bootstrap.Toast threw, falling back:", err);
      }
    }

    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 10);
    setTimeout(() => el.remove(), delay + 250);
  };

  window._toastReady = true;
  if (Array.isArray(window._toastQueue) && window._toastQueue.length) {
    window._toastQueue.forEach((t) =>
      window._realShowToast(t.message, t.type, t.delay),
    );
    window._toastQueue.length = 0;
  }
}

function getNextRequirement(
  detail = null,
  setRequirementFields = true,
  setRequirementType = true,
) {
  let requirBookValue = "";
  let requirTypeValue;
  let firstSurahValue = "1";
  let firstAyahValue = "1";
  if (detail) {
    const Type = detail["النوع"];
    const splitChar = detail["التفاصيل"].includes("#") ? "#" : " ";
    const startSurahName = detail["التفاصيل"].split(splitChar).at(0);
    const finishSurahName = detail["التفاصيل"].split(splitChar).at(-3);
    const firstAyahNum =
      parseInt(detail["التفاصيل"].split(splitChar).at(-1)) + 1;
    requirBookValue = detail["الكتاب"];

    if (requirBookValue == "القرآن الكريم") {
      firstSurahValue = quranData.surahs.find(
        (surah) => surah.name == finishSurahName,
      ).number;

      if (
        quranData.surahs.find((surah) => surah.name == finishSurahName)
          .numberOfAyahs < firstAyahNum
      ) {
        if (Type == "حفظ") {
          requirTypeValue = "حصيلة";
          firstAyahValue = "1";
        } else {
          requirTypeValue = Type == "حصيلة" ? "حفظ" : "مراجعة";
          if (Type == "مراجعة" && startSurahName !== finishSurahName) {
            firstSurahValue =
              quranData.surahs.find((surah) => surah.name == startSurahName)
                .number - 1;
          } else {
            firstSurahValue -= 1;
          }
        }
      } else {
        firstAyahValue = firstAyahNum;
        requirTypeValue = Type;
      }
    } else {
      requirTypeValue = Type;
    }
  }

  if (setRequirementFields) {
    requirBookInput.value = requirBookValue;
    requirBookInput.dispatchEvent(new Event("input"));
    if (requirBookValue == "القرآن الكريم") {
      if (setRequirementType) {
        requirTypeInput.value = requirTypeValue;
        saveStateErrorsInput.dispatchEvent(new Event("change"));
      }
      firstSurahSelect.value = firstSurahValue;
      firstSurahSelect.dispatchEvent(new Event("change"));
      firstAyahSelect.value = firstAyahValue;
      firstAyahSelect.dispatchEvent(new Event("change"));
    }
    requirTeacherInput.value = "0";
  } else {
    return `quran://surah/${firstSurahValue}/ayah/${firstAyahValue}`;
  }
}

window.editRequirement = function (button) {
  const row = button.closest("tr");
  if (addQuranSelectionBtn.innerText == "تحديث") {
    requirementsTable
      .querySelectorAll("tbody tr")
      .forEach(
        (r) =>
          (r.lastElementChild.previousElementSibling.querySelector(
            ".btn-success",
          ).disabled = false),
      );
  } else {
    addQuranSelectionBtn.innerText = "تحديث";
    retryBtn.disabled = true;
    nextRequirementBtn.disabled = true;
  }
  row.lastElementChild.previousElementSibling.querySelector(
    ".btn-success",
  ).disabled = true;
  requirBookInput.value = row.firstElementChild.textContent;
  // requirBookInput.dispatchEvent(new Event("input"));
  requirTypeInput.value = row.firstElementChild.nextElementSibling.textContent;
  // requirTypeInput.dispatchEvent(new Event("change"));
  const detail =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim();

  if (requirBookInput.value == "القرآن الكريم") {
    const splitChar = detail.includes("#") ? "#" : " ";
    const startSurahName = detail.split(splitChar).at(0);
    const finishSurahName = detail.split(splitChar).at(-3);
    setOrGetOptionValueByText(firstSurahSelect, startSurahName);
    setOrGetOptionValueByText(secondSurahSelect, finishSurahName);
    firstAyahSelect.value = detail.split(splitChar).at(2);
    secondAyahSelect.value = detail.split(splitChar).at(-1);
    secondAyahSelect.dispatchEvent(new Event("change"));
  } else {
    requirQuantityDetailInput.value = detail;
    requirQuantityInput.value =
      row.firstElementChild.nextElementSibling.nextElementSibling.textContent;
  }
  const saveStateErrors =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim() ||
    "0";
  saveStateErrorsInput.value = !saveStateErrors.includes("+")
    ? saveStateErrors
    : parseInt(saveStateErrors.split(" ")[0]) +
      parseInt(saveStateErrors.split(" ")[4]);
  saveStateAlertsInput.value =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim() ||
    "0";

  requirRepitInput.value =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim() ||
    "0";

  const teacherName =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim();

  setOrGetOptionValueByText(requirTeacherInput, teacherName);
  setRequirEvalInput();
  requirBookInput.scrollIntoView({ behavior: "instant" });

  if (requirTeacherInput.value !== "0") {
    teachersPoints[requirTeacherInput.value] =
      (teachersPoints[requirTeacherInput.value] || 0) -
      Math.floor(parseFloat(requirQuantityInput.value));
  }

  addQuranSelectionBtn.onclick = () => {
    addRequirToTable(row);
    addQuranSelectionBtn.innerText = "إضافة";
    retryBtn.disabled = false;
    nextRequirementBtn.disabled = false;
    addQuranSelectionBtn.onclick = () => addRequirToTable();
    requirBookInput.dispatchEvent(new Event("change"));
  };
  studentDayModalElement.addEventListener(
    "hide.bs.modal",
    (event) => {
      addQuranSelectionBtn.innerText = "إضافة";
      retryBtn.disabled = false;
      nextRequirementBtn.disabled = false;
      addQuranSelectionBtn.onclick = () => addRequirToTable();
    },
    { once: true },
  );
};

window.removeRequirItem = function (button, student_id = null) {
  const row = button.closest("tr");
  const quantity =
    row.firstElementChild.nextElementSibling.nextElementSibling.textContent;
  const teacherName =
    row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim();

  if (teacherName !== "المعلم") {
    teachersPoints[
      setOrGetOptionValueByText(requirTeacherInput, teacherName, true)
    ] =
      (teachersPoints[
        setOrGetOptionValueByText(requirTeacherInput, teacherName, true)
      ] || 0) - Math.floor(parseFloat(quantity));
  }
  row.remove();
  requirsMoyenneInput.value = calcRequirementsMoyenne();
  studentDayFormSubmitBtn.disabled = false;
  studentDayFormSubmitBtn.nextElementSibling.disabled = false;

  if (requirementsTable.rows.length >= 2) {
    getNextRequirement({
      الكتاب:
        requirementsTable.rows[requirementsTable.rows.length - 1]
          .firstElementChild.textContent,
      النوع:
        requirementsTable.rows[requirementsTable.rows.length - 1]
          .firstElementChild.nextElementSibling.textContent,
      التفاصيل:
        requirementsTable.rows[requirementsTable.rows.length - 1]
          .firstElementChild.nextElementSibling.nextElementSibling
          .nextElementSibling.textContent,
    });
  } else {
    requirBookInput.value = row.firstElementChild.textContent;
    requirBookInput.dispatchEvent(new Event("input"));
    requirTypeInput.value =
      row.firstElementChild.nextElementSibling.textContent;
    saveStateErrorsInput.dispatchEvent(new Event("change"));
    const detail =
      row.firstElementChild.nextElementSibling.nextElementSibling.nextElementSibling.textContent.trim();

    const splitChar = detail.includes("#") ? "#" : " ";
    const startSurahName = detail.split(splitChar).at(0);
    if (requirBookInput.value == "القرآن الكريم") {
      setOrGetOptionValueByText(firstSurahSelect, startSurahName);
      firstSurahSelect.dispatchEvent(new Event("change"));
      firstAyahSelect.value = detail.split(splitChar).at(2);
      firstAyahSelect.dispatchEvent(new Event("change"));
    }
    requirTeacherInput.value = "0";
  }
};

function addRequirToTable(row = false) {
  if (
    !requirBookInput.value ||
    !requirQuantityDetailInput.value ||
    !requirTypeInput.value ||
    !requirQuantityInput.value ||
    !requirEvaluationInput.value
  ) {
    window.showToast("error", "الرجاء إدخال الحقول اللازمة.");
    return;
  }
  const newRow = document.createElement("tr");
  const removeBtnId = `removeRequirBtn-${requirementsTable.querySelectorAll("tbody tr").length + 1}`;
  newRow.innerHTML = `
    <td>${requirBookInput.value}</td>
    <td>${requirTypeInput.value}</td>
    <td>${requirQuantityInput.value}</td>
    <td>${requirQuantityDetailInput.value}</td>
    <td>${requirEvaluationInput.value}</td>
    <td>${saveStateErrorsInput.value}</td>
    <td>${saveStateAlertsInput.value}</td>
    <td>${requirMoyenneInput.value}</td>
    <td>${requirTeacherInput.options[requirTeacherInput.selectedIndex].text}</td>
    <td>${requirRepitInput.value}</td>
    <td>
    <div class="btn-group" role="group" aria-label="Vertical button group">
      <button type="button" class="btn btn-success" onclick="window.editRequirement(this);"><i class="fa-solid fa-pen-to-square"></i></button>
      <button id="${removeBtnId}" class="btn btn-danger btn-sm"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <td>${studentsDayInfos.secondDayIsWorkingDay}</td>
    </td>`;
  if (!row) requirementsTable.querySelector("tbody").appendChild(newRow);
  else row.replaceWith(newRow);
  document.getElementById(removeBtnId).onclick = async (e) => {
    teachersPoints[requirTeacherInput.value] =
      teachersPoints[requirTeacherInput.value] -
      Math.floor(
        parseFloat(
          e.target.parentNode.parentNode.previousElementSibling
            .previousElementSibling.previousElementSibling
            .previousElementSibling.previousElementSibling
            .previousElementSibling.previousElementSibling.textContent,
        ),
      );
    removeRequirItem(e.target);
  };

  if (requirTeacherInput.value !== "0") {
    teachersPoints[requirTeacherInput.value] =
      (teachersPoints[requirTeacherInput.value] || 0) +
      Math.floor(parseFloat(requirQuantityInput.value));
  }

  requirsMoyenneInput.value = calcRequirementsMoyenne();
  studentDayFormSubmitBtn.disabled = false;
  studentDayFormSubmitBtn.nextElementSibling.disabled = false;
  getNextRequirement({
    الكتاب: requirBookInput.value,
    النوع: requirTypeInput.value,
    التفاصيل: requirQuantityDetailInput.value,
  });
  document.getElementById("requirListView").scrollIntoView();
}

addQuranSelectionBtn.onclick = () => addRequirToTable();

// Evaluation Ladder
async function initEvaluationLaddersValues(db) {
  try {
    Object.assign(
      evaluationLaddersValues,
      JSON.parse(
        db.exec(
          "SELECT detail FROM evaluation_ladder ORDER BY rowid DESC LIMIT 1;",
        )[0].values[0],
      ),
    );
  } catch {}
}

function populateEvalSelects() {
  for (const type of ["behavior", "clothing", "haircut"]) {
    const select = document.getElementById(type);
    select.innerHTML = "";
    for (const [key, value] of Object.entries(
      evaluationLaddersValues[type],
    ).toSorted((a, b) => b[1] - a[1])) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = key.charAt(0).toUpperCase() + key.slice(1);
      select.appendChild(option);
    }
    select.innerHTML += '<option value="0" selected>بدون تقييم</option>';
  }
}

function displayEvalLadder(evalLaddersValues = null) {
  if (!evalLaddersValues) evalLaddersValues = evaluationLaddersValues;
  document.getElementById("initialPresenceMark").value =
    evalLaddersValues.retard.initialPresenceMark;
  document.getElementById("retardPointsPerMinute").value =
    evalLaddersValues.retard.retardPointsPerMinute;
  document.getElementById("requirReducePerRepit").value =
    evalLaddersValues.requirments?.requirReducePerRepit || 10;
  document.getElementById("requirReducePerAlert").value =
    evalLaddersValues.requirments?.requirReducePerAlert || 2;
  for (const type of ["behavior", "clothing", "haircut"]) {
    const list = document.getElementById(type + "-marksList");
    list.innerHTML = "";

    for (const [key, value] of Object.entries(evalLaddersValues[type]).toSorted(
      (a, b) => b[1] - a[1],
    )) {
      const item = document.createElement("div");
      item.className = "input-group mb-3";
      item.innerHTML = `
                    <input type="text" class="form-control text-center px-0 w-25" id="${type}_key-${key}" value="${key}" placeholder="Mark name">
                    <input type="number" class="form-control text-center px-0" id="${type}_value-${key}" value="${value}" placeholder="Value">
                    <button class="btn btn-danger px-1" onclick="removeEvalLadder('${type}','${key}')">حذف</button>
                `;
      list.appendChild(item);
    }
  }
}

function updateEvalLadder() {
  const newLadders = {
    retard: {
      initialPresenceMark: document.getElementById("initialPresenceMark").value,
      retardPointsPerMinute: document.getElementById("retardPointsPerMinute")
        .value,
    },
    requirments: {
      requirReducePerRepit: document.getElementById("requirReducePerRepit")
        .value,
      requirReducePerAlert: document.getElementById("requirReducePerAlert")
        .value,
    },
  };
  for (const type of ["behavior", "clothing", "haircut"]) {
    const oldLadders = Object.keys(evaluationLaddersValues[type]);
    newLadders[type] = {};

    for (const oldKey of oldLadders) {
      const keyInput = document.getElementById(`${type}_key-${oldKey}`);
      const valueInput = document.getElementById(`${type}_value-${oldKey}`);

      if (keyInput && valueInput) {
        const newKey = keyInput.value.trim().toLowerCase();
        const newValue = parseFloat(valueInput.value);

        if (newKey && !isNaN(newValue)) {
          newLadders[type][newKey] = newValue;
        }
      }
    }
  }
  Object.keys(evaluationLaddersValues).forEach(
    (key) => delete evaluationLaddersValues[key],
  );
  Object.assign(evaluationLaddersValues, newLadders);

  project_db.run(
    `INSERT INTO evaluation_ladder (detail) VALUES ('${JSON.stringify(
      evaluationLaddersValues,
    )}');`,
  );
  saveToIndexedDB(project_db.export());
  displayEvalLadder();
  // hideMaximizeModalBtn();

  window.showToast("info", "تم تحديث سلم النقيط بنجاح!");
}

async function addEvalLadder(type) {
  const markName = await swal({
    text: "اسم الملاحظة:",
    content: "input",
    buttons: true,
  });

  if (markName && markName.trim()) {
    const trimmedName = markName.trim().toLowerCase();
    if (evaluationLaddersValues[type].hasOwnProperty(trimmedName)) {
      await swal({
        title: "خطأ",
        text: "هذه الملاحظة موجودة من قبل!",
        icon: "error",
      });
      return;
    }

    const markValue = await swal({
      text: "أدخل القيمة",
      content: {
        element: "input",
        attributes: {
          value: "0",
          type: "number",
          inputmode: "decimal",
        },
      },
      buttons: true,
    });

    if (markValue !== null && markValue !== "" && !isNaN(markValue)) {
      evaluationLaddersValues[type][trimmedName] = parseFloat(markValue);
      displayEvalLadder();
    } else if (markValue !== null) {
      await swal({
        title: "خطأ",
        text: "القيمة غير صالحة.",
        icon: "error",
      });
    }
  }
}

window.removeEvalLadder = function (type, key) {
  if (Object.keys(evaluationLaddersValues[type]).length > 2) {
    delete evaluationLaddersValues[type][key];
    displayEvalLadder();
  }
};

async function initBullentinConfigs() {
  const resumePagesCheckS = localStorage.getItem("bulletinResumPage");
  const signatureCheckS = localStorage.getItem("bulletinSignature");
  if (resumePagesCheckS)
    resumePagesCheck.checked = resumePagesCheckS === "true";
  if (signatureCheckS) signatureCheck.checked = signatureCheckS === "true";
}

async function showTab(tabId = null) {
  if (!tabId) tabId = currentTabId || "pills-home";
  currentTabId = tabId;
  document
    .querySelectorAll(".tab-pane:not(#statisticsTabContent .tab-pane)")
    .forEach((el) => el.classList.remove("show", "active"));
  document.getElementById(tabId).classList.add("show", "active");

  if (tabId === "pills-splash") {
    nav_bar.style.display = "none";
  } else if (tabId === "pills-home") {
    tabTitleLabel.innerText = "الرئيسية";
    await loadClassRoomsList();
  } else if (tabId === "pills-preferences") {
    tabTitleLabel.innerText = "التفضيلات";
    if (!document.getElementById("behavior-marksList").innerHTML) {
      displayEvalLadder(
        JSON.parse(
          project_db.exec(
            "SELECT detail FROM evaluation_ladder ORDER BY rowid DESC LIMIT 1;",
          )[0]?.values[0] || null,
        ),
      );
    }
    if (
      loginStatus.innerHTML.includes("progress-bar") ||
      loginStatus.innerText.includes("لايوجد اتصال بالانترنيت")
    ) {
      if (navigator.onLine) initAuth();
      else {
        window.addEventListener("online", async () => await initAuth(), {
          once: true,
        });
      }
    }
  } else if (workingClassroomId) {
    if (tabId === "pills-students") {
      tabTitleLabel.innerText = "الطلبة";
      await loadStudentsList();
      newStudentInfosForm.reset();
      studentIdInput.value = "";
    } else if (tabId === "pills-new_day") {
      tabTitleLabel.innerText = "التقييم";
      dayDateInput._flatpickr.setDate(workingDay, true);
      if (maximizeModalBtn.style.display === "none") studentDayModal.hide();
    } else if (tabId === "pills-statistics") {
      tabTitleLabel.innerText = "الإحصائيات";
      fillStatistiscStudentsList();
      if (devMode && 1 == 2)
        createAvanceChartBulletin(
          ["2026-06-09", "2026-06-10", "2026-06-11"],
          // "83,82,84",
          "43,44,45,46",
        );
    }
  } else {
    showTab("pills-home");
    window.showToast("warning", "الرجاء إختيار قسم.");
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function getDatesInRange(start_date = null, end_date = null) {
  const result = project_db.exec(
    `SELECT date FROM education_day WHERE class_room_id = ${workingClassroomId};`,
  );
  if (result.length && result[0].values.length) {
    const selectedDates = statisticsDateInput._flatpickr.selectedDates;
    if (selectedDates.length < 2) return [];
    const startDate = DateTime.fromJSDate(start_date || selectedDates[0])
      .startOf("day")
      .toJSDate();
    const endDate = DateTime.fromJSDate(end_date || selectedDates[1])
      .startOf("day")
      .toJSDate();

    return [
      result[0].values
        .map((row) => row[0])
        .filter((dateStr) => {
          const currentDate = new Date(dateStr);
          currentDate.setHours(0, 0, 0, 0);
          return currentDate >= startDate && currentDate <= endDate;
        }),
      startDate.getMonth() == endDate.getMonth() &&
        startDate.getFullYear() == endDate.getFullYear() &&
        startDate.getDate() == 1 &&
        endDate.getDate() ==
          new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate(),
    ];
  }
  return [[], null];
}

statisticType.onchange = async function () {
  document
    .querySelectorAll("#statisticsTabContent .tab-pane")
    .forEach((el) => el.classList.remove("show", "active"));
  // document.getElementById("verse-grid").innerHTML = "";
  switch (this.value) {
    case "attendance":
      if (!statisAllCheckbox) fillStatistiscStudentsList();
      await showLoadingModal("جاري تحميل الإحصائيات");
      document
        .getElementById("statisticsTable-tab-pane")
        .classList.add("show", "active");
      showAttendanceStatistics();
      hideLoadingModal();
      break;
    case "results":
      if (!statisAllCheckbox) fillStatistiscStudentsList();
      await showLoadingModal("جاري تحميل الإحصائيات");
      document
        .getElementById("statisticsTable-tab-pane")
        .classList.add("show", "active");
      showResultsStatistics();
      hideLoadingModal();
      break;
    default:
      if (!statisAllCheckbox) fillStatistiscStudentsList();
      document.getElementById("empty-tab-pane").classList.add("show", "active");
      if (DataTable.isDataTable("#statisticsTable")) {
        $("#statisticsTable").DataTable().destroy();
        $("#statisticsTable").empty();
      }
  }
};

async function reinitStatisticTable() {
  statisticType.value = "0";
  statisticType.dispatchEvent(new Event("change"));
}

// statistics students list
async function fillStatistiscStudentsList(uniqueStudent = false) {
  if (!project_db) {
    window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
    return;
  }
  try {
    const results = project_db.exec(
      "SELECT id,fname,lname FROM students WHERE class_room_id = ? AND COALESCE(is_paused, 0) = 0;",
      [workingClassroomId],
    );
    const data = [];
    if (results.length) {
      const result = results[0];
      const dropdown = document.querySelector(".statisticsStudentsMenu");
      dropdown.innerHTML =
        `<button id="fillStudentOkBtn" class="btn btn-sm btn-secondary mb-2 w-100">موافق</button>` +
        (!uniqueStudent
          ? `
        <div class="form-check">
            <input class="form-check-input" type="checkbox" id="statisAllCheckbox" onchange="statisStudentToggleAll()" checked>
            <label class="form-check-label">الجميع</label>
        </div>
        <hr class="my-0">`
          : "");
      document.getElementById("fillStudentOkBtn").onclick = () =>
        statisticType.dispatchEvent(new Event("change"));
      statisAllCheckbox = document.getElementById("statisAllCheckbox");
      result.values.forEach((row) => {
        const newItem = document.createElement("div");
        newItem.className = "form-check";
        newItem.innerHTML = `
                      <input class="form-check-input statisStudentItem" ${
                        !uniqueStudent
                          ? `type="checkbox"`
                          : `type="radio" name="radioDefault"`
                      } value="${row[0]}" checked>
                      <label class="form-check-label">${
                        row[result.columns.indexOf("fname")] +
                        " " +
                        row[result.columns.indexOf("lname")]
                      }</label>
                  `;
        dropdown.append(newItem);
      });
    }
  } catch (e) {
    window.showToast("warning", "Error: " + e.message);
  }
}

window.statisStudentToggleAll = function () {
  document.querySelectorAll(".statisStudentItem").forEach((item) => {
    item.checked = statisAllCheckbox.checked;
  });
  reinitStatisticTable();
};

function statisStudentUpdateAll() {
  const items = document.querySelectorAll(".statisStudentItem");
  const allChecked =
    items.length ===
    document.querySelectorAll(".statisStudentItem:checked").length;
  if (statisAllCheckbox) statisAllCheckbox.checked = allChecked;
  reinitStatisticTable();
}

function getStatisticsSelectedStudentsId() {
  const selected = Array.from(
    document.querySelectorAll(".statisStudentItem:checked"),
  ).map((item) => item.value);
  return selected.join(", ");
}

function formatEval(rating) {
  if (rating == 10) return "مــمــتــاز";
  if (rating >= 9) return "جــيــد جــدا";
  if (rating >= 7) return "جـــيـــد";
  if (rating >= 6) return "حـــســـن";
  if (rating >= 5) return "مـتــوســط";
  return "دون المتوسط";
}

// import html2canvas from "html2canvas";
// async function createAvanceChartBulletin(dates, studentsIDS = null) {
//   // await import("pdfmake-rtl/build/pdfmake.js");
//   // await import("pdfmake-rtl/build/vfs_fonts.js");
//   // await import("pdfmake-rtl/fonts/Cairo");

//   await buildAvanceChart(43);
//   const element = document.getElementById("verse-grid");
//   // element.style.display = "none";
//   element.style.width = "450px";
//   element.style.maxWidth = element.style.width;

//   const canvas = await html2canvas(element, {
//     onclone: (clonedDocument) => {
//       const e = clonedDocument.querySelector("#verse-grid");
//       e.style.paddingTop = "0px";
//       // e.style.removeProperty("display");
//       clonedDocument.querySelectorAll(".group-header").forEach((header) => {
//         header.style.paddingTop = "12px";
//       });
//     },
//     // scale: 1,
//   });

//   function splitCanvasVertically(sourceCanvas) {
//     const width = sourceCanvas.width;
//     const height = sourceCanvas.height;
//     const chunkHeight = height / 5;

//     // Create a temporary offscreen canvas for the chunk size
//     const offscreen = document.createElement("canvas");
//     offscreen.width = width;
//     offscreen.height = chunkHeight;
//     const ctx = offscreen.getContext("2d");

//     const images = [];

//     for (let i = 0; i < 5; i++) {
//       ctx.clearRect(0, 0, width, chunkHeight);

//       // Slice vertically by shifting the source Y position (i * chunkHeight)
//       ctx.drawImage(
//         sourceCanvas,
//         0,
//         i * chunkHeight,
//         width,
//         chunkHeight, // Source crop (Y changes)
//         0,
//         0,
//         width,
//         chunkHeight, // Destination position
//       );

//       images.push(offscreen.toDataURL("image/png"));
//     }

//     return images; // Returns [Top image, Middle image, Bottom image]
//   }

//   const extractedImages = splitCanvasVertically(canvas);

//   var dd = {
//     rtl: true,
//     pageOrientation: "landscape",
//     pageMargins: [50, 30, 30, 30],
//     content: [
//       // {
//       //   image: canvas.toDataURL("image/png"),
//       //   width: 250,
//       //   margin: [-20, -20, 0, 10],
//       // },
//       {
//         // Columns layout places elements side-by-side
//         columns: [
//           {
//             image: extractedImages[2],
//             // width: 100,
//             fit: [225, 900], // Constrains width to 1/3 of printable A4 area
//           },
//           {
//             image: extractedImages[1],
//             // width: 100,
//             fit: [225, 900], // Constrains width to 1/3 of printable A4 area
//           },

//           {
//             image: extractedImages[0],
//             // width: 100,
//             fit: [225, 900], // Constrains width to 1/3 of printable A4 area
//           },
//         ],
//         columnGap: 2, // Minimal spacing between the images
//       },
//       // ── RTL Paragraph (auto-detected) ──
//       {
//         text: "مرحباً بكم في مكتبة pdfmake-rtl",
//         fontSize: 20,
//         bold: true,
//         margin: [0, 0, 0, 10],
//       },
//       {
//         text: "هذه المكتبة تدعم اللغة العربية والفارسية والأردية تلقائياً بدون أي إعداد يدوي.",
//         margin: [0, 0, 0, 10],
//       },
//       // ── LTR Paragraph ──
//       {
//         text: "Welcome to pdfmake-rtl",
//         fontSize: 20,
//         bold: true,
//         margin: [0, 10, 0, 10],
//       },
//       {
//         text: "This library supports Arabic, Persian, and Urdu automatically. No manual RTL configuration needed!",
//         margin: [0, 0, 0, 15],
//       },
//       // ── Simple RTL Table (auto-detected) ──
//       {
//         text: "جدول بسيط — Simple Table",
//         fontSize: 16,
//         bold: true,
//         margin: [0, 10, 0, 8],
//       },
//       {
//         table: {
//           headerRows: 1,
//           widths: ["*", "*", "*"],
//           body: [
//             [
//               { text: "الراتب", bold: true },
//               { text: "القسم", bold: true },
//               { text: "الاسم", bold: true },
//             ],
//             ["5000", "تكنولوجيا", "أحمد محمد"],
//             ["6000", "تسويق", "فاطمة علي"],
//             ["4500", "مالية", "خالد حسن"],
//           ],
//         },
//       },
//       // ── Force RTL on table with table.rtl ──
//       {
//         text: "\nجدول مع rtl: true",
//         fontSize: 16,
//         bold: true,
//         margin: [0, 10, 0, 8],
//       },
//       {
//         table: {
//           rtl: true,
//           headerRows: 1,
//           widths: [60, "*", "*", 40],
//           body: [
//             [
//               { text: "Status", bold: true },
//               { text: "Department", bold: true },
//               { text: "Name", bold: true },
//               { text: "#", bold: true },
//             ],
//             ["Active", "Engineering", "Ali Hassan", "1"],
//             ["Active", "Marketing", "Sara Ahmed", "2"],
//             ["Leave", "Finance", "Omar Khalil", "3"],
//           ],
//         },
//       },

//       // ── Mixed Language Table ──
//       {
//         text: "\nجدول مختلط — Mixed Table",
//         fontSize: 16,
//         bold: true,
//         margin: [0, 10, 0, 8],
//       },
//       {
//         table: {
//           widths: ["*", "*"],
//           body: [
//             [
//               { text: "القيمة / Value", bold: true },
//               { text: "الحقل / Field", bold: true },
//             ],
//             ["أحمد (Ahmed)", "الاسم / Name"],
//             ["القاهرة / Cairo", "المدينة / City"],
//             ["ahmed@email.com", "البريد / Email"],
//           ],
//         },
//       },
//     ],
//     // defaultStyle: {
//     // 	font: 'Cairo' // Use Cairo as the default font for RTL support
//     // }
//   };

//   pdfMake.createPdf(dd).open();
// }

// async function createSummaryReport(dates, studentsIDS = null) {
//   const studentsList = studentsIDS || getStatisticsSelectedStudentsId();
//   if (!studentsList) {
//     window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
//     return;
//   }

//   const usedEvaluationLaddersValues = {};
//   const studentsAppends = localStorage.getItem("studentsAppends")
//     ? JSON.parse(localStorage.getItem("studentsAppends"))
//     : {};

//   const tableWithins = {
//     resumePagesChecked: resumePagesCheck.checked,
//     withinSignature: signatureCheck.checked,
//   };

//   try {
//     // Get all student IDs from the table
//     const dateCtes = dates
//       .map(
//         (date, index) =>
//           `day_id${index} AS ( SELECT id FROM education_day WHERE date = '${date}' )`,
//       )
//       .join(", \n");

//     // Generate sum expressions for المجموع
//     const sumExpressions = dates
//       .map(
//         (date, index) =>
//           `(SELECT COALESCE(SUM(de.moyenne), 0) FROM day_evaluations de
//           WHERE de.student_id = s.id AND de.day_id IN (SELECT id FROM day_id${index}))
//           +
//           COALESCE(
//               (SELECT SUM(COALESCE(json_extract(de.second_day, '$.moyenne'), 0))
//               FROM day_evaluations de WHERE de.student_id = s.id
//                 AND de.second_day IS NOT NULL
//                 AND de.day_id IN (SELECT id FROM day_id${index})),
//               0
//           )
//           +
//           (SELECT COALESCE(SUM(dr.moyenne), 0) FROM day_requirements dr
//           WHERE dr.student_id = s.id AND dr.day_id IN (SELECT id FROM day_id${index}))
//         `,
//       )
//       .join(" +\n        ");

//     const results = project_db.exec(`
//       WITH ${dateCtes}
//       ,jabsence_counts AS (
//               SELECT
//                 student_id,
//                 SUM(
//                   CASE WHEN attendance = 0 THEN 1 ELSE 0 END +
//                   CASE WHEN JSON_EXTRACT(second_day, '$.attendance') = 0 THEN 1 ELSE 0 END
//                 ) AS count
//               FROM day_evaluations
//               WHERE day_id IN (
//                 SELECT id
//                 FROM education_day
//                 WHERE class_room_id = ${workingClassroomId}
//                   AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
//               )
//               GROUP BY student_id
//             )
//         ,obligatory_days_total_count AS (
//               SELECT
//                 SUM(
//                   CASE WHEN isObligatory = 1 THEN 1 ELSE 0 END +
//                   CASE WHEN second_day IS NOT NULL AND JSON_EXTRACT(second_day, '$.isObligatory') = true THEN 1 ELSE 0 END
//                 ) AS total_count
//               FROM education_day
//               WHERE class_room_id = ${workingClassroomId}
//                 AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
//             )
//       SELECT
//       s.id, s.fname, s.lname,
//           -- المجموع (sum)
//           COALESCE(ROUND(${sumExpressions}, 2), 0)  as "المجموع",
//           COALESCE(ROUND(
//             (COALESCE((SELECT * FROM obligatory_days_total_count), 0) - COALESCE(jac.count, 0))
//         , 2), 0) as "الحضور"
//       FROM students s
//       LEFT JOIN day_evaluations de ON s.id = de.student_id
//       LEFT JOIN day_requirements dr ON dr.student_id = s.id
//       LEFT JOIN jabsence_counts jac ON s.id = jac.student_id
//       WHERE s.id in (${studentsList})
//       GROUP BY s.id, s.fname, s.lname
//       ORDER BY fname, lname;
//       `);

//     if (!results.length || !results[0].values.length) {
//       window.showToast("warning", "لا يوجد طلاب في هذا القسم.");
//       return;
//     }

//     let students = results[0].values.map((row) => {
//       const name = `${row[1]} ${row[2]}`;
//       const fullAddedPoints = studentsAppends[row[0]]?.points || 0;
//       const order = ((row[3] + fullAddedPoints) / row[4]).toFixed(2);
//       return {
//         id: row[0],
//         name: name,
//         order: order,
//       };
//     });

//     students = [...students]
//       .sort((a, b) => parseFloat(b.order) - parseFloat(a.order))
//       .reduce((acc, item, index, arr) => {
//         const rank =
//           index === 0 ||
//           parseFloat(item.order) !== parseFloat(arr[index - 1].order)
//             ? index + 1
//             : acc[acc.length - 1].order;
//         acc.push({ ...item, order: rank.toString() });
//         return acc;
//       }, []);

//     // Collect data for all students
//     const allStudentData = [];
//     for (const student of students) {
//       const studentData = await getStudentData(student.id, dates);
//       if (studentData.length > 0) {
//         allStudentData.push({
//           studentId: student.id,
//           studentName: student.name,
//           studentOrder: student.order,
//           data: studentData,
//           recordsCounts: new Set(
//             studentData.map((i) =>
//               new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
//                 year: "numeric",
//                 month: "long",
//               }).format(new Date(i.day)),
//             ),
//           ).size,
//         });
//       }
//     }

//     if (allStudentData.length === 0) {
//       window.showToast("warning", "لا توجد بيانات للطلاب في هذه الفترة.");
//       return;
//     }

//     project_db
//       .exec(
//         `
//       SELECT ed.date, el.detail FROM evaluation_ladder el
//       LEFT JOIN education_day ed ON el.id = ed.evaluation_ladder_id
//       WHERE class_room_id=${workingClassroomId} AND date in (${dates.map((date) => `'${date}'`).join(", ")}) ;
//       `,
//       )[0]
//       .values.forEach((row) => {
//         usedEvaluationLaddersValues[row[0]] = JSON.parse(row[1]);
//       });

//     // Create single PDF with all students
//     createMultiStudentPDF(allStudentData, dates);
//   } catch (error) {
//     console.error("Error generating PDF:", error);
//     window.showToast("warning", "حدث خطأ في إنشاء كشوف النقاط");
//   }

//   // Get data for a single student
//   async function getStudentData(studentId, dates) {
//     const dateList = dates.map((date) => `'${date}'`).join(", ");

//     const query = `
//         SELECT
//             ed.date as day,
//             ed.isObligatory as is_obligatory,
//             ed.second_day as secondDay,
//             s.fname || ' ' || s.lname as student_name,
//             dr.detail,
//             de.prayer,
//             de.haircut,
//             de.behavior,
//             de.clothing,
//             de.retard,
//             de.attendance,
//             de.added_points,
//             de.second_day as secondDayEval,
//             dr.moyenne as requirements_score,
//             de.moyenne as evaluation_score
//         FROM education_day ed
//         LEFT JOIN day_requirements dr ON ed.id = dr.day_id AND dr.student_id = ${studentId}
//         LEFT JOIN day_evaluations de ON ed.id = de.day_id AND de.student_id = ${studentId}
//         LEFT JOIN students s ON s.id = ${studentId}
//         WHERE ed.date IN (${dateList})
//         AND ed.class_room_id = ${workingClassroomId}
//         ORDER BY ed.date
//     `;

//     const results = project_db.exec(query);
//     if (!results.length) return [];

//     const result = results[0];
//     const columns = result.columns;
//     const values = result.values;

//     return values.map((row) => {
//       const obj = {};
//       columns.forEach((col, index) => {
//         obj[col] = row[index];
//       });
//       return obj;
//     });
//   }

//   // Create multi-student PDF with one student per page
//   async function createMultiStudentPDF(allStudentData, dates) {
//     const docDefinition = {
//       pageSize: "A4",
//       pageMargins: [20, 30, 20, 30],
//       pageOrientation: "portrait",
//       content: createStudentContent(allStudentData, dates),
//       styles: {
//         header: {
//           fontSize: 14,
//           bold: true,
//           // color: "#2c3e50",
//         },
//         subheader: {
//           fontSize: 10,
//           bold: true,
//           // color: "#34495e",
//           margin: [0, 2, 0, 2],
//         },
//         tableHeader: {
//           fontSize: 9,
//           bold: true,
//           // color: "#2c3e50",
//           fillColor: "#ecf0f1",
//         },
//         tableCell: {
//           fontSize: 8,
//           lineHeight: 1.1,
//         },
//         summary: {
//           fontSize: 10,
//           bold: true,
//           margin: [0, 8, 0, 4],
//           // color: "#2c3e50",
//         },
//       },
//       defaultStyle: {
//         alignment: "right",
//       },
//     };

//     await import("./pdfmake.js");
//     await import("./vfs_fonts.js");
//     pdfMake.createPdf(docDefinition).open();
//   }

//   // Create student pages by first collecting all data lengths and pairing students with <10 records

//   // Create student content (reusable for both single and stacked layouts)
//   function createStudentContent(allStudentData, dates, isStacked = true) {
//     const tableCellHeight = 10;
//     const tableBody = createTableBody(allStudentData, tableCellHeight / 3);

//     const content = [
//       // Student header
//       {
//         text: reverseArabicWords(`التقرير  العام لنتائج الطلاب`),
//         style: "header",
//         alignment: "center",
//         fontSize: 16,
//         absolutePosition: {
//           y: 15,
//         },
//       },
//       {
//         text: reverseArabicWords(
//           workingClassroomSelect.selectedOptions[0].text
//             .split("-")
//             .slice(0, 2)
//             .join(" - ") + "-",
//         ),
//         style: "subheader",
//         alignment: "right",
//         fontSize: isStacked ? 9 : 10,
//         absolutePosition: {
//           y: 35,
//         },
//       },
//       {
//         text: reverseArabicWords(
//           `الفترة: ${formatHijriDate(statisticsDateInput._flatpickr.selectedDates[0], true,true)} - ${formatHijriDate(statisticsDateInput._flatpickr.selectedDates[1], true,true)}`,
//         ),
//         style: "subheader",
//         alignment: "left",
//         fontSize: 9,
//         absolutePosition: {
//           y: 35,
//           x: 18,
//         },
//       },
//       // Table
//       {
//         table: {
//           heights: tableCellHeight,
//           widths: [50, 250, 100, 100, 20],
//           body: tableBody,
//         },
//         fontSize: 9,
//         absolutePosition: {
//           y: 70,
//           x: 25,
//         },
//         layout: {
//           paddingLeft: function (i, node) {
//             return 3;
//           },
//           paddingRight: function (i, node) {
//             return 3;
//           },
//           hLineWidth: function (i, node) {
//             return 0.5;
//           },
//           vLineWidth: function (i, node) {
//             return 0.5;
//           },
//           // hLineColor: function (i, node) {
//           //   return "#aaaaaa";
//           // },
//           // vLineColor: function (i, node) {
//           //   return "#aaaaaa";
//           // },
//           fillColor: function (rowIndex, node, columnIndex) {
//             return rowIndex === 0 ? "#f8f9fa" : null;
//           },
//         },
//         margin: [0, 0, 0, 8],
//       },
//     ];

//     return content;
//   }

//   // Create compact table body for stacked layout
//   function createTableBody(allStudentData, marginTop) {
//     // Arabic headers - two rows for date
//     const topHeaderRows = [
//       {
//         text: "الحصيلة  الإجمالية",
//         style: "tableHeader",
//         alignment: "center",
//         marginTop: marginTop,
//         marginBottom: -2,
//       },
//       {
//         text: "حصيلة  الموسم",
//         style: "tableHeader",
//         alignment: "center",
//         marginTop: marginTop,
//         marginBottom: -2,
//       },
//       {
//         text: "الحضور",
//         style: "tableHeader",
//         alignment: "center",
//         marginTop: marginTop,
//         marginBottom: -2,
//       },
//       {
//         text: "الاسم  و اللقب",
//         style: "tableHeader",
//         alignment: "center",
//         marginTop: marginTop,
//         marginBottom: -2,
//       },
//       {
//         text: "#",
//         style: "tableHeader",
//         alignment: "center",
//         marginTop: marginTop,
//         marginBottom: -2,
//       },
//     ];

//     // Create table body
//     const body = [];

//     allStudentData.forEach((studentReport) => {
//       const { recordsCounts, data, studentName, studentOrder, studentId } =
//         studentReport;

//       const totalDays = data
//         .map((i) => (!i.secondDay ? 1 : 2))
//         .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

//       const validDays = data.filter(
//         (dayRecord) => dayRecord.attendance !== null,
//       );

//       const presentDays =
//         validDays.filter((record) => record.attendance === 1).length +
//         validDays.filter(
//           (record) =>
//             JSON.parse(record.secondDayEval || "{}")?.attendance === 1,
//         ).length;

//       const jusPresentDays =
//         validDays.filter((record) => record.attendance === 0).length +
//         validDays.filter(
//           (record) =>
//             JSON.parse(record.secondDayEval || "{}")?.attendance === 0,
//         ).length;

//       const totalRetard = validDays.reduce(
//         (sum, record) => sum + (record.retard >= 0 ? record.retard : 0),
//         0,
//       );

//       const totalQuantityDetail = studentsAppends[studentId]?.note?.replace(/[()]/g, match => match === "(" ? ") " : "(")||"";
//       const totalSaveQuantity =totalQuantityDetail.split("#")[0] || (
//         validDays.reduce(
//           (sum, record) =>
//             sum +
//             (Array.isArray(JSON.parse(record.detail || "[]"))
//               ? JSON.parse(record.detail || "[]").reduce(
//                   (acc, val) =>
//                     acc +
//                     (val["النوع"] === "حفظ"
//                       ? parseFloat(val["المقدار"] || 0)
//                       : 0),
//                   0,
//                 )
//               : 0),
//           0,
//         ) / 15
//       ).toFixed(1)+" صفحة ";

//       const totalReviseQuantity = totalQuantityDetail.split("#")[1]?.replace(" ","  ")||"/";

//       const row = createEmptyArray(5);

//       row[4] = {
//         text: studentOrder,
//         style: "tableCell",
//         alignment: "center",
//         fontSize: 10,
//         margin: [-2, marginTop, -1, -3],
//       };

//       row[3] = {
//         text: studentName,
//         style: "tableCell",
//         alignment: "center",
//         fontSize: 10,
//         margin: [-2, marginTop, -1, -3],
//       };
//       row[2] = {
//         text: `${(presentDays+jusPresentDays)}/${totalDays}  بنسبة ${(((presentDays+jusPresentDays) / totalDays) * 100).toFixed(1)}% `,
//         style: "tableCell",
//         alignment: "center",
//         fontSize: 10,
//         margin: [-2, marginTop, -1, -3],
//       };
//       row[1] = {
//         text: "حفظ : " +totalSaveQuantity,
//         style: "tableCell",
//         alignment: "center",
//         fontSize: 10,
//         margin: [-2, marginTop, -1, -3],
//       };
//       row[0] = {
//         text: totalReviseQuantity ,
//         style: "tableCell",
//         alignment: "center",
//         fontSize: 10,
//         margin: [-2, marginTop, -1, -3],
//       };

//       body.push(row);
//     });

//     return [topHeaderRows, ...body];
//   }

//   // Helper function to create an empty array with specified length
//   function createEmptyArray(length) {
//     return new Array(length).fill({});
//   }

//   // Helper function to group records by month and year
//   function groupRecordsByMonthYear(studentData) {
//     const groups = {};

//     studentData.forEach((record) => {
//       const recordDate = new Date(record.day);
//       const monthYear = `${
//         new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
//           year: "numeric",
//         })
//           .format(recordDate)
//           .split(" ")[0]
//       } ${reverseArabicWords(
//         new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
//           month: "long",
//         }).format(recordDate),
//       )}`;

//       if (!groups[monthYear]) {
//         groups[monthYear] = [];
//       }
//       groups[monthYear].push(record);
//     });

//     // Convert to array and sort by date
//     return Object.keys(groups)
//       .map((monthYear) => ({
//         monthYear,
//         records: groups[monthYear].sort(
//           (a, b) => new Date(a.day) - new Date(b.day),
//         ),
//       }))
//       .sort((a, b) => new Date(a.records[0].day) - new Date(b.records[0].day));
//   }

//   // Create compact summary section
//   function createCompactSummarySection(
//     studentData,
//     studentId,
//     studentOrder,
//     isSecond,
//     isStacked = false,
//   ) {
//     const totalDays = studentData
//       .map((i) => (!i.secondDay ? 1 : 2))
//       .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

//     const validDays = studentData.filter(
//       (dayRecord) => dayRecord.attendance !== null,
//     );

//     if (totalDays === 0) return [];

//     const fullAddedPoints = studentsAppends[studentId]?.points || 0;

//     const presentDays =
//       validDays.filter((record) => record.attendance === 1).length +
//       validDays.filter(
//         (record) => JSON.parse(record.secondDayEval || "{}")?.attendance === 1,
//       ).length;

//     const totalSaveQuantity = (
//       validDays.reduce(
//         (sum, record) =>
//           sum +
//           (Array.isArray(JSON.parse(record.detail || "[]"))
//             ? JSON.parse(record.detail || "[]").reduce(
//                 (acc, val) =>
//                   acc +
//                   (val["النوع"] === "حفظ"
//                     ? parseFloat(val["المقدار"] || 0)
//                     : 0),
//                 0,
//               )
//             : 0),
//         0,
//       ) / 15
//     ).toFixed(1);
//     const totalReviseQuantity = (
//       validDays.reduce(
//         (sum, record) =>
//           sum +
//           (Array.isArray(JSON.parse(record.detail || "[]"))
//             ? JSON.parse(record.detail || "[]").reduce(
//                 (acc, val) =>
//                   acc +
//                   (val["النوع"] !== "حفظ"
//                     ? parseFloat(val["المقدار"] || 0)
//                     : 0),
//                 0,
//               )
//             : 0),
//         0,
//       ) / 15
//     ).toFixed(1);

//     const totalQuantity =
//       (totalSaveQuantity > 0 ? totalSaveQuantity + "  حفظ" : "") +
//       (totalReviseQuantity > 0
//         ? (totalSaveQuantity > 0 ? " و " : "") +
//           totalReviseQuantity +
//           "  مراجعة"
//         : "");

//     const total =
//       validDays.reduce(
//         (sum, record) =>
//           sum +
//           (Number(JSON.parse(record.secondDayEval || "{}")?.moyenne) || 0) +
//           (record.requirements_score || 0) +
//           (record.evaluation_score || 0),
//         0,
//       ) + (fullAddedPoints || 0);

//     const totalMoyenne =
//       total /
//       (totalDays -
//         studentData.filter(
//           (record) => record.attendance === 0 || record.is_obligatory === 0,
//         ).length -
//         studentData.filter(
//           (record) =>
//             Number(JSON.parse(record.secondDayEval || "{}")?.attendance) ===
//               0 ||
//             Number(JSON.parse(record.secondDay || "{}")?.isObligatory) === 0,
//         ).length);

//     const attendanceRate = ((presentDays / totalDays) * 100).toFixed(1);
//     const fullNote = studentsAppends[studentId]?.note || "";

//     // Full summary for single student view
//     return [
//       {
//         text: reverseArabicWords("الملخص"),
//         style: "summary",
//         margin: [0, 5, 0, 8],
//         alignment: "center",
//         absolutePosition: {
//           y:
//             841.89 / (isStacked && !isSecond ? 2 : 1) -
//             (tableWithins.withinSignature || fullNote ? 75 : 55),
//         },
//       },
//       {
//         table: {
//           widths: [
//             70,
//             95,
//             totalSaveQuantity > 0 && totalReviseQuantity > 0 ? 180 : 140,
//             90,
//             90,
//           ],
//           body: [
//             [
//               {
//                 text: `الترتيب: ${studentOrder}/${
//                   studentsList.split(",").length
//                 }`,
//                 style: "tableCell",
//                 bold: true,
//                 alignment: "center",
//                 border: [true, true, true, true],
//                 fontSize: 12,
//                 marginTop: 3,
//                 marginLeft: -3,
//                 marginRight: -3,
//               },
//               {
//                 text: `المعدل العام: ${totalMoyenne.toFixed(2)}`,
//                 style: "tableCell",
//                 alignment: "center",
//                 bold: true,
//                 border: [true, false, false, false],
//                 fontSize: 10,
//                 marginTop: 3,
//                 marginLeft: -3,
//                 marginRight: -3,
//               },
//               {
//                 text: `إجمالي الصفحات: ${totalQuantity || "0"}`,
//                 style: "tableCell",
//                 alignment: "center",
//                 border: [true, false, false, false],
//                 fontSize: 10,
//                 marginTop: 3,
//                 marginLeft: -3,
//                 marginRight: -3,
//               },
//               {
//                 text: `نسبة  الحضور: ${attendanceRate}%`,
//                 style: "tableCell",
//                 alignment: "center",
//                 border: [true, false, false, false],
//                 fontSize: 10,
//                 marginTop: 3,
//                 marginLeft: -3,
//                 marginRight: -3,
//               },
//               {
//                 text: `إجمالي  الحصص: ${totalDays}`,
//                 style: "tableCell",
//                 alignment: "left",
//                 border: [true, false, false, false],
//                 fontSize: 10,
//                 marginTop: 3,
//                 marginLeft: 0,
//               },
//             ],
//           ],
//         },
//         absolutePosition: {
//           y:
//             841.89 / (isStacked && !isSecond ? 2 : 1) -
//             (tableWithins.withinSignature || fullNote ? 60 : 40),
//           x: 18,
//         },
//         margin: [0, 0, 0, 5],
//       },
//       ...[
//         fullNote
//           ? {
//               text: reverseArabicWords(`الملاحظة:  ${fullNote}`),
//               margin: [0, 5, 0, 8],
//               alignment: "right",
//               bold: true,
//               absolutePosition: {
//                 y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
//               },
//             }
//           : {},
//       ],
//       ...[
//         tableWithins.withinSignature
//           ? {
//               text: reverseArabicWords("إمضاء الولي            ×"),
//               margin: [0, 5, 0, 8],
//               alignment: "left",
//               fontSize: 10,
//               absolutePosition: {
//                 y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
//                 x: 50,
//               },
//             }
//           : {},
//       ],
//     ];
//   }

//   // Function to reverse words in a string (for Arabic)
//   function reverseArabicWords(str) {
//     return str.split(" ").reverse().join(" ");
//   }
// }

async function createBulletins(dates, studentsIDS = null) {
  const studentsList = studentsIDS || getStatisticsSelectedStudentsId();
  if (!studentsList) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  const usedEvaluationLaddersValues = {};
  const studentsAppends = localStorage.getItem("studentsAppends")
    ? JSON.parse(localStorage.getItem("studentsAppends"))
    : {};

  const tableWithins = {
    resumePagesChecked: resumePagesCheck.checked,
    withinSignature: signatureCheck.checked,
  };

  try {
    // Get all student IDs from the table
    const dateCtes = dates
      .map(
        (date, index) =>
          `day_id${index} AS ( SELECT id FROM education_day WHERE date = '${date}' )`,
      )
      .join(", \n");

    // Generate sum expressions for المجموع
    const sumExpressions = dates
      .map(
        (date, index) =>
          `(SELECT COALESCE(SUM(de.moyenne), 0) FROM day_evaluations de 
          WHERE de.student_id = s.id AND de.day_id IN (SELECT id FROM day_id${index}))
          + 
          COALESCE(
              (SELECT SUM(COALESCE(json_extract(de.second_day, '$.moyenne'), 0)) 
              FROM day_evaluations de WHERE de.student_id = s.id 
                AND de.second_day IS NOT NULL
                AND de.day_id IN (SELECT id FROM day_id${index})), 
              0
          )
          + 
          (SELECT COALESCE(SUM(dr.moyenne), 0) FROM day_requirements dr 
          WHERE dr.student_id = s.id AND dr.day_id IN (SELECT id FROM day_id${index}))
        `,
      )
      .join(" +\n        ");

    const results = project_db.exec(`
      WITH ${dateCtes}
      ,jabsence_counts AS (
              SELECT 
                student_id,
                SUM(
                  CASE WHEN attendance = 0 THEN 1 ELSE 0 END +
                  CASE WHEN JSON_EXTRACT(second_day, '$.attendance') = 0 THEN 1 ELSE 0 END
                ) AS count
              FROM day_evaluations
              WHERE day_id IN (
                SELECT id 
                FROM education_day 
                WHERE class_room_id = ${workingClassroomId}
                  AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
              )
              GROUP BY student_id
            )
        ,obligatory_days_total_count AS (
              SELECT 
                SUM(
                  CASE WHEN isObligatory = 1 THEN 1 ELSE 0 END +
                  CASE WHEN second_day IS NOT NULL AND JSON_EXTRACT(second_day, '$.isObligatory') = true THEN 1 ELSE 0 END
                ) AS total_count
              FROM education_day
              WHERE class_room_id = ${workingClassroomId}
                AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
            )
      SELECT 
      s.id, s.fname, s.lname,
          -- المجموع (sum)
          COALESCE(ROUND(${sumExpressions}, 2), 0)  as "المجموع",
          COALESCE(ROUND(
            (COALESCE((SELECT * FROM obligatory_days_total_count), 0) - COALESCE(jac.count, 0))
        , 2), 0) as "الحضور"
      FROM students s 
      LEFT JOIN day_evaluations de ON s.id = de.student_id 
      LEFT JOIN day_requirements dr ON dr.student_id = s.id 
      LEFT JOIN jabsence_counts jac ON s.id = jac.student_id
      WHERE s.id in (${studentsList})
      GROUP BY s.id, s.fname, s.lname
      ORDER BY fname, lname;
      `);

    if (!results.length || !results[0].values.length) {
      window.showToast("warning", "لا يوجد طلاب في هذا القسم.");
      return;
    }

    let students = results[0].values.map((row) => {
      const name = `${row[1]} ${row[2]}`;
      const fullAddedPoints = studentsAppends[row[0]]?.points || 0;
      const order = ((row[3] + fullAddedPoints) / row[4]).toFixed(2);
      return {
        id: row[0],
        name: name,
        order: order,
      };
    });

    students = [...students]
      .sort((a, b) => parseFloat(b.order) - parseFloat(a.order))
      .reduce((acc, item, index, arr) => {
        const rank =
          index === 0 ||
          parseFloat(item.order) !== parseFloat(arr[index - 1].order)
            ? index + 1
            : acc[acc.length - 1].order;
        acc.push({ ...item, order: rank.toString() });
        return acc;
      }, []);

    // Collect data for all students
    const allStudentData = [];
    for (const student of students) {
      const studentData = await getStudentData(student.id, dates);
      if (studentData.length > 0) {
        allStudentData.push({
          studentId: student.id,
          studentName: student.name,
          studentOrder: student.order,
          data: studentData,
          recordsCounts: studentData
            .map((i) => {
              let detailArray = i.detail;
              if (typeof detailArray === "string") {
                try {
                  detailArray = JSON.parse(detailArray);
                } catch (e) {
                  detailArray = [detailArray];
                }
              }
              const detailArrayLength =
                detailArray && Array.isArray(detailArray)
                  ? detailArray.length
                  : 1;
              if (
                !i.secondDay ||
                ((detailArray || []).some(
                  (detail) => JSON.parse(detail["الحصة المسائية"]) == true,
                ) &&
                  (detailArray || []).some(
                    (detail) => JSON.parse(detail["الحصة المسائية"]) == false,
                  ))
              ) {
                return detailArrayLength;
              } else {
                return 1 + detailArrayLength;
              }
            })
            .reduce(
              (accumulator, currentValue) => accumulator + currentValue,
              0,
            ),
        });
      }
    }

    if (allStudentData.length === 0) {
      window.showToast("warning", "لا توجد بيانات للطلاب في هذه الفترة.");
      return;
    }

    project_db
      .exec(
        `
      SELECT ed.date, el.detail FROM evaluation_ladder el
      LEFT JOIN education_day ed ON el.id = ed.evaluation_ladder_id
      WHERE class_room_id=${workingClassroomId} AND date in (${dates.map((date) => `'${date}'`).join(", ")}) ;
      `,
      )[0]
      .values.forEach((row) => {
        usedEvaluationLaddersValues[row[0]] = JSON.parse(row[1]);
      });

    // Create single PDF with all students
    createMultiStudentPDF(allStudentData, dates);
  } catch (error) {
    console.error("Error generating PDF:", error);
    window.showToast("warning", "حدث خطأ في إنشاء كشوف النقاط");
  }

  // Get data for a single student
  async function getStudentData(studentId, dates) {
    const dateList = dates.map((date) => `'${date}'`).join(", ");

    const query = `
        SELECT 
            ed.date as day,
            ed.isObligatory as is_obligatory,
            ed.second_day as secondDay,
            s.fname || ' ' || s.lname as student_name,
            dr.detail,
            de.prayer,
            de.haircut,
            de.behavior,
            de.clothing,
            de.retard,
            de.attendance,
            de.added_points,
            de.second_day as secondDayEval,
            dr.moyenne as requirements_score,
            de.moyenne as evaluation_score
        FROM education_day ed
        LEFT JOIN day_requirements dr ON ed.id = dr.day_id AND dr.student_id = ${studentId}
        LEFT JOIN day_evaluations de ON ed.id = de.day_id AND de.student_id = ${studentId}
        LEFT JOIN students s ON s.id = ${studentId}
        WHERE ed.date IN (${dateList})
        AND ed.class_room_id = ${workingClassroomId}
        ORDER BY ed.date
    `;

    const results = project_db.exec(query);
    if (!results.length) return [];

    const result = results[0];
    const columns = result.columns;
    const values = result.values;

    return values.map((row) => {
      const obj = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });
  }

  // Create multi-student PDF with one student per page
  async function createMultiStudentPDF(allStudentData, dates) {
    const A4_WIDTH = 595.28;
    const A4_HEIGHT = 841.89;

    const content = [];

    // First, collect all student data lengths and create pairs
    const studentPages = createStudentPagesWithPairs(allStudentData);

    // Create content for each page
    studentPages.forEach((pageStudents, pageIndex) => {
      if (pageIndex > 0) {
        content.push({ text: "", pageBreak: "before" });
      }

      // Create stacked students (one under another)
      const pageContent = [];
      pageStudents.forEach((studentReport, studentIndex) => {
        if (studentIndex > 0) {
          // Add separator between students (except for the first one)
          content.push({
            text: "ــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــ",
            bold: true,
            absolutePosition: {
              y: 841.89 / 2 - 7,
              x: 20,
            },
          });
        }

        // Add student content
        if (studentReport) {
          pageContent.push(
            ...createStudentContent(
              studentReport,
              studentIndex > 0,
              pageStudents.length > 1,
            ),
          );
        }
      });

      content.push(...pageContent);
    });

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [20, 0, 20, 0],
      pageOrientation: "portrait",
      content: content,
      styles: {
        header: {
          fontSize: 14,
          bold: true,
          // color: "#2c3e50",
        },
        subheader: {
          fontSize: 10,
          bold: true,
          // color: "#34495e",
          margin: [0, 2, 0, 2],
        },
        tableHeader: {
          fontSize: 8,
          bold: true,
          // color: "#2c3e50",
          fillColor: "#ecf0f1",
        },
        tableCell: {
          fontSize: 8,
          lineHeight: 1.1,
        },
        summary: {
          fontSize: 10,
          bold: true,
          margin: [0, 8, 0, 4],
          // color: "#2c3e50",
        },
      },
      defaultStyle: {
        alignment: "right",
      },
    };

    await initializePdfMake();
    pdfMake.createPdf(docDefinition).open();
  }

  // Create student pages by first collecting all data lengths and pairing students with <10 records
  function createStudentPagesWithPairs(allStudentData) {
    // Create arrays for students with less than 10 records and those with 10 or more
    const studentsWithFewRecords = [];
    const studentsWithManyRecords = [];

    // First pass: categorize all students by their data length
    allStudentData.forEach((studentReport) => {
      if (
        tableWithins.resumePagesChecked &&
        studentReport.recordsCounts <= 20
      ) {
        studentsWithFewRecords.push(studentReport);
      } else if (studentReport.recordsCounts < 52) {
        studentsWithManyRecords.push(studentReport);
      } else {
        window.showToast(
          "warning",
          `عدد الصفوف لـ${studentReport.studentName} تجاوز الحد بـ${studentReport.recordsCounts - 52} صف`,
        );
        throw new Error("عدد الصفوف تجاوز الحد الأقصى");
      }
    });

    const pages = [];

    // Pair students with few records (2 per page)
    for (let i = 0; i < studentsWithFewRecords.length; i += 2) {
      if (i + 1 < studentsWithFewRecords.length) {
        // Pair two students on one page
        pages.push([studentsWithFewRecords[i], studentsWithFewRecords[i + 1]]);
      } else {
        // Last student with few records (odd number)
        pages.push([studentsWithFewRecords[i], null]);
      }
    }

    // Add students with many records (1 per page)
    studentsWithManyRecords.forEach((studentReport) => {
      pages.push([studentReport]);
    });

    return pages;
  }

  // Create student content (reusable for both single and stacked layouts)
  function createStudentContent(studentReport, isSecond, isStacked = false) {
    const { recordsCounts, data, studentName, studentOrder, studentId } =
      studentReport;
    const totalRecordCounts = recordsCounts + 3;
    const tableCellHeight = isStacked ? 5 : 33 - totalRecordCounts / 2;
    const tableBody = createTableBody(
      data,
      studentId,
      tableCellHeight / 3,
      isStacked,
    );

    const content = [
      // Student header
      {
        text: reverseArabicWords(
          `تقرير  متابعة الطالب${isGirls ? "ة" : ""} في حفظ القرآن الكريم`,
        ),
        style: "header",
        alignment: "center",
        fontSize: isStacked ? 14 : 14,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 15,
        },
      },
      {
        text: reverseArabicWords(`الطالب${isGirls ? "ة" : ""}: ${studentName}`),
        style: "subheader",
        alignment: "right",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(
          workingClassroomSelect.selectedOptions[0].text
            .split("-")
            .slice(0, 2)
            .join(" - ") + "-",
        ),
        style: "subheader",
        alignment: "center",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(
          `حرر  يوم: ${new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long",
          }).format()}`,
        ),
        style: "subheader",
        alignment: "left",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
          x: 18,
        },
      },
      // Table
      {
        table: {
          // headerRows: 2,
          heights: tableCellHeight,
          widths: [32, 30, 30, 30, 20, 50, 35, 214, 35, 20],
          body: tableBody,
        },
        absolutePosition: {
          y:
            (isStacked
              ? 841.89 / 4 + (isSecond ? 841.89 / 2 : 0) - 10
              : 841.89 / 2 -
                (totalRecordCounts <= 25
                  ? -1.5 * totalRecordCounts
                  : totalRecordCounts / 2)) -
            (totalRecordCounts / (isStacked ? 2 : totalRecordCounts)) *
              (isStacked ? 13 : 345),
          x: 18,
        },
        layout: {
          paddingLeft: function (i, node) {
            return 3;
          },
          paddingRight: function (i, node) {
            return 3;
          },
          hLineWidth: function (i, node) {
            return 0.3;
          },
          vLineWidth: function (i, node) {
            return 0.3;
          },
          hLineColor: function (i, node) {
            return "#515151";
          },
          vLineColor: function (i, node) {
            return "#515151";
          },
          fillColor: function (rowIndex, node, columnIndex) {
            return rowIndex === 0 ? "#f8f9fa" : null;
          },
        },
        margin: [0, 0, 0, 8],
      },

      // Summary section
      ...createCompactSummarySection(
        data,
        studentId,
        studentOrder,
        isSecond,
        isStacked,
      ),
    ];

    return content;
  }

  // Create compact table body for stacked layout
  function createTableBody(
    studentData,
    studentId,
    marginTop,
    isStacked = false,
  ) {
    // Arabic headers - two rows for date
    const topHeaderRows = [
      {
        text: "المجموع",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop * 4,
        marginBottom: -2,
        rowSpan: 2,
      },
      {
        text: "التقييم",
        style: "tableHeader",
        alignment: "center",
        colSpan: 4,
        marginTop: marginTop,
        marginBottom: -2,
      },
      {},
      {},
      {},
      {
        text: "المطلوب",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
        colSpan: 3,
      },
      {},
      {},
      {
        text: "اليوم",
        style: "tableHeader",
        alignment: "center",
        colSpan: 2,
        rowSpan: 2,
        marginTop: marginTop * 4,
        marginBottom: -2,
      },
      {}, // empty for the second part of date
    ];
    const headerRows = [
      {},
      {
        text: isGirls ? "إضافية" : "الحلاقة",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "الهندام",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "السلوك",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "التأخر",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "التقدير",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "المقدار",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "التفصيل",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "اليوم",
        style: "tableHeader",
        alignment: "center",
        colSpan: 2,
        marginTop: marginTop,
        marginBottom: -2,
      },
      {}, // empty for the second part of date
    ];

    // Group records by month and year
    const groupedRecords = groupRecordsByMonthYear(studentData);

    // Create table body
    const body = [];

    groupedRecords.forEach((monthGroup) => {
      const { monthYear, records } = monthGroup;
      const monthRowSpan = calculateMonthRowSpan(records);
      const monthMarginTop =
        marginTop + (isStacked ? 10 : marginTop * 3) * (monthRowSpan / 2);

      records.forEach((dayRecord, recordIndex) => {
        const hasSecondDay = !dayRecord.secondDay ? false : true;
        const day = new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          day: "numeric",
          weekday: "short",
        })
          .format(new Date(dayRecord.day))
          .replace("،", "");

        // Handle absence
        if (!hasSecondDay) {
          if (dayRecord.attendance !== 1) {
            const row = createEmptyArray(10); // Create array with correct number of columns

            // Set values for the row (RTL order - from right to left)
            const baseIndex = 9;

            row[baseIndex] =
              recordIndex === 0
                ? {
                    text: monthYear,
                    style: "tableCell",
                    alignment: "center",
                    rowSpan: monthRowSpan,
                    margin: [-2, monthMarginTop, -1, -3],
                  }
                : {};

            row[baseIndex - 1] = {
              text: day,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            row[0] = {
              text:
                "غــــــــــــــــــــــــــــــــــــائــــــــــــــــــب" +
                (isGirls ? "ــــــة" : "") +
                (dayRecord.is_obligatory === 0 ? "   )حصة غير إلزامية(" : ""),
              style: "tableCell",
              alignment: "center",
              bold: true,
              colSpan: 8,
              margin: [0, marginTop, 0, -2],
            };

            body.push(row);
            return;
          }

          dayRecord.detail = JSON.parse(dayRecord.detail || "[]");
          const recordDetailLength = dayRecord.detail.length;
          const clothingValue =
            Object.keys(
              usedEvaluationLaddersValues[dayRecord.day].clothing,
            ).find(
              (k) =>
                usedEvaluationLaddersValues[dayRecord.day].clothing[k] ===
                dayRecord.clothing,
            ) || "-";

          const behaviorValue =
            Object.keys(
              usedEvaluationLaddersValues[dayRecord.day].behavior,
            ).find(
              (k) =>
                usedEvaluationLaddersValues[dayRecord.day].behavior[k] ===
                dayRecord.behavior,
            ) || "-";

          const retardOption =
            parseInt(dayRecord.retard) > 0
              ? `${parseInt(dayRecord.retard)}  د`
              : "بلا  تأخر";

          const haircutValue =
            Object.keys(
              usedEvaluationLaddersValues[dayRecord.day].haircut,
            ).find(
              (k) =>
                usedEvaluationLaddersValues[dayRecord.day].haircut[k] ===
                dayRecord.haircut,
            ) || "-";

          if (recordDetailLength < 2) {
            const row = createEmptyArray(10);
            const baseIndex = 9;

            // Month (only for first record in month group)
            row[baseIndex] =
              recordIndex === 0
                ? {
                    text: monthYear,
                    style: "tableCell",
                    alignment: "center",
                    rowSpan: monthRowSpan,
                    margin: [-2, monthMarginTop, -1, -3],
                  }
                : {};

            // Day
            row[baseIndex - 1] = {
              text: day,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // Details
            row[baseIndex - 2] = {
              text: formatDetail(dayRecord.detail[0]),
              style: "tableCell",
              alignment: "right",
              margin: [0, marginTop, 0, -2],
            };
            row[baseIndex - 3] = {
              text: recordDetailLength
                ? formatQuantity(dayRecord.detail[0])
                : "-",
              style: "tableCell",
              alignment: "center",
              margin: [-3, marginTop, -3, -2],
            };
            row[baseIndex - 4] = {
              text: recordDetailLength
                ? formatEval(dayRecord.detail[0]["التقدير"])
                : "-",
              style: "tableCell",
              bold: true,
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // retard
            row[baseIndex - 5] = {
              text: retardOption,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // Behavior
            const behaviorIndex = baseIndex - 6;
            row[behaviorIndex] = {
              text: behaviorValue,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // Clothing
            const clothingIndex = baseIndex - 7;
            row[clothingIndex] = {
              text: clothingValue,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // Additional points
            const pointsIndex = baseIndex - 8;
            row[pointsIndex] = {
              text: isGirls
                ? dayRecord.added_points
                  ? dayRecord.added_points
                  : "-"
                : haircutValue,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            // day moyenne points
            row[baseIndex - 9] = {
              text: (
                (dayRecord.requirements_score || 0) +
                (dayRecord.evaluation_score || 0)
              ).toFixed(2),
              bold: true,
              style: "tableCell",
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };

            body.push(row);
          } else {
            const marginTopMulti =
              marginTop +
              (isStacked ? 7 : marginTop * 3) *
                (recordDetailLength / (isStacked ? 1.5 : 2.5));
            // For multiple details, create multiple rows
            dayRecord.detail.forEach((detail, detailIndex) => {
              const row = createEmptyArray(10);
              const baseIndex = 9;

              // Month (only for first record and first detail in month group)
              row[baseIndex] =
                recordIndex === 0 && detailIndex === 0
                  ? {
                      text: monthYear,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: monthRowSpan,
                      margin: [-2, monthMarginTop, -1, -3],
                    }
                  : {};

              // Day (only for first detail in the record)
              row[baseIndex - 1] =
                detailIndex === 0
                  ? {
                      text: day,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              // Detail
              row[baseIndex - 2] = {
                text: formatDetail(detail),
                style: "tableCell",
                alignment: "right",
                margin: [0, marginTop, 0, -2],
              };
              row[baseIndex - 3] = {
                text: formatQuantity(detail),
                style: "tableCell",
                alignment: "center",
                margin: [-3, marginTop, -3, -2],
              };
              row[baseIndex - 4] = {
                text: formatEval(detail["التقدير"]) || "-",
                style: "tableCell",
                bold: true,
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // retard
              row[baseIndex - 5] =
                detailIndex === 0
                  ? {
                      text: retardOption,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              // Behavior (only for first detail)
              const behaviorIndex = baseIndex - 6;
              row[behaviorIndex] =
                detailIndex === 0
                  ? {
                      text: behaviorValue,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              // Clothing (only for first detail)
              const clothingIndex = baseIndex - 7;
              row[clothingIndex] =
                detailIndex === 0
                  ? {
                      text: clothingValue,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              // Additional points (only for first detail)
              const pointsIndex = baseIndex - 8;
              row[pointsIndex] =
                detailIndex === 0
                  ? {
                      text: isGirls
                        ? dayRecord.added_points
                          ? dayRecord.added_points
                          : "-"
                        : haircutValue,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              // day moyenne  (only for first detail)
              const moyenneIndex = baseIndex - 9;
              row[moyenneIndex] =
                detailIndex === 0
                  ? {
                      text: (
                        (dayRecord.requirements_score || 0) +
                        (dayRecord.evaluation_score || 0)
                      ).toFixed(2),
                      bold: true,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: recordDetailLength,
                      margin: [-2, marginTopMulti, -2, -2],
                    }
                  : {};

              body.push(row);
            });
          }
        } else if (!dayRecord.attendance) {
          const firstRow = createEmptyArray(10); // Create array with correct number of columns

          // Set values for the row (RTL order - from right to left)
          const baseIndex = 9;

          firstRow[baseIndex] = {
            text: monthYear,
            style: "tableCell",
            alignment: "center",
            rowSpan: monthRowSpan,
            margin: [-2, monthMarginTop, -1, -3],
          };

          firstRow[baseIndex - 1] = {
            text: day,
            style: "tableCell",
            alignment: "center",
            rowSpan: 2,
            margin: [
              -2,
              (marginTop * 2 + 5) * (2 / (isStacked ? 1.5 : 2.5)),
              -2,
              -2,
            ],
          };

          firstRow[0] = {
            text:
              "غـــــــــــــائـــــــب" +
              (isGirls ? "ــــــة" : "") +
              "  صــبــاحـــــا" +
              (dayRecord.is_obligatory === 0 ? "   )حصة غير إلزامية(" : ""),
            style: "tableCell",
            alignment: "center",
            bold: true,
            colSpan: 8,
            margin: [0, marginTop, 0, -2],
          };

          body.push(firstRow);

          const secondRow = createEmptyArray(10); // Create array with correct number of columns

          secondRow[0] = {
            text:
              "غـــــــــــــائـــــــب" +
              (isGirls ? "ــــــة" : "") +
              "  مـــسـاءً" +
              (dayRecord.is_obligatory === 0 ? "   )حصة غير إلزامية(" : ""),
            style: "tableCell",
            alignment: "center",
            bold: true,
            colSpan: 8,
            margin: [0, marginTop, 0, -2],
          };

          body.push(secondRow);

          return;
        } else {
          dayRecord.detail = JSON.parse(dayRecord.detail || "[]");

          const firstDayDetailsValue = dayRecord.detail.filter(
            (detail) => JSON.parse(detail["الحصة المسائية"]) == false,
          );
          const secondDayDetailsValue = dayRecord.detail.filter(
            (detail) => JSON.parse(detail["الحصة المسائية"]) == true,
          );
          const firstDayDetailLength = firstDayDetailsValue.length;
          const secondDayDetailLength = secondDayDetailsValue.length;
          const secondDayEvaluation = JSON.parse(
            dayRecord.secondDayEval || "{}",
          );
          // ################################################
          const dayMarginTop =
            (marginTop * 2 + 5) *
            (((firstDayDetailLength || 1) + (secondDayDetailLength || 1)) /
              (isStacked ? 1.5 : 2.5));
          if (dayRecord.attendance !== 1) {
            const firstRow = createEmptyArray(10); // Create array with correct number of columns

            // Set values for the row (RTL order - from right to left)
            const baseIndex = 9;

            firstRow[baseIndex] = {
              text: monthYear,
              style: "tableCell",
              alignment: "center",
              rowSpan: monthRowSpan,
              margin: [-2, monthMarginTop, -1, -3],
            };

            firstRow[baseIndex - 1] = {
              text: day,
              style: "tableCell",
              alignment: "center",
              rowSpan: 1 + (secondDayDetailLength || 1),
              margin: [-2, dayMarginTop, -2, -2],
            };

            firstRow[0] = {
              text:
                "غـــــــــــــائـــــــب" +
                (isGirls ? "ــــــة" : "") +
                "  صــبــاحـــــا" +
                (dayRecord.is_obligatory === 0 ? "   )حصة غير إلزامية(" : ""),
              style: "tableCell",
              alignment: "center",
              bold: true,
              colSpan: 8,
              margin: [0, marginTop, 0, -2],
            };

            body.push(firstRow);
          } else {
            const firstDayClothingValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].clothing,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].clothing[k] ===
                  dayRecord.clothing,
              ) || "-";

            const firstDayBehaviorValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].behavior,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].behavior[k] ===
                  dayRecord.behavior,
              ) || "-";

            const firstDayRetardOption =
              parseInt(dayRecord.retard) > 0
                ? `${parseInt(dayRecord.retard)}  د`
                : "بلا  تأخر";

            const firstDayhaircutValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].haircut,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].haircut[k] ===
                  dayRecord.haircut,
              ) || "-";

            const firstDayAddedPointsValue = dayRecord.added_points
              ? dayRecord.added_points
              : "-";
            const firstDayMoyenneValue = (
              (Number(secondDayEvaluation?.moyenne) || 0) +
              (dayRecord.requirements_score || 0) +
              (dayRecord.evaluation_score || 0)
            ).toFixed(2);

            if (firstDayDetailLength < 2) {
              const row = createEmptyArray(10);
              const baseIndex = 9;

              // Month (only for first record in month group)
              row[baseIndex] =
                recordIndex === 0
                  ? {
                      text: monthYear,
                      style: "tableCell",
                      alignment: "center",
                      rowSpan: monthRowSpan,
                      margin: [-2, monthMarginTop, -1, -3],
                    }
                  : {};

              // Day
              row[baseIndex - 1] = {
                text: day,
                style: "tableCell",
                alignment: "center",
                rowSpan: 1 + (secondDayDetailLength || 1),
                margin: [-2, dayMarginTop, -2, -2],
              };

              // Details
              row[baseIndex - 2] = {
                text: formatDetail(firstDayDetailsValue[0]),
                style: "tableCell",
                alignment: "right",
                margin: [0, marginTop, 0, -2],
              };
              row[baseIndex - 3] = {
                text: firstDayDetailLength
                  ? formatQuantity(firstDayDetailsValue[0])
                  : "-",
                style: "tableCell",
                alignment: "center",
                margin: [-3, marginTop, -3, -2],
              };
              row[baseIndex - 4] = {
                text: firstDayDetailLength
                  ? formatEval(firstDayDetailsValue[0]["التقدير"])
                  : "-",
                style: "tableCell",
                bold: true,
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // retard
              row[baseIndex - 5] = {
                text: firstDayRetardOption,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Behavior
              const behaviorIndex = baseIndex - 6;
              row[behaviorIndex] = {
                text: firstDayBehaviorValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Clothing
              const clothingIndex = baseIndex - 7;
              row[clothingIndex] = {
                text: firstDayClothingValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Additional points
              const pointsIndex = baseIndex - 8;
              row[pointsIndex] = {
                text: isGirls ? firstDayAddedPointsValue : firstDayhaircutValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // day moyenne points
              row[baseIndex - 9] = {
                text: firstDayMoyenneValue,
                bold: true,
                style: "tableCell",
                alignment: "center",
                rowSpan:
                  1 +
                  (!dayRecord.secondDayEval ? 0 : secondDayDetailLength || 1),
                margin: [
                  -2,
                  !dayRecord.secondDayEval ? marginTop : dayMarginTop,
                  -2,
                  -2,
                ],
              };

              body.push(row);
            } else {
              const marginTopMulti =
                marginTop +
                (isStacked ? 7 : marginTop * 3) *
                  (firstDayDetailLength / (isStacked ? 1.5 : 2.5));

              const dayMarginTop =
                marginTopMulti +
                (marginTop * 2 + 5) *
                  (secondDayDetailLength / (isStacked ? 1.5 : 2.5));

              // For multiple details, create multiple rows
              firstDayDetailsValue.forEach((detail, detailIndex) => {
                const row = createEmptyArray(10);
                const baseIndex = 9;

                // Month (only for first record and first detail in month group)
                row[baseIndex] =
                  recordIndex === 0 && detailIndex === 0
                    ? {
                        text: monthYear,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: monthRowSpan,
                        margin: [-2, monthMarginTop, -1, -3],
                      }
                    : {};

                // Day (only for first detail in the record)
                row[baseIndex - 1] =
                  detailIndex === 0
                    ? {
                        text: day,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan:
                          firstDayDetailLength + (secondDayDetailLength || 1),
                        margin: [-2, dayMarginTop, -2, -2],
                      }
                    : {};

                // Detail
                row[baseIndex - 2] = {
                  text: formatDetail(detail),
                  style: "tableCell",
                  alignment: "right",
                  margin: [0, marginTop, 0, -2],
                };
                row[baseIndex - 3] = {
                  text: formatQuantity(detail),
                  style: "tableCell",
                  alignment: "center",
                  margin: [-3, marginTop, -3, -2],
                };
                row[baseIndex - 4] = {
                  text: formatEval(detail["التقدير"]) || "-",
                  style: "tableCell",
                  bold: true,
                  alignment: "center",
                  margin: [-2, marginTop, -2, -2],
                };

                // retard
                row[baseIndex - 5] =
                  detailIndex === 0
                    ? {
                        text: firstDayRetardOption,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: firstDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Behavior (only for first detail)
                const behaviorIndex = baseIndex - 6;
                row[behaviorIndex] =
                  detailIndex === 0
                    ? {
                        text: firstDayBehaviorValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: firstDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Clothing (only for first detail)
                const clothingIndex = baseIndex - 7;
                row[clothingIndex] =
                  detailIndex === 0
                    ? {
                        text: firstDayClothingValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: firstDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Additional points (only for first detail)
                const pointsIndex = baseIndex - 8;
                row[pointsIndex] =
                  detailIndex === 0
                    ? {
                        text: isGirls
                          ? firstDayAddedPointsValue
                          : firstDayhaircutValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: firstDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // day moyenne  (only for first detail)
                const moyenneIndex = baseIndex - 9;
                row[moyenneIndex] =
                  detailIndex === 0
                    ? {
                        text: firstDayMoyenneValue,
                        bold: true,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan:
                          firstDayDetailLength +
                          (!dayRecord.secondDayEval
                            ? 0
                            : secondDayDetailLength || 1),
                        margin: [
                          -2,
                          !dayRecord.secondDayEval
                            ? marginTopMulti
                            : dayMarginTop,
                          -2,
                          -2,
                        ],
                      }
                    : {};

                body.push(row);
              });
            }
          }
          // ####################################################""

          if (!dayRecord.secondDayEval) {
            const firstRow = createEmptyArray(10); // Create array with correct number of columns

            const baseIndex = 9;

            firstRow[baseIndex] = {
              text: monthYear,
              style: "tableCell",
              alignment: "center",
              rowSpan: monthRowSpan,
              margin: [-2, monthMarginTop, -1, -3],
            };

            firstRow[baseIndex - 1] = {
              text: day,
              style: "tableCell",
              alignment: "center",
              rowSpan: 2,
              margin: [
                -2,
                (marginTop * 2 + 5) * (2 / (isStacked ? 1.5 : 2.5)),
                -2,
                -2,
              ],
            };

            firstRow[0] = {
              text:
                "غـــــــــــــائـــــــب" +
                (isGirls ? "ــــــة" : "") +
                "  مــــســــاء" +
                (dayRecord.is_obligatory === 0 ? "   )حصة غير إلزامية(" : ""),
              style: "tableCell",
              alignment: "center",
              bold: true,
              colSpan: 8,
              margin: [0, marginTop, 0, -2],
            };

            body.push(firstRow);
          } else {
            const secondDayClothingValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].clothing,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].clothing[k] ===
                  secondDayEvaluation.clothing,
              ) || "-";

            const secondDayBehaviorValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].behavior,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].behavior[k] ===
                  secondDayEvaluation.behavior,
              ) || "-";

            const secondDayRetardOption =
              parseInt(secondDayEvaluation.retard) > 0
                ? `${parseInt(secondDayEvaluation.retard)}  د`
                : "بلا  تأخر";

            const secondDayhaircutValue =
              Object.keys(
                usedEvaluationLaddersValues[dayRecord.day].haircut,
              ).find(
                (k) =>
                  usedEvaluationLaddersValues[dayRecord.day].haircut[k] ===
                  secondDayEvaluation.haircut,
              ) || "-";

            const secondDayAddedPointsValue = dayRecord.added_points
              ? secondDayEvaluation.added_points
              : "-";

            if (secondDayDetailLength < 2) {
              const row = createEmptyArray(10);
              const baseIndex = 9;

              // Details
              row[baseIndex - 2] = {
                text: formatDetail(secondDayDetailsValue[0]),
                style: "tableCell",
                alignment: "right",
                margin: [0, marginTop, 0, -2],
              };
              row[baseIndex - 3] = {
                text: secondDayDetailLength
                  ? formatQuantity(secondDayDetailsValue[0])
                  : "-",
                style: "tableCell",
                alignment: "center",
                margin: [-3, marginTop, -3, -2],
              };
              row[baseIndex - 4] = {
                text: secondDayDetailLength
                  ? formatEval(secondDayDetailsValue[0]["التقدير"])
                  : "-",
                style: "tableCell",
                bold: true,
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // retard
              row[baseIndex - 5] = {
                text: secondDayRetardOption,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Behavior
              const behaviorIndex = baseIndex - 6;
              row[behaviorIndex] = {
                text: secondDayBehaviorValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Clothing
              const clothingIndex = baseIndex - 7;
              row[clothingIndex] = {
                text: secondDayClothingValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };

              // Additional points
              const pointsIndex = baseIndex - 8;
              row[pointsIndex] = {
                text: isGirls
                  ? secondDayAddedPointsValue
                  : secondDayhaircutValue,
                style: "tableCell",
                alignment: "center",
                margin: [-2, marginTop, -2, -2],
              };
              if (dayRecord.attendance !== 1) {
                row[baseIndex - 9] = {
                  text: secondDayEvaluation.moyenne
                    ? secondDayEvaluation.moyenne
                    : "-",
                  bold: true,
                  style: "tableCell",
                  alignment: "center",
                  margin: [-2, marginTop, -2, -2],
                };
              }

              body.push(row);
            } else {
              const marginTopMulti =
                marginTop +
                (isStacked ? 7 : marginTop * 3) *
                  (secondDayDetailLength / (isStacked ? 1.5 : 2.5));
              // For multiple details, create multiple rows
              secondDayDetailsValue.forEach((detail, detailIndex) => {
                const row = createEmptyArray(10);
                const baseIndex = 9;

                // Month (only for first record and first detail in month group)
                row[baseIndex] =
                  recordIndex === 0 && detailIndex === 0
                    ? {
                        text: monthYear,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: monthRowSpan,
                        margin: [-2, monthMarginTop, -1, -3],
                      }
                    : {};

                // Day (only for first detail in the record)
                row[baseIndex - 1] =
                  detailIndex === 0
                    ? {
                        text: day,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: secondDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Detail
                row[baseIndex - 2] = {
                  text: formatDetail(detail),
                  style: "tableCell",
                  alignment: "right",
                  margin: [0, marginTop, 0, -2],
                };
                row[baseIndex - 3] = {
                  text: formatQuantity(detail),
                  style: "tableCell",
                  alignment: "center",
                  margin: [-3, marginTop, -3, -2],
                };
                row[baseIndex - 4] = {
                  text: formatEval(detail["التقدير"]) || "-",
                  style: "tableCell",
                  bold: true,
                  alignment: "center",
                  margin: [-2, marginTop, -2, -2],
                };

                // retard
                row[baseIndex - 5] =
                  detailIndex === 0
                    ? {
                        text: secondDayRetardOption,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: secondDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Behavior (only for first detail)
                const behaviorIndex = baseIndex - 6;
                row[behaviorIndex] =
                  detailIndex === 0
                    ? {
                        text: secondDayBehaviorValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: secondDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Clothing (only for first detail)
                const clothingIndex = baseIndex - 7;
                row[clothingIndex] =
                  detailIndex === 0
                    ? {
                        text: secondDayClothingValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: secondDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                // Additional points (only for first detail)
                const pointsIndex = baseIndex - 8;
                row[pointsIndex] =
                  detailIndex === 0
                    ? {
                        text: isGirls
                          ? secondDayAddedPointsValue
                          : secondDayhaircutValue,
                        style: "tableCell",
                        alignment: "center",
                        rowSpan: secondDayDetailLength,
                        margin: [-2, marginTopMulti, -2, -2],
                      }
                    : {};

                if (dayRecord.attendance !== 1) {
                  row[baseIndex - 9] =
                    detailIndex === 0
                      ? {
                          text: secondDayEvaluation.moyenne
                            ? secondDayEvaluation.moyenne
                            : "-",
                          bold: true,
                          style: "tableCell",
                          alignment: "center",
                          rowSpan: secondDayDetailLength,
                          margin: [-2, marginTopMulti, -2, -2],
                        }
                      : {};
                }

                body.push(row);
              });
            }
          }
        }
      });
    });

    const fullAddedPoints = studentsAppends[studentId]?.points || 0;
    const totalDays =
      studentData.length -
      studentData.filter((record) => record.attendance == 0).length;
    const validRecords = studentData.filter(
      (record) => record.attendance !== null,
    );

    if (totalDays === 0) return [];

    const total = validRecords.reduce(
      (sum, record) =>
        sum +
        (Number(JSON.parse(record.secondDayEval || "{}")?.moyenne) || 0) +
        (record.requirements_score || 0) +
        (record.evaluation_score || 0),
      0,
    );
    const resultRows = [
      {
        text: total.toFixed(2),
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
        marginRight: -3,
        fontSize: 9,
        border: [true, true, false, true],
      },
      {
        text: "المجموع العام:",
        style: "tableHeader",
        alignment: "left",
        border: [false, true, true, true],
        fontSize: 9,
        marginTop: marginTop,
        marginBottom: -2,
        marginLeft: -3,
        colSpan: 2,
      },
      {},
      ...[
        fullAddedPoints > 0
          ? {
              text: fullAddedPoints,
              style: "tableHeader",
              alignment: "right",
              marginTop: marginTop,
              marginBottom: -2,
              border: [true, true, false, true],
            }
          : { border: [true, true, false, false], text: "" },
      ],
      ...[
        fullAddedPoints > 0
          ? {
              text: "رصيد إضافي:",
              style: "tableHeader",
              alignment: "left",
              marginTop: marginTop,
              marginLeft: -3,
              colSpan: 2,
              marginBottom: -2,
              border: [false, true, true, true],
            }
          : { colSpan: 2, border: [false, true, false, false], text: "" },
      ],
      {},
      { text: "", border: [false, true, false, false] },
      { text: "", border: [false, true, false, false] },
      { text: "", border: [false, true, false, false] },
      { text: "", border: [false, true, false, false] }, // empty for the second part of date
    ];

    return [topHeaderRows, headerRows, ...body, resultRows];
  }

  // Helper function to create an empty array with specified length
  function createEmptyArray(length) {
    return new Array(length).fill({});
  }

  // Helper function to group records by month and year
  function groupRecordsByMonthYear(studentData) {
    const groups = {};

    studentData.forEach((record) => {
      const recordDate = new Date(record.day);
      const monthYear = `${
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          year: "numeric",
        })
          .format(recordDate)
          .split(" ")[0]
      } ${reverseArabicWords(
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          month: "long",
        }).format(recordDate),
      )}`;

      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      groups[monthYear].push(record);
    });

    // Convert to array and sort by date
    return Object.keys(groups)
      .map((monthYear) => ({
        monthYear,
        records: groups[monthYear].sort(
          (a, b) => new Date(a.day) - new Date(b.day),
        ),
      }))
      .sort((a, b) => new Date(a.records[0].day) - new Date(b.records[0].day));
  }

  // Helper function to calculate total rowSpan for a month group
  function calculateMonthRowSpan(monthRecords) {
    let totalRows = 0;

    monthRecords.forEach((dayRecord) => {
      const hasSecondDay = !dayRecord.secondDay ? false : true;
      if (!dayRecord.attendance) {
        totalRows += hasSecondDay ? 2 : 1;
      } else if (
        dayRecord.attendance !== 1 &&
        hasSecondDay &&
        JSON.parse(dayRecord.secondDayEval || "{}").attendance !== 1
      ) {
        totalRows += 2;
      } else {
        // Parse detail if it's a string
        let detailArray = dayRecord.detail;
        if (typeof detailArray === "string") {
          try {
            detailArray = JSON.parse(detailArray);
          } catch (e) {
            detailArray = [detailArray];
          }
        }
        totalRows +=
          detailArray && Array.isArray(detailArray) ? detailArray.length : 1;

        if (
          hasSecondDay &&
          !(
            (detailArray || []).some(
              (detail) => JSON.parse(detail["الحصة المسائية"]) == true,
            ) &&
            (detailArray || []).some(
              (detail) => JSON.parse(detail["الحصة المسائية"]) == false,
            )
          )
        ) {
          totalRows += 1;
        }
      }
    });

    return totalRows;
  }

  // Create compact summary section
  function createCompactSummarySection(
    studentData,
    studentId,
    studentOrder,
    isSecond,
    isStacked = false,
  ) {
    const totalDays = studentData
      .map((i) => (!i.secondDay ? 1 : 2))
      .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

    const validDays = studentData.filter(
      (dayRecord) => dayRecord.attendance !== null,
    );

    if (totalDays === 0) return [];

    const fullAddedPoints = studentsAppends[studentId]?.points || 0;

    const presentDays =
      validDays.filter((record) => record.attendance === 1).length +
      validDays.filter(
        (record) => JSON.parse(record.secondDayEval || "{}")?.attendance === 1,
      ).length;
    const totalSaveQuantity = (
      validDays.reduce(
        (sum, record) =>
          sum +
          (Array.isArray(record.detail)
            ? record.detail.reduce(
                (acc, val) =>
                  acc +
                  (val["النوع"] === "حفظ"
                    ? parseFloat(val["المقدار"] || 0)
                    : 0),
                0,
              )
            : 0),
        0,
      ) / 15
    ).toFixed(1);
    const totalReviseQuantity = (
      validDays.reduce(
        (sum, record) =>
          sum +
          (Array.isArray(record.detail)
            ? record.detail.reduce(
                (acc, val) =>
                  acc +
                  (val["النوع"] !== "حفظ"
                    ? parseFloat(val["المقدار"] || 0)
                    : 0),
                0,
              )
            : 0),
        0,
      ) / 15
    ).toFixed(1);

    const totalQuantity =
      (totalSaveQuantity > 0 ? totalSaveQuantity + "  حفظ" : "") +
      (totalReviseQuantity > 0
        ? (totalSaveQuantity > 0 ? " و " : "") +
          totalReviseQuantity +
          "  مراجعة"
        : "");

    const total =
      validDays.reduce(
        (sum, record) =>
          sum +
          (Number(JSON.parse(record.secondDayEval || "{}")?.moyenne) || 0) +
          (record.requirements_score || 0) +
          (record.evaluation_score || 0),
        0,
      ) + (fullAddedPoints || 0);

    const totalMoyenne =
      total /
      (totalDays -
        studentData.filter(
          (record) => record.attendance === 0 || record.is_obligatory === 0,
        ).length -
        studentData.filter(
          (record) =>
            Number(JSON.parse(record.secondDayEval || "{}")?.attendance) ===
              0 ||
            Number(JSON.parse(record.secondDay || "{}")?.isObligatory) === 0,
        ).length);

    const attendanceRate = ((presentDays / totalDays) * 100).toFixed(1);
    const fullNote = studentsAppends[studentId]?.note || "";

    // Full summary for single student view
    return [
      {
        text: reverseArabicWords("الملخص"),
        style: "summary",
        margin: [0, 5, 0, 8],
        alignment: "center",
        absolutePosition: {
          y:
            841.89 / (isStacked && !isSecond ? 2 : 1) -
            (tableWithins.withinSignature || fullNote ? 75 : 55),
        },
      },
      {
        table: {
          widths: [
            70,
            100,
            totalSaveQuantity > 0 && totalReviseQuantity > 0 ? 175 : 140,
            90,
            90,
          ],
          body: [
            [
              {
                text: `الترتيب: ${studentOrder}/${
                  studentsList.split(",").length
                }`,
                style: "tableCell",
                bold: true,
                alignment: "center",
                border: [true, true, true, true],
                fontSize: 12,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `المعدل العام: ${totalMoyenne.toFixed(2)}`,
                style: "tableCell",
                alignment: "center",
                bold: true,
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
              },
              {
                text: `إجمالي الصفحات: ${totalQuantity || "0"}`,
                style: "tableCell",
                alignment: "center",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `نسبة  الحضور: ${attendanceRate}%`,
                style: "tableCell",
                alignment: "center",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `إجمالي  الحصص: ${totalDays}`,
                style: "tableCell",
                alignment: "left",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: 0,
              },
            ],
          ],
        },
        absolutePosition: {
          y:
            841.89 / (isStacked && !isSecond ? 2 : 1) -
            (tableWithins.withinSignature || fullNote ? 60 : 40),
          x: 18,
        },
        margin: [0, 0, 0, 5],
      },
      ...[
        fullNote
          ? {
              text: reverseArabicWords(`الملاحظة:  ${fullNote}`),
              margin: [0, 5, 0, 8],
              bold: true,
              alignment: "right",
              absolutePosition: {
                y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
              },
            }
          : {},
      ],
      ...[
        tableWithins.withinSignature
          ? {
              text: reverseArabicWords("إمضاء الولي            ×"),
              margin: [0, 5, 0, 8],
              alignment: "left",
              fontSize: 10,
              absolutePosition: {
                y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
                x: 50,
              },
            }
          : {},
      ],
    ];
  }

  // Function to reverse words in a string (for Arabic)
  function reverseArabicWords(str) {
    return str.split(" ").reverse().join(" ");
  }

  function formatQuantity(detail) {
    if (detail["النوع"] == "حفظ") return detail["المقدار"] + "  سطر";
    else return (detail["المقدار"] / 15).toFixed(1) + "  صفحة";
  }

  function formatDetail(detail) {
    if (!detail) return "-";
    const errorsCount =
      detail["الأخطاء"] && detail["الأخطاء"].includes(" ")
        ? parseInt(detail["الأخطاء"].split(" ")[0]) +
          parseInt(detail["الأخطاء"].split(" ")[4])
        : parseInt(detail["الأخطاء"]);
    return (
      detail["النوع"] +
      " " +
      " ]  " +
      parseRequirment(detail["التفاصيل"], detail["الكتاب"], true) +
      " [ " +
      (detail["الكتاب"] !== "القرآن الكريم"
        ? ""
        : errorsCount > 0
          ? errorsCount == 1
            ? " بخطأ واحد"
            : " بأخطاء: " + errorsCount
          : " بدون أخطاء")
    );
  }
}

async function createSummaryBulletins(dates, studentsIDS = null) {
  const studentsList = studentsIDS || getStatisticsSelectedStudentsId();
  if (!studentsList) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  const usedEvaluationLaddersValues = {};
  const studentsAppends = localStorage.getItem("studentsAppends")
    ? JSON.parse(localStorage.getItem("studentsAppends"))
    : {};

  const tableWithins = {
    resumePagesChecked: resumePagesCheck.checked,
    withinSignature: signatureCheck.checked,
  };

  try {
    // Get all student IDs from the table
    const dateCtes = dates
      .map(
        (date, index) =>
          `day_id${index} AS ( SELECT id FROM education_day WHERE date = '${date}' )`,
      )
      .join(", \n");

    // Generate sum expressions for المجموع
    const sumExpressions = dates
      .map(
        (date, index) =>
          `(SELECT COALESCE(SUM(de.moyenne), 0) FROM day_evaluations de 
          WHERE de.student_id = s.id AND de.day_id IN (SELECT id FROM day_id${index}))
          + 
          COALESCE(
              (SELECT SUM(COALESCE(json_extract(de.second_day, '$.moyenne'), 0)) 
              FROM day_evaluations de WHERE de.student_id = s.id 
                AND de.second_day IS NOT NULL
                AND de.day_id IN (SELECT id FROM day_id${index})), 
              0
          )
          + 
          (SELECT COALESCE(SUM(dr.moyenne), 0) FROM day_requirements dr 
          WHERE dr.student_id = s.id AND dr.day_id IN (SELECT id FROM day_id${index}))
        `,
      )
      .join(" +\n        ");

    const results = project_db.exec(`
      WITH ${dateCtes}
      ,jabsence_counts AS (
              SELECT 
                student_id,
                SUM(
                  CASE WHEN attendance = 0 THEN 1 ELSE 0 END +
                  CASE WHEN JSON_EXTRACT(second_day, '$.attendance') = 0 THEN 1 ELSE 0 END
                ) AS count
              FROM day_evaluations
              WHERE day_id IN (
                SELECT id 
                FROM education_day 
                WHERE class_room_id = ${workingClassroomId}
                  AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
              )
              GROUP BY student_id
            )
        ,obligatory_days_total_count AS (
              SELECT 
                SUM(
                  CASE WHEN isObligatory = 1 THEN 1 ELSE 0 END +
                  CASE WHEN second_day IS NOT NULL AND JSON_EXTRACT(second_day, '$.isObligatory') = true THEN 1 ELSE 0 END
                ) AS total_count
              FROM education_day
              WHERE class_room_id = ${workingClassroomId}
                AND date IN (${dates.map((d) => `'${d}'`).join(", ")})
            )
      SELECT 
      s.id, s.fname, s.lname,
          -- المجموع (sum)
          COALESCE(ROUND(${sumExpressions}, 2), 0)  as "المجموع",
          COALESCE(ROUND(
            (COALESCE((SELECT * FROM obligatory_days_total_count), 0) - COALESCE(jac.count, 0))
        , 2), 0) as "الحضور"
      FROM students s 
      LEFT JOIN day_evaluations de ON s.id = de.student_id 
      LEFT JOIN day_requirements dr ON dr.student_id = s.id 
      LEFT JOIN jabsence_counts jac ON s.id = jac.student_id
      WHERE s.id in (${studentsList})
      GROUP BY s.id, s.fname, s.lname
      ORDER BY fname, lname;
      `);

    if (!results.length || !results[0].values.length) {
      window.showToast("warning", "لا يوجد طلاب في هذا القسم.");
      return;
    }

    let students = results[0].values.map((row) => {
      const name = `${row[1]} ${row[2]}`;
      const fullAddedPoints = studentsAppends[row[0]]?.points || 0;
      const order = ((row[3] + fullAddedPoints) / row[4]).toFixed(2);
      return {
        id: row[0],
        name: name,
        order: order,
      };
    });

    students = [...students]
      .sort((a, b) => parseFloat(b.order) - parseFloat(a.order))
      .reduce((acc, item, index, arr) => {
        const rank =
          index === 0 ||
          parseFloat(item.order) !== parseFloat(arr[index - 1].order)
            ? index + 1
            : acc[acc.length - 1].order;
        acc.push({ ...item, order: rank.toString() });
        return acc;
      }, []);

    // Collect data for all students
    const allStudentData = [];
    for (const student of students) {
      const studentData = await getStudentData(student.id, dates);
      if (studentData.length > 0) {
        allStudentData.push({
          studentId: student.id,
          studentName: student.name,
          studentOrder: student.order,
          data: studentData,
          recordsCounts: new Set(
            studentData.map((i) =>
              new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
                year: "numeric",
                month: "long",
              }).format(new Date(i.day)),
            ),
          ).size,
        });
      }
    }

    if (allStudentData.length === 0) {
      window.showToast("warning", "لا توجد بيانات للطلاب في هذه الفترة.");
      return;
    }

    project_db
      .exec(
        `
      SELECT ed.date, el.detail FROM evaluation_ladder el
      LEFT JOIN education_day ed ON el.id = ed.evaluation_ladder_id
      WHERE class_room_id=${workingClassroomId} AND date in (${dates.map((date) => `'${date}'`).join(", ")}) ;
      `,
      )[0]
      .values.forEach((row) => {
        usedEvaluationLaddersValues[row[0]] = JSON.parse(row[1]);
      });

    // Create single PDF with all students
    createMultiStudentPDF(allStudentData, dates);
  } catch (error) {
    console.error("Error generating PDF:", error);
    window.showToast("warning", "حدث خطأ في إنشاء كشوف النقاط");
  }

  // Get data for a single student
  async function getStudentData(studentId, dates) {
    const dateList = dates.map((date) => `'${date}'`).join(", ");

    const query = `
        SELECT 
            ed.date as day,
            ed.isObligatory as is_obligatory,
            ed.second_day as secondDay,
            s.fname || ' ' || s.lname as student_name,
            dr.detail,
            de.prayer,
            de.haircut,
            de.behavior,
            de.clothing,
            de.retard,
            de.attendance,
            de.added_points,
            de.second_day as secondDayEval,
            dr.moyenne as requirements_score,
            de.moyenne as evaluation_score
        FROM education_day ed
        LEFT JOIN day_requirements dr ON ed.id = dr.day_id AND dr.student_id = ${studentId}
        LEFT JOIN day_evaluations de ON ed.id = de.day_id AND de.student_id = ${studentId}
        LEFT JOIN students s ON s.id = ${studentId}
        WHERE ed.date IN (${dateList})
        AND ed.class_room_id = ${workingClassroomId}
        ORDER BY ed.date
    `;

    const results = project_db.exec(query);
    if (!results.length) return [];

    const result = results[0];
    const columns = result.columns;
    const values = result.values;

    return values.map((row) => {
      const obj = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });
  }

  // Create multi-student PDF with one student per page
  async function createMultiStudentPDF(allStudentData, dates) {
    const A4_WIDTH = 595.28;
    const A4_HEIGHT = 841.89;

    const content = [];

    // First, collect all student data lengths and create pairs
    const studentPages = createStudentPagesWithPairs(allStudentData);

    // Create content for each page
    studentPages.forEach((pageStudents, pageIndex) => {
      if (pageIndex > 0) {
        content.push({ text: "", pageBreak: "before" });
      }

      // Create stacked students (one under another)
      const pageContent = [];
      pageStudents.forEach((studentReport, studentIndex) => {
        if (studentIndex > 0) {
          // Add separator between students (except for the first one)
          content.push({
            text: "ــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــ",
            bold: true,
            absolutePosition: {
              y: 841.89 / 2 - 7,
              x: 20,
            },
          });
        }

        // Add student content
        if (studentReport) {
          pageContent.push(
            ...createStudentContent(
              studentReport,
              dates,
              studentIndex > 0,
              pageStudents.length > 1,
            ),
          );
        }
      });

      content.push(...pageContent);
    });

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [20, 0, 20, 0],
      pageOrientation: "portrait",
      content: content,
      styles: {
        header: {
          fontSize: 14,
          bold: true,
          // color: "#2c3e50",
        },
        subheader: {
          fontSize: 10,
          bold: true,
          // color: "#34495e",
          margin: [0, 2, 0, 2],
        },
        tableHeader: {
          fontSize: 9,
          bold: true,
          // color: "#2c3e50",
          fillColor: "#ecf0f1",
        },
        tableCell: {
          fontSize: 8,
          lineHeight: 1.1,
        },
        summary: {
          fontSize: 10,
          bold: true,
          margin: [0, 8, 0, 4],
          // color: "#2c3e50",
        },
      },
      defaultStyle: {
        alignment: "right",
      },
    };

    await initializePdfMake();
    pdfMake.createPdf(docDefinition).open();
  }

  // Create student pages by first collecting all data lengths and pairing students with <10 records
  function createStudentPagesWithPairs(allStudentData) {
    // Create arrays for students with less than 10 records and those with 10 or more
    const studentsWithFewRecords = [];
    const studentsWithManyRecords = [];

    // First pass: categorize all students by their data length
    allStudentData.forEach((studentReport) => {
      if (
        tableWithins.resumePagesChecked &&
        studentReport.recordsCounts <= 20
      ) {
        studentsWithFewRecords.push(studentReport);
      } else if (studentReport.recordsCounts < 52) {
        studentsWithManyRecords.push(studentReport);
      } else {
        window.showToast(
          "warning",
          `عدد الصفوف لـ${studentReport.studentName} تجاوز الحد بـ${studentReport.recordsCounts - 52} صف`,
        );
        throw new Error("عدد الصفوف تجاوز الحد الأقصى");
      }
    });

    const pages = [];

    // Pair students with few records (2 per page)
    for (let i = 0; i < studentsWithFewRecords.length; i += 2) {
      if (i + 1 < studentsWithFewRecords.length) {
        // Pair two students on one page
        pages.push([studentsWithFewRecords[i], studentsWithFewRecords[i + 1]]);
      } else {
        // Last student with few records (odd number)
        pages.push([studentsWithFewRecords[i], null]);
      }
    }

    // Add students with many records (1 per page)
    studentsWithManyRecords.forEach((studentReport) => {
      pages.push([studentReport]);
    });

    return pages;
  }

  // Create student content (reusable for both single and stacked layouts)
  function createStudentContent(
    studentReport,
    dates,
    isSecond,
    isStacked = false,
  ) {
    const { recordsCounts, data, studentName, studentOrder, studentId } =
      studentReport;
    const totalRecordCounts = recordsCounts + 3;
    const tableCellHeight = isStacked ? 10 : 33 - totalRecordCounts / 2;
    const tableBody = createTableBody(
      data,
      studentId,
      tableCellHeight / 3,
      isStacked,
    );

    const content = [
      // Student header
      {
        text: reverseArabicWords(
          `التقرير  السنوي لمتابعة الطالب${isGirls ? "ة" : ""} في حفظ القرآن الكريم`,
        ),
        style: "header",
        alignment: "center",
        fontSize: isStacked ? 14 : 14,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 15,
        },
      },
      {
        text: reverseArabicWords(`الطالب${isGirls ? "ة" : ""}: ${studentName}`),
        style: "subheader",
        alignment: "right",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(
          workingClassroomSelect.selectedOptions[0].text
            .split("-")
            .slice(0, 2)
            .join(" - ") + "-",
        ),
        style: "subheader",
        alignment: "center",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(
          `حرر  يوم: ${new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long",
          }).format()}`,
        ),
        style: "subheader",
        alignment: "left",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
          x: 18,
        },
      },
      // Table
      {
        table: {
          headerRows: 2,
          heights: tableCellHeight,
          widths: [32, 400, 90],
          body: tableBody,
        },
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y:
            (isStacked
              ? 841.89 / 4 + (isSecond ? 841.89 / 2 : 0) - 60
              : 841.89 / 2 -
                (totalRecordCounts <= 25
                  ? -1.5 * totalRecordCounts
                  : totalRecordCounts / 2)) -
            (totalRecordCounts / (isStacked ? 2 : totalRecordCounts)) *
              (isStacked ? 13 : 345),
          x: 25,
        },
        layout: {
          paddingLeft: function (i, node) {
            return 3;
          },
          paddingRight: function (i, node) {
            return 3;
          },
          hLineWidth: function (i, node) {
            return 0.5;
          },
          vLineWidth: function (i, node) {
            return 0.5;
          },
          hLineColor: function (i, node) {
            return "#515151";
          },
          vLineColor: function (i, node) {
            return "#515151";
          },
          fillColor: function (rowIndex, node, columnIndex) {
            return rowIndex === 0 ? "#f8f9fa" : null;
          },
        },
        margin: [0, 0, 0, 8],
      },

      // Summary section
      ...createCompactSummarySection(
        data,
        studentId,
        studentOrder,
        isSecond,
        isStacked,
      ),
    ];

    return content;
  }

  // Create compact table body for stacked layout
  function createTableBody(
    studentData,
    studentId,
    marginTop,
    isStacked = false,
  ) {
    // Arabic headers - two rows for date
    const topHeaderRows = [
      {
        text: "المعدل",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "التفاصيل",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "الشهر",
        style: "tableHeader",
        alignment: "center",
        marginTop: marginTop,
        marginBottom: -2,
      },
    ];

    // Group records by month and year
    const groupedRecords = groupRecordsByMonthYear(studentData);

    // Create table body
    const body = [];

    groupedRecords.forEach((monthGroup) => {
      const { monthYear, _ } = monthGroup;
      const monthStudentData = studentData.filter(
        (record) =>
          monthYear ===
          `${
            new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
              year: "numeric",
            })
              .format(new Date(record.day))
              .split(" ")[0]
          } ${reverseArabicWords(
            new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
              month: "long",
            }).format(new Date(record.day)),
          )}`,
      );

      const row = createEmptyArray(3);

      // Month (only for first record in month group)
      row[2] = {
        text: reverseArabicWords(monthYear),
        style: "tableCell",
        alignment: "center",
        fontSize: 10,
        margin: [-2, marginTop * 2, -1, -3],
      };

      const totalDays = monthStudentData
        .map((i) => (!i.secondDay ? 1 : 2))
        .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

      const validDays = monthStudentData.filter(
        (dayRecord) => dayRecord.attendance !== null,
      );

      const presentDays =
        validDays.filter((record) => record.attendance === 1).length +
        validDays.filter(
          (record) =>
            JSON.parse(record.secondDayEval || "{}")?.attendance === 1,
        ).length;

      const jusPresentDays =
        validDays.filter((record) => record.attendance === 0).length +
        validDays.filter(
          (record) =>
            JSON.parse(record.secondDayEval || "{}")?.attendance === 0,
        ).length;

      if (presentDays === 0) {
        row[0] = {
          text: `غـــــــــــيـــــــــــــــــاب  كــــلــي ${jusPresentDays === 0 ? "" : reverseArabicWords("(" + " مبرر  " + jusPresentDays + ")")}                     `,
          bold: true,
          fontSize: 9,
          style: "tableCell",
          alignment: "center",
          colSpan: 2,
          margin: [-2, marginTop, -2, 0],
        };

        body.push(row);
        return;
      }

      const totalRetard = validDays.reduce(
        (sum, record) => sum + (record.retard >= 0 ? record.retard : 0),
        0,
      );

      const totalSaveQuantity = (
        validDays.reduce(
          (sum, record) =>
            sum +
            (Array.isArray(JSON.parse(record.detail || "[]"))
              ? JSON.parse(record.detail || "[]").reduce(
                  (acc, val) =>
                    acc +
                    (val["النوع"] === "حفظ"
                      ? parseFloat(val["المقدار"] || 0)
                      : 0),
                  0,
                )
              : 0),
          0,
        ) / 15
      ).toFixed(1);
      const totalReviseQuantity = (
        validDays.reduce(
          (sum, record) =>
            sum +
            (Array.isArray(JSON.parse(record.detail || "[]"))
              ? JSON.parse(record.detail || "[]").reduce(
                  (acc, val) =>
                    acc +
                    (val["النوع"] !== "حفظ"
                      ? parseFloat(val["المقدار"] || 0)
                      : 0),
                  0,
                )
              : 0),
          0,
        ) / 15
      ).toFixed(1);

      const totalQuantity =
        (totalSaveQuantity > 0 ? totalSaveQuantity + "  حفظ" : "") +
        (totalReviseQuantity > 0
          ? (totalSaveQuantity > 0 ? " و " : "") +
            totalReviseQuantity +
            "  مراجعة"
          : "");

      const total = validDays.reduce(
        (sum, record) =>
          sum +
          (Number(JSON.parse(record.secondDayEval || "{}")?.moyenne) || 0) +
          (record.requirements_score || 0) +
          (record.evaluation_score || 0),
        0,
      );

      const totalMoyenne =
        total /
        (totalDays -
          monthStudentData.filter(
            (record) => record.attendance === 0 || record.is_obligatory === 0,
          ).length -
          monthStudentData.filter(
            (record) =>
              Number(JSON.parse(record.secondDayEval || "{}")?.attendance) ===
                0 ||
              Number(JSON.parse(record.secondDay || "{}")?.isObligatory) === 0,
          ).length);

      const detailString = ` إجمالي الصفحات: ${totalQuantity || "0"}     |  مجموع النقاط: ${total.toFixed(2)} 
      الحضور الإجمالي: ${presentDays}  من ${totalDays}  ${jusPresentDays === 0 ? "" : reverseArabicWords("(" + " مبرر " + jusPresentDays + ")")}    | ${totalRetard > 0 ? "  تأخر بـ: " + totalRetard + " دقيقة" : " بدون تأخر "}      |  نسبة الحضور: ${((presentDays / totalDays) * 100).toFixed(1)}% `;

      // Details
      row[1] = {
        text: detailString,
        style: "tableCell",
        alignment: "right",
        fontSize: 9,
        margin: [0, 1, 2, -1],
      };

      // day moyenne points
      row[0] = {
        text: totalMoyenne.toFixed(2),
        bold: true,
        fontSize: 9,
        style: "tableCell",
        alignment: "center",
        margin: [-2, marginTop * 2, -2, -2],
      };

      body.push(row);
    });

    return [topHeaderRows, ...body];
  }

  // Helper function to create an empty array with specified length
  function createEmptyArray(length) {
    return new Array(length).fill({});
  }

  // Helper function to group records by month and year
  function groupRecordsByMonthYear(studentData) {
    const groups = {};

    studentData.forEach((record) => {
      const recordDate = new Date(record.day);
      const monthYear = `${
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          year: "numeric",
        })
          .format(recordDate)
          .split(" ")[0]
      } ${reverseArabicWords(
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          month: "long",
        }).format(recordDate),
      )}`;

      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      groups[monthYear].push(record);
    });

    // Convert to array and sort by date
    return Object.keys(groups)
      .map((monthYear) => ({
        monthYear,
        records: groups[monthYear].sort(
          (a, b) => new Date(a.day) - new Date(b.day),
        ),
      }))
      .sort((a, b) => new Date(a.records[0].day) - new Date(b.records[0].day));
  }

  // Create compact summary section
  function createCompactSummarySection(
    studentData,
    studentId,
    studentOrder,
    isSecond,
    isStacked = false,
  ) {
    const totalDays = studentData
      .map((i) => (!i.secondDay ? 1 : 2))
      .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

    const validDays = studentData.filter(
      (dayRecord) => dayRecord.attendance !== null,
    );

    if (totalDays === 0) return [];

    const fullAddedPoints = studentsAppends[studentId]?.points || 0;

    const presentDays =
      validDays.filter((record) => record.attendance === 1).length +
      validDays.filter(
        (record) => JSON.parse(record.secondDayEval || "{}")?.attendance === 1,
      ).length;

    const totalSaveQuantity = (
      validDays.reduce(
        (sum, record) =>
          sum +
          (Array.isArray(JSON.parse(record.detail || "[]"))
            ? JSON.parse(record.detail || "[]").reduce(
                (acc, val) =>
                  acc +
                  (val["النوع"] === "حفظ"
                    ? parseFloat(val["المقدار"] || 0)
                    : 0),
                0,
              )
            : 0),
        0,
      ) / 15
    ).toFixed(1);
    const totalReviseQuantity = (
      validDays.reduce(
        (sum, record) =>
          sum +
          (Array.isArray(JSON.parse(record.detail || "[]"))
            ? JSON.parse(record.detail || "[]").reduce(
                (acc, val) =>
                  acc +
                  (val["النوع"] !== "حفظ"
                    ? parseFloat(val["المقدار"] || 0)
                    : 0),
                0,
              )
            : 0),
        0,
      ) / 15
    ).toFixed(1);

    const totalQuantity =
      (totalSaveQuantity > 0 ? totalSaveQuantity + "  حفظ" : "") +
      (totalReviseQuantity > 0
        ? (totalSaveQuantity > 0 ? " و " : "") +
          totalReviseQuantity +
          "  مراجعة"
        : "");

    const total =
      validDays.reduce(
        (sum, record) =>
          sum +
          (Number(JSON.parse(record.secondDayEval || "{}")?.moyenne) || 0) +
          (record.requirements_score || 0) +
          (record.evaluation_score || 0),
        0,
      ) + (fullAddedPoints || 0);

    const totalMoyenne =
      total /
      (totalDays -
        studentData.filter(
          (record) => record.attendance === 0 || record.is_obligatory === 0,
        ).length -
        studentData.filter(
          (record) =>
            Number(JSON.parse(record.secondDayEval || "{}")?.attendance) ===
              0 ||
            Number(JSON.parse(record.secondDay || "{}")?.isObligatory) === 0,
        ).length);

    const attendanceRate = ((presentDays / totalDays) * 100).toFixed(1);
    const fullNote = studentsAppends[studentId]?.note || "";

    // Full summary for single student view
    return [
      {
        text: reverseArabicWords("الملخص"),
        style: "summary",
        margin: [0, 5, 0, 8],
        alignment: "center",
        absolutePosition: {
          y:
            841.89 / (isStacked && !isSecond ? 2 : 1) -
            (tableWithins.withinSignature || fullNote ? 75 : 55),
        },
      },
      {
        table: {
          widths: [
            70,
            95,
            totalSaveQuantity > 0 && totalReviseQuantity > 0 ? 184 : 140,
            88,
            90,
          ],
          body: [
            [
              {
                text: `الترتيب: ${studentOrder}/${
                  studentsList.split(",").length
                }`,
                style: "tableCell",
                bold: true,
                alignment: "center",
                border: [true, true, true, true],
                fontSize: 12,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `المعدل العام: ${totalMoyenne.toFixed(2)}`,
                style: "tableCell",
                alignment: "center",
                bold: true,
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `إجمالي الصفحات: ${totalQuantity || "0"}`,
                style: "tableCell",
                alignment: "center",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `نسبة  الحضور: ${attendanceRate}%`,
                style: "tableCell",
                alignment: "center",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: -3,
                marginRight: -3,
              },
              {
                text: `إجمالي  الحصص: ${totalDays}`,
                style: "tableCell",
                alignment: "left",
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
                marginLeft: 0,
              },
            ],
          ],
        },
        absolutePosition: {
          y:
            841.89 / (isStacked && !isSecond ? 2 : 1) -
            (tableWithins.withinSignature || fullNote ? 60 : 40),
          x: 18,
        },
        margin: [0, 0, 0, 5],
      },
      ...[
        fullNote
          ? {
              text: reverseArabicWords(`الملاحظة:  ${fullNote}`),
              margin: [0, 5, 0, 8],
              alignment: "right",
              bold: true,
              absolutePosition: {
                y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
              },
            }
          : {},
      ],
      ...[
        tableWithins.withinSignature
          ? {
              text: reverseArabicWords("إمضاء الولي            ×"),
              margin: [0, 5, 0, 8],
              alignment: "left",
              fontSize: 10,
              absolutePosition: {
                y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 25,
                x: 50,
              },
            }
          : {},
      ],
    ];
  }

  // Function to reverse words in a string (for Arabic)
  function reverseArabicWords(str) {
    return str.split(" ").reverse().join(" ");
  }
}

async function createTalkinBulletins(dates, studentsIDS = null) {
  const studentsList = studentsIDS || getStatisticsSelectedStudentsId();
  if (!studentsList) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  const studentsAppends = localStorage.getItem("studentsAppends")
    ? JSON.parse(localStorage.getItem("studentsAppends"))
    : {};

  try {
    // Get all student IDs from the table
    const dateCtes = dates
      .map(
        (date, index) =>
          `day_id${index} AS ( SELECT id FROM education_day WHERE date = '${date}' )`,
      )
      .join(", \n");

    // Generate sum expressions for المجموع
    const sumExpressions = dates
      .map(
        (date, index) =>
          `(SELECT COALESCE(SUM(dr.moyenne), 0) FROM day_requirements dr 
          WHERE dr.student_id = s.id AND dr.day_id IN (SELECT id FROM day_id${index}))
        `,
      )
      .join(" +\n        ");

    const results = project_db.exec(`
      WITH ${dateCtes}
      SELECT 
      s.id, s.fname, s.lname,
          -- المجموع (sum)
          COALESCE( ROUND(
              (${sumExpressions})
          , 2), 0 )  as "المجموع"
      FROM students s 
      LEFT JOIN day_evaluations de ON s.id = de.student_id 
      LEFT JOIN day_requirements dr ON dr.student_id = s.id 
      WHERE s.id in (${studentsList})
      GROUP BY s.id, s.fname, s.lname
      ORDER BY fname, lname;
      `);

    if (!results.length || !results[0].values.length) {
      window.showToast("warning", "لا يوجد طلاب في هذا القسم.");
      return;
    }

    let students = results[0].values.map((row) => {
      const name = `${row[1]} ${row[2]}`;
      const fullAddedPoints = studentsAppends[row[0]]?.points || 0;
      const order = (row[3] + fullAddedPoints).toFixed(2);
      return {
        id: row[0],
        name: name,
        order: order,
      };
    });

    students = [...students]
      .sort((a, b) => parseFloat(b.order) - parseFloat(a.order))
      .reduce((acc, item, index, arr) => {
        const rank =
          index === 0 ||
          parseFloat(item.order) !== parseFloat(arr[index - 1].order)
            ? index + 1
            : acc[acc.length - 1].order;
        acc.push({ ...item, order: rank.toString() });
        return acc;
      }, []);

    // Collect data for all students
    const allStudentData = [];
    for (const student of students) {
      const studentData = await getStudentData(student.id, dates);
      if (studentData.length > 0) {
        allStudentData.push({
          studentId: student.id,
          studentName: student.name,
          studentOrder: student.order,
          data: studentData,
          recordCounts: studentData
            .map((i) => JSON.parse(i.detail)?.length ?? 0)
            .reduce(
              (accumulator, currentValue) => accumulator + currentValue,
              0,
            ),
        });
      }
    }

    if (allStudentData.length === 0) {
      window.showToast("warning", "لا توجد بيانات للطلاب في هذه الفترة.");
      return;
    }

    // Create single PDF with all students
    createMultiStudentPDF(allStudentData, dates);
  } catch (error) {
    console.error("Error generating PDF:", error);
    window.showToast("warning", "حدث خطأ في إنشاء كشوف النقاط");
  }

  // Get data for a single student
  async function getStudentData(studentId, dates) {
    const dateList = dates.map((date) => `'${date}'`).join(", ");

    const query = `
        SELECT 
            ed.date as day,
            s.fname || ' ' || s.lname as student_name,
            dr.detail,
            de.prayer,
            de.haircut,
            de.behavior,
            de.clothing,
            de.retard,
            de.attendance,
            de.added_points,
            dr.moyenne as requirements_score,
            de.moyenne as evaluation_score
        FROM education_day ed
        LEFT JOIN day_requirements dr ON ed.id = dr.day_id AND dr.student_id = ${studentId}
        LEFT JOIN day_evaluations de ON ed.id = de.day_id AND de.student_id = ${studentId}
        LEFT JOIN students s ON s.id = ${studentId}
        WHERE ed.date IN (${dateList})
        AND ed.class_room_id = ${workingClassroomId}
        ORDER BY ed.date
    `;

    const results = project_db.exec(query);
    if (!results.length) return [];

    const result = results[0];
    const columns = result.columns;
    const values = result.values;

    return values.map((row) => {
      const obj = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });
  }

  // Create multi-student PDF with one student per page
  async function createMultiStudentPDF(allStudentData, dates) {
    const A4_WIDTH = 595.28;
    const A4_HEIGHT = 841.89;

    const content = [];

    // First, collect all student data lengths and create pairs
    const studentPages = createStudentPagesWithPairs(allStudentData);

    // Create content for each page
    studentPages.forEach((pageStudents, pageIndex) => {
      if (pageIndex > 0) {
        content.push({ text: "", pageBreak: "before" });
      }

      // Create stacked students (one under another)
      const pageContent = [];
      pageStudents.forEach((studentReport, studentIndex) => {
        if (studentIndex > 0) {
          // Add separator between students (except for the first one)
          content.push({
            text: "ــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــ",
            absolutePosition: {
              y: 841.89 / 2 - 7,
              x: 20,
            },
          });
        }

        // Add student content
        if (studentReport) {
          pageContent.push(
            ...createStudentContent(
              studentReport,
              dates,
              studentIndex > 0,
              pageStudents.length > 1,
            ),
          );
        }
      });

      content.push(...pageContent);
    });

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [20, 0, 20, 0],
      pageOrientation: "portrait",
      content: content,
      styles: {
        header: {
          fontSize: 14,
          bold: true,
          color: "#2c3e50",
        },
        subheader: {
          fontSize: 10,
          bold: true,
          color: "#34495e",
          margin: [0, 2, 0, 2],
        },
        tableHeader: {
          fontSize: 8,
          bold: true,
          color: "#2c3e50",
          fillColor: "#ecf0f1",
        },
        tableCell: {
          fontSize: 8,
          lineHeight: 1.1,
        },
        summary: {
          fontSize: 10,
          bold: true,
          margin: [0, 8, 0, 4],
          color: "#2c3e50",
        },
      },
      defaultStyle: {
        alignment: "right",
      },
    };

    await initializePdfMake();
    pdfMake.createPdf(docDefinition).open();
  }

  // Create student pages by first collecting all data lengths and pairing students with <10 records
  function createStudentPagesWithPairs(allStudentData) {
    // Create arrays for students with less than 10 records and those with 10 or more
    const studentsWithFewRecords = [];
    const studentsWithManyRecords = [];

    // First pass: categorize all students by their data length
    const resumePagesChecked = resumePagesCheck.checked;
    allStudentData.forEach((studentReport) => {
      if (resumePagesChecked && studentReport.recordCounts <= 16) {
        studentsWithFewRecords.push(studentReport);
      } else if (studentReport.recordCounts < 42) {
        studentsWithManyRecords.push(studentReport);
      } else {
        window.showToast(
          "warning",
          `عدد الصفوف لـ${studentReport.studentName} تجاوز الحد بـ${42 - studentReport.recordCounts} صف`,
        );
        throw new Error("عدد الصفوف تجاوز الحد الأقصى");
      }
    });

    const pages = [];

    // Pair students with few records (2 per page)
    for (let i = 0; i < studentsWithFewRecords.length; i += 2) {
      if (i + 1 < studentsWithFewRecords.length) {
        // Pair two students on one page
        pages.push([studentsWithFewRecords[i], studentsWithFewRecords[i + 1]]);
      } else {
        // Last student with few records (odd number)
        pages.push([studentsWithFewRecords[i], null]);
      }
    }

    // Add students with many records (1 per page)
    studentsWithManyRecords.forEach((studentReport) => {
      pages.push([studentReport]);
    });

    return pages;
  }

  // Create student content (reusable for both single and stacked layouts)
  function createStudentContent(
    studentReport,
    dates,
    isSecond,
    isStacked = false,
  ) {
    const { recordCounts, data, studentName, studentOrder, studentId } =
      studentReport;
    const totalRecordCounts = recordCounts + 3;
    const tableCellHeight = isStacked
      ? 33 - totalRecordCounts
      : 33 - totalRecordCounts / 2;
    const tableBody = createTableBody(
      data,
      studentId,
      tableCellHeight / 3,
      isStacked,
    );

    const duration = () => {
      const date1 = statisticsDateInput._flatpickr.selectedDates[0]
      date1.setHours(new Date().getHours());
      const formatter1 = new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "long",
        year:"numeric",
      }).format(date1);
      const date2 = statisticsDateInput._flatpickr.selectedDates[1]
      date2.setHours(new Date().getHours());
      const formatter2 = new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date2);
      const sameYear = formatter1.split(" ").at(-2) === formatter2.split(" ").at(-2);
      return `${sameYear?formatter1.substring(0, formatter1.length -8):formatter1} - ${formatter2}`;
    };
    
    const content = [
      // Student header
      {
        text: reverseArabicWords(
          `تقرير  متابعة الطالب${isGirls ? "ة" : ""} في حفظ القرآن الكريم`,
        ),
        style: "header",
        alignment: "center",
        fontSize: isStacked ? 14 : 14,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 15,
        },
      },
      {
        text: reverseArabicWords(`الطالب${isGirls ? "ة" : ""}: ${studentName}`),
        style: "subheader",
        alignment: "right",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(
          workingClassroomSelect.selectedOptions[0].text
            .split("-")
            .slice(0, 2)
            .join(" - ") + "-",
        ),
        style: "subheader",
        alignment: "center",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
        },
      },
      {
        text: reverseArabicWords(`الفترة: ${duration()}`),
        style: "subheader",
        alignment: "left",
        fontSize: isStacked ? 9 : 10,
        absolutePosition: {
          y: (isSecond ? 841.89 / 2 : 0) + 35,
          x: 18,
        },
      },
      // Table
      {
        table: {
          // headerRows: 2,
          heights: tableCellHeight,
          widths: [50, 70, 70, 250],
          body: tableBody,
        },
        absolutePosition: {
          y:
            (isStacked
              ? 841.89 / 5 + (isSecond ? 841.89 / 2 : 0)
              : 841.89 / 2 -
                (totalRecordCounts <= 25
                  ? -1.5 * totalRecordCounts
                  : totalRecordCounts / 2)) -
            (totalRecordCounts / (isStacked ? 2 : totalRecordCounts)) *
              (isStacked ? 14 : 345),
          x: 60,
        },
        layout: {
          paddingLeft: function (i, node) {
            return 3;
          },
          paddingRight: function (i, node) {
            return 3;
          },
          hLineWidth: function (i, node) {
            return 0.3;
          },
          vLineWidth: function (i, node) {
            return 0.3;
          },
          hLineColor: function (i, node) {
            return "#515151";
          },
          vLineColor: function (i, node) {
            return "#515151";
          },
          fillColor: function (rowIndex, node, columnIndex) {
            return rowIndex === 0 ? "#f8f9fa" : null;
          },
        },
        margin: [0, 0, 0, 8],
      },

      // Summary section
      ...createCompactSummarySection(
        data,
        studentId,
        studentOrder,
        isSecond,
        isStacked,
      ),
    ];

    return content;
  }

  // Create compact table body for stacked layout
  function createTableBody(
    studentData,
    studentId,
    marginTop,
    isStacked = false,
  ) {
    // Arabic headers - two rows for date
    const font_size = 10;
    const headerRows = [
      {
        text: "النقاط",
        style: "tableHeader",
        alignment: "center",
        fontSize: font_size,
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "التقدير",
        style: "tableHeader",
        alignment: "center",
        fontSize: font_size,
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "الأخـطاء",
        style: "tableHeader",
        alignment: "center",
        fontSize: font_size,
        marginTop: marginTop,
        marginBottom: -2,
      },
      {
        text: "المـطــلــوب",
        style: "tableHeader",
        alignment: "center",
        fontSize: font_size,
        marginTop: marginTop,
        marginBottom: -2,
      },
    ];

    // Group records by month and year
    const groupedRecords = groupRecordsByMonthYear(studentData);

    // Create table body
    const body = [];

    groupedRecords.forEach((monthGroup) => {
      const { _, records } = monthGroup;

      records.forEach((record, recordIndex) => {
        // Handle absence
        if (record.attendance !== 1) return;

        record.detail = JSON.parse(record.detail || "[]");
        const recordDetailLength = record.detail.length;
        if (recordDetailLength == 0) return;
        else if (recordDetailLength < 2) {
          const row = createEmptyArray(4);
          const baseIndex = 3;

          // Details
          row[baseIndex] = {
            text: formatDetail(record.detail[0]),
            style: "tableCell",
            fontSize: font_size,
            alignment: "right",
            margin: [0, marginTop, 0, -2],
          };
          row[baseIndex - 1] = {
            text: recordDetailLength ? formatErrors(record.detail[0]) : "-",
            style: "tableCell",
            alignment: "center",
            fontSize: font_size,
            margin: [-2, marginTop, -2, -2],
          };
          row[baseIndex - 2] = {
            text: recordDetailLength
              ? formatEval(record.detail[0]["التقدير"])
              : "-",
            style: "tableCell",
            bold: true,
            alignment: "center",
            fontSize: font_size,
            margin: [-2, marginTop, -2, -2],
          };
          row[baseIndex - 3] = {
            text: recordDetailLength ? record.detail[0]["المعدل"] : "-",
            style: "tableCell",
            bold: true,
            fontSize: font_size,
            alignment: "center",
            margin: [-2, marginTop, -2, -2],
          };

          body.push(row);
        } else {
          const marginTopMulti =
            marginTop +
            (isStacked ? 7 : marginTop * 3) *
              (recordDetailLength / (isStacked ? 1.5 : 2.5));
          // For multiple details, create multiple rows
          record.detail.forEach((detail, detailIndex) => {
            const row = createEmptyArray(4);
            const baseIndex = 3;

            // Detail
            row[baseIndex] = {
              text: formatDetail(detail),
              style: "tableCell",
              fontSize: font_size,
              alignment: "right",
              margin: [0, marginTop, 0, -2],
            };
            row[baseIndex - 1] = {
              text: formatErrors(detail) || "-",
              style: "tableCell",
              fontSize: font_size,
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };
            row[baseIndex - 2] = {
              text: formatEval(detail["التقدير"]) || "-",
              style: "tableCell",
              bold: true,
              fontSize: font_size,
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };
            row[baseIndex - 3] = {
              text: detail["المعدل"] || "-",
              style: "tableCell",
              bold: true,
              fontSize: font_size,
              alignment: "center",
              margin: [-2, marginTop, -2, -2],
            };
            body.push(row);
          });
        }
      });
    });

    const fullAddedPoints = studentsAppends[studentId]?.points || 0;
    const totalDays =
      studentData.length -
      studentData.filter((record) => record.attendance == 0).length;
    const validRecords = studentData.filter(
      (record) => record.attendance !== null,
    );

    if (totalDays === 0) return [];

    const total = validRecords.reduce(
      (sum, record) =>
        sum + (record.requirements_score || 0) + (record.evaluation_score || 0),
      0,
    );
    const resultRows = [
      ...[
        fullAddedPoints > 0
          ? {
              text: fullAddedPoints.toFixed(2),
              style: "tableHeader",
              alignment: "center",
              marginTop: marginTop,
              marginBottom: -2,
              fontSize: font_size,
              // border: [true, true, false, true],
            }
          : { border: [false, true, false, false], text: "" },
      ],
      ...[
        fullAddedPoints > 0
          ? {
              text: "رصيد إضافي:",
              style: "tableHeader",
              alignment: "center",
              fontSize: font_size,
              marginTop: marginTop,
              marginLeft: -3,
              marginBottom: -2,
              // border: [false, true, true, true],
            }
          : { border: [false, true, false, false], text: "" },
      ],
      { text: "", border: [false, true, false, false] },
      { text: "", border: [false, true, false, false] },
      // { text: "", border: [false, true, false, false] },
      // { text: "", border: [false, true, false, false] }, // empty for the second part of date
    ];

    return [headerRows, ...body, resultRows];
  }

  // Helper function to create an empty array with specified length
  function createEmptyArray(length) {
    return new Array(length).fill({});
  }

  // Helper function to group records by month and year
  function groupRecordsByMonthYear(studentData) {
    const groups = {};

    studentData.forEach((record) => {
      const recordDate = new Date(record.day);
      const monthYear = `${
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          year: "numeric",
        })
          .format(recordDate)
          .split(" ")[0]
      } ${reverseArabicWords(
        new Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          month: "long",
        }).format(recordDate),
      )}`;

      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      groups[monthYear].push(record);
    });

    // Convert to array and sort by date
    return Object.keys(groups)
      .map((monthYear) => ({
        monthYear,
        records: groups[monthYear].sort(
          (a, b) => new Date(a.day) - new Date(b.day),
        ),
      }))
      .sort((a, b) => new Date(a.records[0].day) - new Date(b.records[0].day));
  }

  // Create compact summary section
  function createCompactSummarySection(
    studentData,
    studentId,
    studentOrder,
    isSecond,
    isStacked = false,
  ) {
    const totalDays = studentData.length;
    const validRecords = studentData.filter(
      (record) => record.attendance !== null,
    );
    if (totalDays === 0) return [];

    const fullAddedPoints = studentsAppends[studentId]?.points || 0;
    const total =
      validRecords.reduce(
        (sum, record) => sum + (record.requirements_score || 0),
        0,
      ) + (fullAddedPoints || 0);

    const fullNote = studentsAppends[studentId]?.note || "";

    // Full summary for single student view
    return [
      {
        table: {
          widths: [60, 90, 330],
          body: [
            [
              {
                text: `الترتيب: ${studentOrder}`,
                style: "tableCell",
                bold: true,
                alignment: "right",
                border: [true, true, true, true],
                fontSize: 12,
                marginTop: 3,
              },
              {
                text: `المجموع : ${total.toFixed(2)}`,
                style: "tableCell",
                alignment: "center",
                bold: true,
                border: [true, false, false, false],
                fontSize: 10,
                marginTop: 3,
              },
              ...[
                fullNote
                  ? {
                      // text: "الملاحظة:  تقدم ملحوظ و نسأل الله المزيد",
                      text: fullNote,
                      style: "tableCell",
                      alignment: "right",
                      bold: true,
                      border: [true, false, true, false],
                      fontSize: 10,
                      marginTop: 3,
                    }
                  : {
                      text: "",
                      border: [false, false, false, false],
                    },
              ],
            ],
          ],
        },
        absolutePosition: {
          y: 841.89 / (isStacked && !isSecond ? 2 : 1) - 40,
          x: 40,
        },
        margin: [0, 0, 0, 5],
      },
    ];
  }

  // Function to reverse words in a string (for Arabic)
  function reverseArabicWords(str) {
    return str.split(" ").reverse().join(" ");
  }

  function formatErrors(detail) {
    if (!detail) return "-";
    const errorsCount = detail["الأخطاء"].includes(" ")
      ? parseInt(detail["الأخطاء"].split(" ")[0]) +
        parseInt(detail["الأخطاء"].split(" ")[4])
      : parseInt(detail["الأخطاء"]);
    return errorsCount > 0
      ? errorsCount == 1
        ? " خطأ واحد"
        : errorsCount + "  أخطاء"
      : " بدون أخطاء";
  }

  function formatDetail(detail) {
    return (
      detail["النوع"] +
      " " +
      " ]  " +
      parseRequirment(detail["التفاصيل"], detail["الكتاب"], true) +
      " [ "
    );
  }
}

async function showAttendanceStatistics() {
  const studentsList = getStatisticsSelectedStudentsId();
  if (!studentsList) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  let [dates, isFullMonth] = getDatesInRange();
  dates = dates.sort((a, b) => new Date(a) - new Date(b));

  if (!dates.length) {
    window.showToast("warning", "لا توجد أيام في هذا النطاق.");
    reinitStatisticTable();
    return;
  }

  const dateList = dates.map((d) => `'${d}'`).join(", ");

  // Precompute Arabic (Islamic calendar) labels for each date
  const dateLabels = dates.map((date) => ({
    date,
    label: new Date(date)
      .toLocaleDateString("ar-DZ-u-ca-islamic-umalqura", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long",
      })
      .replace("،", ""),
  }));

  // Pivot columns: just pick out the pre-computed per-day label, no recomputation
  const dateColumns = dateLabels
    .map(
      ({ date, label }) =>
        `MAX(CASE WHEN pd.date = '${date}' THEN pd.label END) AS '${label}'`,
    )
    .join(",\n    ");

  const query = `
    WITH days AS (
      SELECT id, date, isObligatory, second_day
      FROM education_day
      WHERE class_room_id = ${workingClassroomId}
        AND date IN (${dateList})
    ),
    second_days_total_count AS (
      SELECT SUM(CASE WHEN second_day IS NOT NULL THEN 1 ELSE 0 END) AS total_count
      FROM days
    ),
    obligatory_days_count AS (
      SELECT SUM(
        CASE WHEN isObligatory = 1 THEN 1 ELSE 0 END +
        CASE WHEN json_extract(second_day, '$.isObligatory') = true THEN 1 ELSE 0 END
      ) AS total_count
      FROM days
    ),
    per_day AS (
      SELECT
        s.id AS student_id,
        d.date,
        CASE
          WHEN d.second_day IS NULL AND de.attendance = 1 THEN 'ح'
          WHEN d.second_day IS NULL AND de.attendance = 0 THEN 'غ م'
          WHEN d.second_day IS NOT NULL AND de.attendance = 0 AND json_extract(de.second_day,'$.attendance') = 1 THEN 'غ م | ح'
          WHEN d.second_day IS NOT NULL AND de.attendance = 0 AND json_extract(de.second_day,'$.attendance') = 0 THEN 'غ م | غ م'
          WHEN d.second_day IS NOT NULL AND de.attendance = 0 AND de.second_day IS NULL THEN 'غ م | غ'
          WHEN d.second_day IS NOT NULL AND de.attendance = 1 AND de.second_day IS NULL THEN 'ح | غ'
          WHEN d.second_day IS NOT NULL AND de.attendance = 1 AND json_extract(de.second_day,'$.attendance') = 0 THEN 'ح | غ م'
          WHEN d.second_day IS NOT NULL AND de.attendance = 1 AND json_extract(de.second_day,'$.attendance') = 1 THEN 'ح | ح'
          WHEN d.second_day IS NOT NULL AND de.attendance = 2 AND json_extract(de.second_day,'$.attendance') = 1 THEN 'غ | ح'
          WHEN d.second_day IS NOT NULL AND de.attendance = 2 AND json_extract(de.second_day,'$.attendance') = 0 THEN 'غ | غ م'
          ELSE ' غ'
        END AS label,
        (CASE WHEN de.attendance = 1 THEN 1 ELSE 0 END
        + CASE WHEN json_extract(de.second_day,'$.attendance') = 1 THEN 1 ELSE 0 END) AS present_count,
        (CASE WHEN d.isObligatory = 1 AND de.attendance IN (1,0) THEN 1 ELSE 0 END
        + CASE WHEN json_extract(d.second_day,'$.isObligatory') = true
                AND json_extract(de.second_day,'$.attendance') IN (1,0) THEN 1 ELSE 0 END) AS obligatory_present_count
      FROM students s
      CROSS JOIN days d
      LEFT JOIN day_evaluations de ON de.student_id = s.id AND de.day_id = d.id
      WHERE s.id IN (${studentsList})
    ),
    totals AS (
      SELECT student_id,
        SUM(present_count) AS total_present,
        SUM(obligatory_present_count) AS total_obligatory_present
      FROM per_day
      GROUP BY student_id
    )
    SELECT
      ROW_NUMBER() OVER (ORDER BY s.id) AS "#",
      s.fname || ' ' || s.lname AS "اسم الطالب",

      ${dateColumns},

      t.total_present AS "المجموع ",
      ROUND(t.total_obligatory_present * 100.0 / NULLIF((SELECT total_count FROM obligatory_days_count), 0), 1) AS "إلزامي (%)",
      ROUND(t.total_present * 100.0 / NULLIF(${dates.length} + (SELECT total_count FROM second_days_total_count), 0), 1) AS "النسبة (%)"
    FROM students s
    JOIN per_day pd ON pd.student_id = s.id
    JOIN totals t ON t.student_id = s.id
    GROUP BY s.id, t.total_present, t.total_obligatory_present
    ORDER BY s.id;
    `;

  const eduDatesCount = parseInt(
    statisticsDateInput._flatpickr.altInput.value.split("(")[1].split(")")[0],
  );

  if (eduDatesCount <= 15) await initializePdfMake();

  const buttons =
    eduDatesCount > 15
      ? []
      : [
          {
            extend: "pdfHtml5",
            download: "open",
            text: "PDF",
            className: "btn btn-primary",
            exportOptions: {
              modifier: {
                order: "index",
              },
            },
            customize: async function (doc) {
              doc.pageSize = "A4";
              // doc.pageOrientation = "landscape";
              doc.content[0].text = "جدول حضور الطلاب";
              doc.content[0].alignment = "center";
              doc.content[0].fontSize = 16;
              doc.content[0].margin = [0, 0, 0, 20];

              doc.styles.tableHeader.alignment = "left";
              doc.content[1].table.body.forEach((t) => {
                t.splice(-3, 3);
              });
              const last = doc.content[1].table.body.at(-1);
              doc.content[1].table.body.push(last);
              doc.content[1].table.body.at(-1).forEach((t, i) => {
                t.text =
                  i == doc.content[1].table.body.at(-1).length - 2
                    ? `\n\n\nالإمضاء\n\n\n\n\n`
                    : "";
                t.bold = true;
              });
              // doc.content[1].absolutePosition = { x: 20, y: 100 };
              doc.content[1].table.widths = Array(
                doc.content[1].table.body[0].length + 1,
              ).fill(100 - eduDatesCount * 6);

              doc.content[1].table.widths[
                doc.content[1].table.body[0].length - 1
              ] = 15;
              doc.content[1].table.widths[
                doc.content[1].table.body[0].length - 2
              ] = 100;
              doc.content[1].table.body.forEach((row, idx) => {
                if (idx > 1) {
                  row.reverse();
                } else {
                  function reverseHeaderRow(row) {
                    const groups = [];
                    let i = 0;

                    while (i < row.length) {
                      const cell = row[i];

                      // If it's a span placeholder, skip (should not start with this)
                      if (cell._span) {
                        i++;
                        continue;
                      }

                      const span = cell.colSpan || 1;

                      // Take the full group (cell + its span placeholders)
                      const group = row.slice(i, i + span);
                      groups.push(group);

                      i += span;
                    }

                    // Reverse groups order
                    groups.reverse();

                    // Flatten back to single array
                    return groups.flat();
                  }
                  doc.content[1].table.body[idx] = reverseHeaderRow(row);
                }
                row.forEach((cell) => {
                  cell.alignment = "center";
                  cell.marginTop = cell.rowSpan > 1 ? cell.rowSpan * 6 : 3;
                  cell.marginLeft = cell.marginRight = -3;
                });
              });
              doc.content[1].absolutePosition = {
                x:
                  595.28 -
                  doc.content[1].table.widths.reduce(
                    (accumulator, currentValue) => accumulator + currentValue,
                    0,
                  ),
                y: 100,
              };
              // set layout
              doc.content[1].layout = {
                hLineWidth: function (i, node) {
                  return 1;
                },
                vLineWidth: function (i, node) {
                  return 1;
                },
                hLineColor: function (i, node) {
                  return "black";
                },
                vLineColor: function (i, node) {
                  return "black";
                },
              };
            },
          },
        ];
  const tableColumns = [
    "#",
    "اسم الطالب",
    ...dates
      .sort((a, b) => new Date(a) - new Date(b))
      .map((d) =>
        Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: "long",
        })
          .format(new Date(d))
          .replace("،", ""),
      ),
    `المجموع `,
    "إلزامي (%)",
    "النسبة (%)",
  ];
  setStatisticsTable(query, tableColumns, buttons);
}

async function showResultsStatistics() {
  const studentsList = getStatisticsSelectedStudentsId();
  if (!studentsList) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  let [dates, isFullMonth] = getDatesInRange();
  dates = dates.sort((a, b) => new Date(a) - new Date(b));

  if (!dates.length) {
    window.showToast("warning", "لا توجد أيام في هذا النطاق.");
    reinitStatisticTable();
    return;
  }

  const dateList = dates.map((d) => `'${d}'`).join(", ");

  // Precompute Arabic (Islamic calendar) labels for each date, same as before
  const dateLabels = dates.map((date) => ({
    date,
    label: new Date(date)
      .toLocaleDateString("ar-DZ-u-ca-islamic-umalqura", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long",
      })
      .replace("،", ""),
  }));

  // Pivot the per-day scores into named columns
  const dateColumns = dateLabels
    .map(
      ({ date, label }) =>
        `MAX(CASE WHEN pd.date = '${date}' THEN ROUND(NULLIF(pd.gated_score, 0), 2) END) as '${label}'`,
    )
    .join(",\n    ");

  const query = `
      WITH days AS (
        SELECT id, date
        FROM education_day
        WHERE class_room_id = ${workingClassroomId}
          AND date IN (${dateList})
      ),
      ${
        !isTalkinClassroom
          ? `obligatory_days_total_count AS (
        SELECT SUM(
          CASE WHEN isObligatory = 1 THEN 1 ELSE 0 END +
          CASE WHEN second_day IS NOT NULL AND json_extract(second_day,'$.isObligatory') = true THEN 1 ELSE 0 END
        ) AS total_count
        FROM education_day
        WHERE id IN (SELECT id FROM days)
      ),
      jabsence_counts AS (
        SELECT student_id,
          SUM(CASE WHEN attendance = 0 THEN 1 ELSE 0 END +
              CASE WHEN json_extract(second_day,'$.attendance') = 0 THEN 1 ELSE 0 END) AS count
        FROM day_evaluations
        WHERE day_id IN (SELECT id FROM days)
        GROUP BY student_id
      ),
      evals_per_day AS (
        SELECT student_id, day_id,
          SUM(CASE WHEN attendance = 1 THEN moyenne ELSE 0 END
              + CASE WHEN json_extract(second_day,'$.attendance') = 1
                    THEN json_extract(second_day,'$.moyenne') ELSE 0 END) AS gated_score,
          SUM(moyenne + COALESCE(json_extract(second_day,'$.moyenne'), 0)) AS ungated_score
        FROM day_evaluations
        WHERE day_id IN (SELECT id FROM days)
        GROUP BY student_id, day_id
      ),`
          : ""
      }
      reqs_per_day AS (
        SELECT student_id, day_id, SUM(moyenne) AS req_score
        FROM day_requirements
        WHERE day_id IN (SELECT id FROM days)
        GROUP BY student_id, day_id
      ),
      per_day AS (
        SELECT
          s.id AS student_id, d.id AS day_id, d.date,
          ${
            !isTalkinClassroom
              ? `COALESCE(e.gated_score, 0) + COALESCE(r.req_score, 0) AS gated_score,
          COALESCE(e.ungated_score, 0) + COALESCE(r.req_score, 0) AS ungated_score`
              : `COALESCE(r.req_score, 0) AS gated_score,
          COALESCE(r.req_score, 0) AS ungated_score`
          }
        FROM students s
        CROSS JOIN days d
        ${!isTalkinClassroom ? "LEFT JOIN evals_per_day e ON e.student_id = s.id AND e.day_id = d.id" : ""}
        LEFT JOIN reqs_per_day r ON r.student_id = s.id AND r.day_id = d.id
        WHERE s.id IN (${studentsList})
      ),
      totals AS (
        SELECT student_id, SUM(ungated_score) AS total_score
        FROM per_day
        GROUP BY student_id
      )
      SELECT
        ROW_NUMBER() OVER (ORDER BY s.id) AS "#",
        s.fname || ' ' || s.lname AS "اسم الطالب",
        ${dateColumns},
        ROUND(t.total_score, 2) AS "المجموع",
        ${
          !isTalkinClassroom
            ? `ROUND(t.total_score / NULLIF(o.total_count - COALESCE(jac.count, 0), 0), 2) AS "المعدل",
        ROW_NUMBER() OVER (
          ORDER BY t.total_score / NULLIF(o.total_count - COALESCE(jac.count, 0), 0) DESC
        ) AS "الترتيب"`
            : `ROW_NUMBER() OVER (ORDER BY t.total_score DESC) AS "الترتيب"`
        }
      FROM students s
      JOIN per_day pd ON pd.student_id = s.id
      JOIN totals t ON t.student_id = s.id
      ${!isTalkinClassroom ? "LEFT JOIN jabsence_counts jac ON jac.student_id = s.id" : ""}
      ${!isTalkinClassroom ? "CROSS JOIN obligatory_days_total_count o" : ""}
      WHERE s.id IN (${studentsList})
      GROUP BY s.id, t.total_score${!isTalkinClassroom ? ", jac.count, o.total_count" : ""}
      ORDER BY s.id;
      `;

  const eduDatesCount = parseInt(
    statisticsDateInput._flatpickr.altInput.value.split("(")[1].split(")")[0],
  );

  if (eduDatesCount <= 13) await initializePdfMake();

  const buttons = [
    ...(eduDatesCount > 13
      ? []
      : [
          {
            extend: "pdfHtml5",
            download: "open",
            text: "PDF",
            className: "btn btn-primary",
            customize: async function (doc) {
              const daysCount = dates.length;
              doc.pageSize = "A4";
              doc.pageOrientation = "landscape";
              doc.content[0].text = "نتائج  الطلاب";
              doc.content[0].alignment = "center";
              doc.content[0].fontSize = 16;
              doc.content[0].margin = [0, 0, 0, 20];

              doc.styles.tableHeader.alignment = "left";
              doc.content[1].table.widths =
                daysCount >= 12
                  ? Array(doc.content[1].table.body[0].length + 1)
                      .join("auto,")
                      .split(",")
                      .slice(0, -1)
                  : Array(doc.content[1].table.body[0].length + 1)
                      .join("*")
                      .split("");

              doc.content[1].table.widths[
                doc.content[1].table.body[0].length - 1
              ] = 15;
              doc.content[1].table.widths[
                doc.content[1].table.body[0].length - 2
              ] = 100;
              // reverse rows for RTL
              doc.content[1].table.body.forEach((row, idx) => {
                if (idx > 1) {
                  row.reverse();
                } else {
                  function reverseHeaderRow(row) {
                    const groups = [];
                    let i = 0;

                    while (i < row.length) {
                      const cell = row[i];

                      // If it's a span placeholder, skip (should not start with this)
                      if (cell._span) {
                        i++;
                        continue;
                      }

                      const span = cell.colSpan || 1;

                      // Take the full group (cell + its span placeholders)
                      const group = row.slice(i, i + span);
                      groups.push(group);

                      i += span;
                    }

                    // Reverse groups order
                    groups.reverse();

                    // Flatten back to single array
                    return groups.flat();
                  }
                  doc.content[1].table.body[idx] = reverseHeaderRow(row);
                }
                row.forEach((cell) => {
                  cell.alignment = "center";
                  cell.marginTop = cell.rowSpan > 1 ? cell.rowSpan * 6 : 3;
                  cell.marginLeft = cell.marginRight = -3;
                });
              });
              // set layout
              doc.content[1].layout = {
                hLineWidth: function (i, node) {
                  return i === 0 || i === node.table.body.length ? 2 : 1;
                },
                vLineWidth: function (i, node) {
                  return i === 0 || i === node.table.widths.length ? 2 : 1;
                },
                hLineColor: function (i, node) {
                  return i === 0 || i === node.table.body.length
                    ? "black"
                    : "gray";
                },
                vLineColor: function (i, node) {
                  return i === 0 || i === node.table.widths.length
                    ? "black"
                    : "gray";
                },
              };
            },
          },
        ]),
    {
      text:
        !isTalkinClassroom && eduDatesCount > 52
          ? "كشوف النقاط الملخصة"
          : "كشوف النقاط",
      action: async function () {
        const bulletinAppendsModal = new bootstrap.Modal(
          "#bulletinAppendsModal",
        );
        const bulletinAppendsModalBody = document.querySelector(
          "#bulletinAppendsModal .modal-body",
        );
        const preStudentAppends = localStorage.getItem("studentsAppends")
          ? JSON.parse(localStorage.getItem("studentsAppends"))
          : {};

        bulletinAppendsModalBody.innerHTML = `
          <div class="card">
            <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h5 class="card-title">الجميع</h5>
              <button class="btn btn-sm btn-outline-secondary" id="setAllAppendsBtn">تطبيق</button>
            </div>
              <div class="input-group mb-3">
                <span class="input-group-text">نقاط إضافية</span>
                <input id="points-all" type="number" class="form-control text-center px-0" value="0" step="1">
                <span class="input-group-text">نقطة</span>
              </div>
              <div class="input-group">
                <span class="input-group-text">الملاحظة</span>
                <textarea id="note-all" class="form-control" aria-label="With textarea"></textarea>
              </div>
            </div>
          </div>
          <hr class="my-2"></hr>`;
        const statisticsSelectedStudentsList = Array.from(
          document.querySelectorAll(".statisStudentItem:checked"),
        ).map((item) => ({
          name: item.nextElementSibling.textContent,
          id: item.value,
        }));

        statisticsSelectedStudentsList.forEach((student) => {
          bulletinAppendsModalBody.innerHTML += `
          <div class="card">
            <div class="card-body">
              <h5 class="card-title" id="name-${student.id}">${student.name}</h5>
              <div class="input-group mb-3">
                <span class="input-group-text">نقاط إضافية</span>
                <input id="points-${student.id}" type="number" class="form-control text-center px-0" value="${preStudentAppends[student.id]?.points || 0}" step="1">
                <span class="input-group-text">نقطة</span>
              </div>
              <div class="input-group">
                <span class="input-group-text">الملاحظة</span>
                <textarea id="note-${student.id}" class="form-control" aria-label="With textarea">${preStudentAppends[student.id]?.note || ""}</textarea>
              </div>
            </div>
          </div>`;
        });
        document.getElementById("setAllAppendsBtn").onclick = function () {
          const points =
            parseInt(document.getElementById("points-all").value) || 0;
          const note = document.getElementById("note-all").value || "";
          statisticsSelectedStudentsList.forEach((student) => {
            document.getElementById(`points-${student.id}`).value = points;
            document.getElementById(`note-${student.id}`).value = note;
          });
        };

        bulletinAppendsModal.show();
        document.getElementById("saveBullentinAppends").onclick =
          async function () {
            bulletinAppendsModal.hide();
            const obj = {};
            statisticsSelectedStudentsList.forEach((student) => {
              const points =
                parseInt(
                  document.getElementById(`points-${student.id}`).value,
                ) || 0;
              const note =
                document.getElementById(`note-${student.id}`).value || "";
              if (points || note) obj[student.id] = { points, note };
              else {
                delete obj[student.id];
                delete preStudentAppends[student.id];
              }
            });
            const existingAppends = preStudentAppends || {};
            Object.assign(existingAppends, obj);
            localStorage.setItem(
              "studentsAppends",
              JSON.stringify(existingAppends),
            );
          };

        document.getElementById("createBulletinBtn").onclick =
          async function () {
            document
              .getElementById("saveBullentinAppends")
              .dispatchEvent(new Event("click"));
            await showLoadingModal("جاري إنشاء كشوف النقاط");
            initBullentinConfigs();
            if (isTalkinClassroom) createTalkinBulletins(dates);
            else if (eduDatesCount <= 52) createBulletins(dates);
            else createSummaryBulletins(dates);
            hideLoadingModal();
          };
      },
    },
  ];

  const tableColumns = [
    "#",
    "اسم الطالب",
    ...dates
      .sort((a, b) => new Date(a) - new Date(b))
      .map((d) =>
        Intl.DateTimeFormat("ar-DZ-u-ca-islamic-umalqura", {
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: "long",
        })
          .format(new Date(d))
          .replace("،", ""),
      ),
    "المجموع",
    ...(!isTalkinClassroom ? ["المعدل"] : []),
    "الترتيب",
  ];
  setStatisticsTable(query, tableColumns, buttons);
}

async function buildAvanceChart(
  studentID = getStatisticsSelectedStudentsId(),
  datesInRange = null,
) {
  if (!studentID) {
    window.showToast("warning", "يرجى اخيار طلاب من القائمة.");
    return;
  }

  let [dates, isFullMonth] = datesInRange || getDatesInRange();
  dates = dates.sort((a, b) => new Date(a) - new Date(b));

  if (!dates.length) {
    window.showToast("warning", "لا توجد أيام في هذا النطاق.");
    reinitStatisticTable();
    return;
  }

  if (quranData.pages.length === 0)
    quran_db.exec("SELECT * FROM quran_pages")[0].values.forEach((row) => {
      quranData.pages.push({
        n: row[0],
        ss: row[1],
        sa: row[2],
        es: row[3],
        ea: row[4],
      });
    });

  if (quranData.ahzab.length === 0)
    quran_db.exec("SELECT * FROM quran_ahzab")[0].values.forEach((row) => {
      quranData.ahzab.push({
        n: row[0],
        ss: row[1],
        sa: row[2],
        es: row[3],
        ea: row[4],
      });
    });

  if (!quranData.SURAH_NAME_MAP.size)
    quranData.surahs.forEach((s) =>
      quranData.SURAH_NAME_MAP.set(s.name, s.number),
    );

  if (!Object(quranData).hasOwnProperty("surahOffsets")) {
    quranData.surahOffsets = [0];
    for (const s of quranData.surahs)
      quranData.surahOffsets.push(
        quranData.surahOffsets.at(-1) + s.numberOfAyahs,
      );
  }

  if (!Object(quranData).hasOwnProperty("verseInfo")) {
    quranData.verseInfo = [];
    for (const s of quranData.surahs)
      for (let a = 1; a <= s.numberOfAyahs; a++)
        quranData.verseInfo.push({ surah: s.number, ayah: a, name: s.name });
  }

  const TOTAL = quranData.surahOffsets[114];
  // Helper: convert surah+ayah (1-based) to 0-based global verse index
  function toGlobal(surah, ayah) {
    return quranData.surahOffsets[surah - 1] + ayah - 1;
  }

  // Build per-verse lookup arrays for fast O(1) access
  const versePageIdx = new Int16Array(TOTAL); // 0-based page index
  const verseHizbIdx = new Int8Array(TOTAL); // 0-based hizb index

  (function buildLookups() {
    // Pages
    for (let pi = 0; pi < quranData.pages.length; pi++) {
      const p = quranData.pages[pi];
      const startG = toGlobal(p.ss, p.sa);
      const endG = toGlobal(p.es, p.ea);
      for (let g = startG; g <= endG && g < TOTAL; g++) versePageIdx[g] = pi;
    }
    // Ahzab
    for (let hi = 0; hi < quranData.ahzab.length; hi++) {
      const h = quranData.ahzab[hi];
      const startG = toGlobal(h.ss, h.sa);
      const endG = toGlobal(h.es, h.ea);
      for (let g = startG; g <= endG && g < TOTAL; g++) verseHizbIdx[g] = hi;
    }
  })();

  // ── GROUPING ─────────────────────────────────────────────────────────────────
  function getGroupIndex(i, by) {
    if (by === "surah") return quranData.verseInfo[i].surah - 1;
    if (by === "hizb") return verseHizbIdx[i];
    if (by === "page") return versePageIdx[i];
    return 0;
  }
  function getGroupCount(by) {
    if (by === "surah") return 114;
    if (by === "hizb") return quranData.ahzab.length;
    if (by === "page") return quranData.pages.length;
    return 1;
  }
  function getGroupLabel(gi, by) {
    if (by === "surah")
      return `${quranData.surahs[gi].number}. ${quranData.surahs[gi].name}`;
    if (by === "hizb") return `الحزب ${61 - quranData.ahzab[gi].n}`;
    if (by === "page") return `صفحة ${605 - quranData.pages[gi].n}`;
    return "";
  }

  // ── STATE ────────────────────────────────────────────────────────────────────
  const indices = [],
    allAyatlist = { saveList: [], reviselist: [] };
  let groupBy = "surah",
    typeBy = "all",
    gridBuilt = false;

  // ── GRID ─────────────────────────────────────────────────────────────────────
  const gridEl = document.getElementById("verse-grid");
  const tooltip = document.getElementById("tooltip");
  const avanceChartDisplayEmptyAyatCheck = document.getElementById(
    "avanceChartDisplayEmptyAyatCheck",
  );

  avanceChartDisplayEmptyAyatCheck.onclick = (e) => {
    buildGrid(e.target.checked);
  };

  function buildGrid(
    displayEmptyAyat = avanceChartDisplayEmptyAyatCheck.checked,
  ) {
    gridEl.innerHTML = "";
    const frag = document.createDocumentFragment();

    if (groupBy === "none") {
      for (let gi = getGroupCount("surah") - 1; gi >= 0; gi--) {
        const groupVerses = [];
        for (let i = 0; i < TOTAL; i++)
          if (getGroupIndex(i, "surah") === gi) groupVerses.push(i);
        for (let k = 0; k <= groupVerses.length - 1; k++)
          frag.appendChild(makeSq(groupVerses[k]));
      }
    } else {
      const count = getGroupCount(groupBy);
      // reversed: last group on top
      for (let gi = count - 1; gi >= 0; gi--) {
        if (displayEmptyAyat) {
          const hdr = document.createElement("div");
          hdr.className = "group-header";
          hdr.innerHTML = `<span class="group-header-label">${getGroupLabel(gi, groupBy)}</span><div class="group-header-line"></div>`;
          frag.appendChild(hdr);
        }
        // collect verses for this group in reversed order
        const groupVerses = [];
        for (let i = 0; i < TOTAL; i++)
          if (getGroupIndex(i, groupBy) === gi) groupVerses.push(i);

        if (displayEmptyAyat) {
          for (let k = 0; k <= groupVerses.length - 1; k++)
            frag.appendChild(makeSq(groupVerses[k]));
        } else {
          const cmap = new Set();
          indices.forEach((i) => cmap.add(i));
          for (const sq of groupVerses) {
            if (cmap.has(sq)) {
              const hdr = document.createElement("div");
              hdr.className = "group-header";
              hdr.innerHTML = `<span class="group-header-label">${getGroupLabel(gi, groupBy)}</span><div class="group-header-line"></div>`;
              frag.appendChild(hdr);
              for (let k = 0; k <= groupVerses.length - 1; k++)
                frag.appendChild(makeSq(groupVerses[k]));
              break;
            }
          }
        }
      }
    }

    gridEl.appendChild(frag);
    gridBuilt = true;
    applyColors();
  }

  function makeSq(i) {
    const sq = document.createElement("div");
    sq.className = "verse-sq";
    sq.dataset.idx = i;
    return sq;
  }
  function makeG(k, i) {
    const sq = document.createElement("g");
    sq.dataset.idx = i;
    const rec = document.createElement("rect");
    rec.className = "verse-sq";
    rec.setAttribute("width", 8);
    rec.setAttribute("height", 8);
    rec.setAttribute("x", 4);
    rec.setAttribute("y", 4);
    sq.appendChild(rec);
    return sq;
  }

  // ── TOOLTIP ───────────────────────────────────────────────────────────────────
  async function showAvanceChartTooltip(sq, clientX, clientY) {
    const i = +sq.dataset.idx;
    const vi = quranData.verseInfo[i];

    tooltip.querySelector(".t-surah").textContent = `${vi.name} - ${vi.ayah}`;
    tooltip.querySelector(".t-verse").textContent = await quran_db.exec(
      `SELECT substr(text,1,40) FROM quran_ayat WHERE id=${parseInt(i) + 1}`,
    )[0].values[0][0];

    let x = clientX + 14,
      y = clientY - 80;
    if (x + 100 > window.innerWidth) x = clientX - 240;
    if (y < 0) y = clientY + 14;
    if (y + 110 > window.innerHeight) y = clientY - 120;
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
    tooltip.style.display = "block";
  }

  function hideTooltip() {
    tooltip.style.display = "none";
  }
  // Pointer events — work on both mouse and touch
  gridEl.addEventListener("click", (e) => {
    const sq = e.target.closest(".verse-sq");
    if (!sq) {
      hideTooltip();
      return;
    }
    showAvanceChartTooltip(sq, e.clientX, e.clientY);
  });
  gridEl.addEventListener("pointerleave", hideTooltip);
  gridEl.addEventListener("touchend", hideTooltip);
  gridEl.addEventListener("touchcancel", hideTooltip);

  // ── PARSE ────────────────────────────────────────────────────────────────────

  // Resolve a token that is either a number or an Arabic surah name → surah number
  function resolveSurah(token) {
    const n = +token;
    if (!isNaN(n) && n >= 1 && n <= 114) return n;
    return quranData.SURAH_NAME_MAP.get(token) ?? null;
  }

  function parseEntry(entry) {
    if (!entry) return null;

    const [sn1, , a1, , sn2, , a2] = entry.split(
      entry.includes("#") ? "#" : " ",
    );
    const s1 = resolveSurah(sn1.trim()),
      s2 = resolveSurah(sn2.trim());
    if (!s1 || !s2) return null;
    const startG = toGlobal(s1, +a1),
      endG = toGlobal(s2, +a2);
    if (startG > endG || startG < 0 || endG >= TOTAL) return null;
    const set = new Set();
    for (let g = startG; g <= endG; g++) set.add(g);
    return set;
  }

  function fillAyatList() {
    if (!project_db) {
      window.showToast("info", "لا يوجد قاعدة بيانات مفتوحة.");
      return;
    }

    const lsR = project_db.exec(`
            SELECT dr.detail
            FROM day_requirements dr
            INNER JOIN education_day ed ON dr.day_id = ed.id
            WHERE dr.student_id = ${studentID} AND ed.date IN (${dates.map((date) => `'${date}'`).join(", ")})
            ORDER BY ed.date DESC`);
    if (lsR.length)
      lsR[0].values.forEach((item) => {
        JSON.parse(item[0])
          .reverse()
          .forEach((item) => {
            if (item["الكتاب"] === "القرآن الكريم") {
              const type = item["النوع"];
              const detail = item["التفاصيل"];

              if (type === "مراجعة")
                parseEntry(detail).forEach((item) =>
                  allAyatlist.reviselist.push(item),
                );
              else
                parseEntry(detail).forEach((item) =>
                  allAyatlist.saveList.push(item),
                );
            }
          });
      });
  }
  // ── HIGHLIGHT ────────────────────────────────────────────────────────────────
  function applyHighlight(init = false) {
    if (init) fillAyatList();
    indices.length = 0;
    switch (typeBy) {
      case "all":
        indices.push(...new Set(Object.values(allAyatlist).flat()));
        break;
      case "save":
        indices.push(...new Set(allAyatlist.saveList));
        break;
      case "revise":
        indices.push(...new Set(allAyatlist.reviselist));
        break;
      default:
        indices.length = 0;
    }
    indices.sort((a, b) => a - b);

    let totalQuestions = null;
    let questionNumber = 1;
    let answersResult = 0;
    document.getElementById("randomSelectBtn").onclick = (e) => {
      if (indices.length < 4) {
        swal(
          "تنبيه",
          "عدد الآيات المميزة قليل جدا، لا يمكن عرض السؤال العشوائي.",
          "warning",
        );
        return;
      }

      let randomAyatID = indices[Math.floor(Math.random() * indices.length)];
      while (
        !indices.includes(randomAyatID + 1) ||
        quranData.verseInfo[randomAyatID].surah !==
          quranData.verseInfo[randomAyatID + 1].surah
      ) {
        randomAyatID = indices[Math.floor(Math.random() * indices.length)];
      }

      const row = quran_db.exec(
        `SELECT qi.sura,qa.text
          FROM quran_index qi
          LEFT JOIN quran_ayat qa ON qa.sura = qi.id_sura
          WHERE qa.id IN (${randomAyatID},${randomAyatID + 1},${randomAyatID + 2})`,
      )[0].values;

      const lign_count = quran_db.exec(`SELECT 
      ROUND(SUM(lign_count), 1) AS rounded_total
      FROM quran_ayat
      WHERE id in(${indices})`)[0].values[0][0];

      if (totalQuestions === null) {
        swal("عدد الأسطر لكل سؤال:", {
          content: {
            element: "input",
            attributes: {
              placeholder: 30,
            },
          },
          buttons: [
            {
              text: "إلغاء",
              value: false,
              visible: true,
              className: "",
              closeModal: true,
            },
            "بدء",
          ],
        }).then((value) => {
          if (value !== false && !isNaN(value) && value > 0) {
            totalQuestions = Math.floor(lign_count / value) || 1;
            e.target.dispatchEvent(new Event("click"));
          }
        });
        return;
      }

      if (questionNumber > totalQuestions) {
        swal(`انتهت الأسئلة بنتيجة ${totalQuestions} / ${answersResult}`, "", {
          icon: "info",
        });
        questionNumber = 1;
        answersResult = 0;
        totalQuestions = null;
        return;
      }

      const outerOuterDiv = document.createElement("div");

      // 1. Create the <p> container and its inner button
      const pContainer = document.createElement("p");

      const button = document.createElement("button");
      button.className = "btn btn-primary";
      button.type = "button";
      button.setAttribute("data-bs-toggle", "collapse");
      button.setAttribute("data-bs-target", "#collapseWidthExample");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", "collapseWidthExample");
      button.textContent = "الحل";

      // Append button to the paragraph
      pContainer.appendChild(button);

      // 2. Create the outer <div> wrapper
      const outerDiv = document.createElement("div");
      outerDiv.style.minHeight = "120px";

      // 3. Create the collapse <div> container
      const collapseDiv = document.createElement("div");
      collapseDiv.className = "collapse collapse-horizontal";
      collapseDiv.id = "collapseWidthExample";

      // 4. Create the inner card <div>
      const cardDiv = document.createElement("div");
      cardDiv.className = "card card-body swal-text";
      cardDiv.textContent = `${row[1][1]} [${quranData.verseInfo[randomAyatID + 1].ayah}] ${row[2][1]} [${quranData.verseInfo[randomAyatID + 2].ayah}]`;
      // 5. Assemble the tree structure
      collapseDiv.appendChild(cardDiv);
      outerDiv.appendChild(collapseDiv);

      outerOuterDiv.appendChild(pContainer);
      outerOuterDiv.appendChild(outerDiv);

      swal(
        `${row[0][1]} [${row[0][0]} - ${quranData.verseInfo[randomAyatID].ayah}]`,
        {
          title: `السؤال رقم ${totalQuestions} / ${questionNumber}`,
          content: outerOuterDiv,
          className: "quran-text",
          buttons: {
            finish: {
              className: "swal-button--cancel px-2",
              text: "إنهاء",
              value: false,
            },
            skip: { text: "تخطي", value: "skip", className: "px-2" },
            next: "التالي",
          },
        },
      ).then((value) => {
        switch (value) {
          case "next":
            questionNumber++;
            if (questionNumber > 1) {
              swal("هل الإجابة السابقة كانت صحيحة؟", {
                buttons: {
                  wrong: {
                    text: "خاطئة",
                    value: "wrong",
                    className: "btn btn-danger",
                  },
                  meduim: {
                    text: "متوسطة",
                    value: "meduim",
                    className: "btn btn-primary",
                  },
                  correct: {
                    text: "صحيحة",
                    value: "correct",
                    className: "btn btn-success",
                  },
                },
              }).then((value) => {
                if (value === "correct") answersResult++;
                else if (value === "meduim") answersResult += 0.5;
                e.target.dispatchEvent(new Event("click"));
              });
            }
            break;
          case "skip":
            e.target.dispatchEvent(new Event("click"));
            break;
          default:
            totalQuestions = null;
            questionNumber = 1;
            answersResult = 0;
        }
      });
    };

    buildGrid();
    updateStatus();
  }

  // ── COLORS ───────────────────────────────────────────────────────────────────
  function applyColors() {
    const sqs = gridEl.querySelectorAll(".verse-sq");
    if (!indices.length) {
      sqs.forEach((sq) => {
        sq.style.background = "";
        sq.classList.remove("dimmed");
      });
      return;
    }
    const cmap = new Set();
    indices.forEach((i) => cmap.add(i));
    let open = true;
    const vides = [[]];
    let scroll = false;
    sqs.forEach((sq, index) => {
      const i = +sq.dataset.idx;
      if (cmap.has(i)) {
        if (vides.at(-1).length == 0) {
          open = false;
        } else {
          vides.push([]);
        }

        sq.style.background = "#c9a84c";
        sq.classList.remove("dimmed");

        if (!scroll) {
          sq.scrollIntoView({ behavior: "instant", block: "center" });
          scroll = true;
        }
      } else {
        sq.style.background = "";
        sq.classList.add("dimmed");
        if (!open) {
          vides.at(-1).push(index);
        }
      }
    });
    vides.splice(-1, 1);
    vides.forEach((vide) => {
      if (vide.length > 200) vide.length = 0;
      vide.forEach((sq) => {
        sqs[sq].classList.remove("dimmed");
        sqs[sq].style.background = "#f53e3e";
      });
    });
  }

  // ── STATUS ───────────────────────────────────────────────────────────────────
  function updateStatus() {
    const sr = document.getElementById("status-right");
    if (!indices.length) {
      sr.innerHTML = "لم يتم تحديد آيات";
      return;
    }
    const all = new Set();
    indices.forEach((i) => all.add(i));
    sr.innerHTML = `<span class="status-hi">${all.size}</span> آية مميزة`;
  }

  // ── GROUP-BY ─────────────────────────────────────────────────────────────────
  document.querySelectorAll(".gb-group .btn").forEach((btn) => {
    if (btn.classList.contains("active")) groupBy = btn.dataset.by;
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".gb-group .btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      groupBy = btn.dataset.by;
      if (gridBuilt) buildGrid();
    });
  });
  document.querySelectorAll(".tb-group .btn").forEach((btn) => {
    if (btn.classList.contains("active")) typeBy = btn.dataset.tby;
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".tb-group .btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      typeBy = btn.dataset.tby;
      applyHighlight();
    });
  });

  // ── INIT ─────────────────────────────────────────────────────────────────────
  applyHighlight(true);
}

async function setStatisticsTable(query, tableColumns, buttons = []) {
  const result = project_db.exec(query);

  try {
    if (result.length > 0) {
      const data = result[0];
      const columns = data.columns;
      const values = data.values;

      // Prepare data for DataTables
      const tableData = values.map((row) => {
        const rowData = {};
        columns.forEach((column, index) => {
          rowData[column] = row[index];
        });
        return rowData;
      });

      await initOrReloadDataTable(
        "#statisticsTable",
        tableData,
        tableColumns,
        {
          fixedHeader: true,
          fixedColumns: {
            start: 1,
          },
          columnDefs: [
            { targets: 0, visible: false },
            {
              targets: "no-sort", // Target columns with the 'no-sort' class
              orderable: false,
            },
          ],
          searching: false,
          scrollX: true,
          info: false,
          order: [[columns.length - 1, "asc"]],
          language: {
            search: "بحث",
            emptyTable: "لا توجد بيانات في الجدول.",
          },
          paging: false,
          responsive: true,

          layout: {
            topStart: {
              buttons: [
                ...[
                  {
                    text: '<i class="fa-solid fa-arrows-rotate"></i>',
                    action: async function () {
                      statisticType.dispatchEvent(new Event("change"));
                    },
                  },
                ],
                ...buttons,
              ],
            },
          },
        },
        false,
        true,
      );
      const scrollBody = $("#pills-statistics  div.dt-scroll-body");
      scrollBody.scrollLeft(scrollBody[0].scrollWidth * -1);
    } else {
      console.log("لاتوجد معلومات");
    }
  } catch (error) {
    console.error("Error executing query:", error);
  }
}

const initializeAyatdata = async (db) => {
  db.exec("SELECT * FROM quran_index")[0].values.forEach((row) => {
    quranData.surahs.push({
      number: row[0],
      name: row[1],
      numberOfAyahs: row[2],
    });
  });
  populateSurahDropdown(firstSurahSelect);
  populateSurahDropdown(secondSurahSelect);
};

const populateSurahDropdown = async (selectElement) => {
  quranData.surahs.forEach((surah) => {
    selectElement.appendChild(
      createOption(surah.number, `${surah.name}`, {
        surahNum: surah.number,
      }),
    );
  });
};

const createOption = (value, text, dataset = {}) => {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  for (const key in dataset) {
    option.dataset[key] = dataset[key];
  }
  // option.className = "text-truncate"
  return option;
};

const checkSecondSurahAyahs = (secondSurahNumber) => {
  if (secondSurahNumber) {
    let ll = 1;
    secondAyahSelect.disabled = false;
    secondAyahSelect.innerHTML = "";
    if (
      parseInt(firstSurahSelect.value) === parseInt(secondSurahSelect.value)
    ) {
      ll = parseInt(firstAyahSelect.value) || 1;
      for (let i = ll - 1; i < firstAyahSelect.options.length; i++) {
        const option = firstAyahSelect.options[i];
        const clonedOption = option.cloneNode(true);
        secondAyahSelect.appendChild(clonedOption);
      }
    } else {
      const secondSurahSelectedOption =
        secondSurahSelect.options[secondSurahSelect.selectedIndex];
      const rs = quran_db.exec(
        "SELECT * FROM quran_ayat WHERE sura = " +
          secondSurahSelectedOption.value,
      )[0];
      rs.values.forEach((row) => {
        secondAyahSelect.appendChild(
          createOption(
            row[rs.columns.indexOf("ayah")],
            `${row[rs.columns.indexOf("ayah")]}- ${row[rs.columns.indexOf("text")]}`,
          ),
        );
      });
    }

    secondAyahSelect.lastChild.selected = true;
    secondAyahSelect.dispatchEvent(new Event("change"));
  } else {
    secondAyahSelect.disabled = true;
    secondAyahSelect.innerHTML = "";
    secondAyahSelect.appendChild(createOption("", "--  --"));
  }
};

function setRequirQuantityDetailInput() {
  try {
    requirQuantityDetailInput.value = `${
      firstSurahSelect.options[firstSurahSelect.selectedIndex].text
    }#-#${firstAyahSelect.options[firstAyahSelect.selectedIndex].value}#إلى#${
      secondSurahSelect.options[secondSurahSelect.selectedIndex].text
    }#-#${secondAyahSelect.options[secondAyahSelect.selectedIndex].value}`;
    setRequirEvalInput();
  } catch (err) {
    requirQuantityDetailInput.value = "";
  }
}

firstSurahSelect.onchange = async function () {
  const firstSurahNumber = parseInt(this.value);

  if (firstSurahNumber) {
    firstAyahSelect.disabled = false;
    firstAyahSelect.innerHTML = "";

    const rs = quran_db.exec(
      "SELECT * FROM quran_ayat WHERE sura = " + this.value,
    )[0];
    rs.values.forEach((row) => {
      firstAyahSelect.appendChild(
        createOption(
          row[rs.columns.indexOf("ayah")],
          `${row[rs.columns.indexOf("ayah")]}- ${row[rs.columns.indexOf("text")]}`,
        ),
      );
    });

    secondSurahSelect.disabled = false;
    secondSurahSelect.value = firstSurahNumber;
    quranData.surahs.forEach((surah) => {
      if (surah.number < firstSurahNumber) {
        secondSurahSelect.querySelector(
          'option[value="' + surah.number + '"]',
        ).style.display = "none";
      } else {
        secondSurahSelect.querySelector(
          'option[value="' + surah.number + '"]',
        ).style.display = "block";
      }
    });
    secondSurahSelect.dispatchEvent(new Event("change"));
  } else {
    firstAyahSelect.disabled = true;
    firstAyahSelect.innerHTML = "";
    firstAyahSelect.appendChild(createOption("", "--  --"));

    secondSurahSelect.disabled = true;
    secondSurahSelect.querySelector("option").style.display = "none";

    secondAyahSelect.disabled = true;
    secondAyahSelect.innerHTML = "";
    secondAyahSelect.appendChild(createOption("", "--  --"));
  }
};

secondSurahSelect.onchange = async function () {
  checkSecondSurahAyahs(parseInt(this.value));
  setRequirQuantityDetailInput();
};

firstAyahSelect.onchange = async function () {
  checkSecondSurahAyahs(parseInt(this.value));
  setRequirQuantityDetailInput();
};

secondAyahSelect.onchange = async function () {
  if (
    !firstSurahSelect.value ||
    !firstAyahSelect.value ||
    !secondSurahSelect.value ||
    !secondAyahSelect.value
  ) {
    requirQuantityInput.value = "";
    return;
  }
  const query = generatelignCount(
    getAyahDifference(
      firstSurahSelect.options[firstSurahSelect.selectedIndex].dataset.surahNum,
      firstAyahSelect.options[firstAyahSelect.selectedIndex].value,
      secondSurahSelect.options[secondSurahSelect.selectedIndex].dataset
        .surahNum,
      secondAyahSelect.options[secondAyahSelect.selectedIndex].value,
    ),
  );
  const results = quran_db.exec(query);
  if (!results || !results.length || !results[0].values.length) {
    requirQuantityInput.value = "";
    return;
  }
  const totalLines = results[0].values[0][0];
  requirQuantityInput.value = totalLines;
  setRequirQuantityDetailInput();
};

// // Function to get the difference in ayahs between two surahs
const getAyahDifference = (surahNum1, ayahNum1, surahNum2, ayahNum2) => {
  const surah1 = quranData.surahs.find((s) => s.number === Number(surahNum1));
  const surah2 = quranData.surahs.find((s) => s.number === Number(surahNum2));

  if (!surah1 || !surah2) {
    throw new Error("One or both surahs not found");
  }

  // Generate the full ayah ranges for both surahs
  let result = "";
  if (surah1 === surah2) {
    result = [
      {
        number: surah1.number,
        ayah: generateAyahRange(ayahNum1, ayahNum2),
      },
    ];
  } else {
    result = [
      {
        number: surah1.number,
        ayah: generateAyahRange(ayahNum1, surah1.numberOfAyahs),
      },
    ];

    if (surah2.number - surah1.number > 1) {
      for (let i = surah1.number + 1; i <= surah2.number - 1; i++) {
        result.push({
          number: i,
          ayah: generateAyahRange(),
        });
      }
    }

    result.push({
      number: surah2.number,
      ayah: generateAyahRange(1, ayahNum2),
    });
  }

  // Include all surahs between them if they're not consecutive
  const start = Math.min(surah1.number, surah2.number);
  const end = Math.max(surah1.number, surah2.number);

  for (let i = start + 1; i < end; i++) {
    const betweenSurah = quranData.surahs.find((s) => s.number === i);
    if (betweenSurah) {
      result.slice(result.length - 1, 0, {
        number: betweenSurah.number,
        ayah: generateAyahRange(1, betweenSurah.numberOfAyahs),
      });
    }
  }

  return result;
};

const generateAyahRange = (start, end) => {
  if (!end && !start) return "";
  return `${start}-${end}`;
};

const generatelignCount = (ranges) => {
  const conditions = ranges
    .map((range) => {
      if (range.ayah) {
        const [start, end] = range.ayah.split("-").map(Number);
        return `(sura = ${range.number} AND ayah BETWEEN ${start} AND ${end})`;
      } else {
        return `(sura = ${range.number} AND ayah)`;
      }
    })
    .join(" OR\n  ");

  return `
    SELECT 
      ROUND(SUM(lign_count), 1) AS rounded_total
    FROM quran_ayat
    WHERE ${conditions};
  `;
};

function deleteTableRow(tableSelector, columnName, columnValue) {
  const table = $(tableSelector).DataTable();
  table.rows().every(function () {
    var rowData = this.data();
    if (rowData[columnName] === columnValue) {
      this.remove();
    }
  });
  table.draw();
}

function CreateOnClickUndo(button, actionFunction, removeBtn = false) {
  button.setAttribute("data-count", "");
  const buttonClassName = button.className;
  const buttonText = button.innerHTML;

  let countdownInterval;
  let actionTimeout;
  const delaySeconds = 3;

  button.onclick = function handleButtonClick(e) {
    const currentState = button.classList.contains("UndoCountdown")
      ? "UndoCountdown"
      : "initial";

    switch (currentState) {
      case "initial":
        // Clear any existing timers
        clearInterval(countdownInterval);
        clearTimeout(actionTimeout);

        // Set visual state
        button.className = buttonClassName + " UndoCountdown";
        button.style.backgroundColor = "#fbbc05";
        // button.style.paddingRight = '50px';
        button.textContent = "تراجع";
        button.dataset.count = delaySeconds;

        // Start countdown display
        let secondsRemaining = delaySeconds;
        countdownInterval = setInterval(() => {
          secondsRemaining--;
          button.dataset.count = secondsRemaining;

          if (secondsRemaining <= 0) {
            clearInterval(countdownInterval);
            // Don't execute here - the timeout will handle it
          }
        }, 1000);

        // Set action timer
        actionTimeout = setTimeout(() => {
          clearInterval(countdownInterval);
          if (removeBtn) {
            button.remove();
          } else {
            button.className = buttonClassName;
            button.style.removeProperty("background-color");
            button.innerHTML = buttonText;
            button.dataset.count = "";
          }
          actionFunction(e);
        }, delaySeconds * 1000);
        break;
      case "UndoCountdown":
        // Clear all timers
        clearInterval(countdownInterval);
        clearTimeout(actionTimeout);

        // Reset visual state
        button.className = buttonClassName;
        button.style.removeProperty("background-color");
        button.innerHTML = buttonText;
        button.dataset.count = "";
        break;
    }
  };
}

// Function to count lines in a given text
// function countLines(text) {
//   const ctx = document.createElement("canvas").getContext("2d");
//   ctx.font = "22.4px Arial";
//   ctx.direction = "rtl";
//   return ctx.measureText(text).width / (10 * 37.8);
// }

// --- Event Listeners ---
document.addEventListener("DOMContentLoaded", function () {
  // Create New DB Buttons
  const createNewDBBtn1 = document.getElementById("createNewDBBtn1");
  if (createNewDBBtn1) {
    createNewDBBtn1.onclick = createNewDB;
  }

  const createNewDBBtn2 = document.getElementById("createNewDBBtn2");
  if (createNewDBBtn2) {
    createNewDBBtn2.onclick = createNewDB;
  }

  // Day Date Icon
  const dayDateIcon = document.getElementById("dayDateIcon");
  if (dayDateIcon) {
    dayDateIcon.onclick = function () {
      dayDateInput._flatpickr.setDate(
        new Date().toISOString().slice(0, 10),
        true,
      );
    };
  }

  addNewDayBtn.onclick = () => {
    showAppointmentTimePicker();
  };

  // Goal Button (Evaluation Ladder)
  const goalBtn = document.getElementById("goal");
  if (goalBtn) {
    goalBtn.onclick = function () {
      document.getElementById("list-retard-list").click();
    };
  }

  // Update Eval Ladder Button
  const updateEvalLadderBtn = document.getElementById("updateEvalLadderBtn");
  if (updateEvalLadderBtn) {
    updateEvalLadderBtn.onclick = updateEvalLadder;
  }

  // Add Eval Ladder Buttons
  const addEvalLadderBehaviorBtn = document.getElementById(
    "addEvalLadderBehaviorBtn",
  );
  if (addEvalLadderBehaviorBtn) {
    addEvalLadderBehaviorBtn.onclick = function () {
      addEvalLadder("behavior");
    };
  }

  const addEvalLadderClothingBtn = document.getElementById(
    "addEvalLadderClothingBtn",
  );
  if (addEvalLadderClothingBtn) {
    addEvalLadderClothingBtn.onclick = function () {
      addEvalLadder("clothing");
    };
  }

  const addEvalLadderHaircutBtn = document.getElementById(
    "addEvalLadderHaircutBtn",
  );
  if (addEvalLadderHaircutBtn) {
    addEvalLadderHaircutBtn.onclick = function () {
      addEvalLadder("haircut");
    };
  }

  // Init Bullentin Configs Button
  const initBullentinConfigsBtn = document.getElementById(
    "initBullentinConfigsBtn",
  );
  if (initBullentinConfigsBtn) {
    initBullentinConfigsBtn.onclick = initBullentinConfigs;
  }

  // Resume Pages Check
  if (resumePagesCheck) {
    resumePagesCheck.onchange = function () {
      localStorage.setItem("bulletinResumPage", this.checked);
    };
  }

  // Signature Check
  if (signatureCheck) {
    signatureCheck.onchange = function () {
      localStorage.setItem("bulletinSignature", this.checked);
    };
  }

  // Show Tab Buttons
  const showTabHomeBtn = document.getElementById("showTabHomeBtn");
  if (showTabHomeBtn) {
    showTabHomeBtn.onclick = function () {
      showTab("pills-home");
    };
  }

  const showTabStudentsBtn = document.getElementById("showTabStudentsBtn");
  if (showTabStudentsBtn) {
    showTabStudentsBtn.onclick = function () {
      showTab("pills-students");
    };
  }

  const showTabNewDayBtn = document.getElementById("showTabNewDayBtn");
  if (showTabNewDayBtn) {
    showTabNewDayBtn.onclick = function () {
      showTab("pills-new_day");
    };
  }

  const showTabStatisticsBtn = document.getElementById("showTabStatisticsBtn");
  if (showTabStatisticsBtn) {
    showTabStatisticsBtn.onclick = function () {
      showTab("pills-statistics");
    };
  }

  const showTabPreferencesBtn = document.getElementById(
    "showTabPreferencesBtn",
  );
  if (showTabPreferencesBtn) {
    showTabPreferencesBtn.onclick = function () {
      showTab("pills-preferences");
    };
  }

  // Minimize Modal Button
  if (minimizeModalBtn) {
    minimizeModalBtn.onclick = async function () {
      showMaximizeModalBtn();

      minimizeBag["justifiedAbsenceInputDisabled"] =
        document.getElementById("JustifiedAbsence").disabled;
      minimizeBag["attendance"] = getAttendanceInputValue();
      if (!isTalkinClassroom) {
        minimizeBag["retard"] = retardInput.value;
        minimizeBag["behavior"] = behaviorInput.value;
        minimizeBag["haircut"] = haircutInput.value;
        minimizeBag["clothing"] = clothingInput.value;
        minimizeBag["prayer"] = prayerInput.value;
        minimizeBag["addedPoints"] = addedPointsInput.value;
      }
      minimizeBag["preRequirementsList"] = buildRequirList();
      minimizeBag["requirType"] = requirTypeInput.value;
      minimizeBag["requirBook"] = requirBookInput.value;
      if (requirBookInput.value == "القرآن الكريم") {
        minimizeBag["firstSurah"] = firstSurahSelect.value;
        minimizeBag["firstAyah"] = firstAyahSelect.value;
        minimizeBag["secondSurah"] = secondSurahSelect.value;
        minimizeBag["secondAyah"] = secondAyahSelect.value;
      } else {
        minimizeBag["requirQuantityDetail"] = requirQuantityDetailInput.value;
        minimizeBag["requirQuantity"] = requirQuantityInput.value;
      }
      minimizeBag["errors"] = saveStateErrorsInput.value;
      minimizeBag["alerts"] = saveStateAlertsInput.value;
      minimizeBag["requirRepit"] = requirRepitInput.value;
      minimizeBag["teacher"] = requirTeacherInput.value;
    };
  }
  const closeDaStudentModalBtn = document.getElementById(
    "closeDaStudentModalBtn",
  );
  const closeDaStudentModalBtn2 = document.getElementById(
    "closeDaStudentModalBtn2",
  );
  if (closeDaStudentModalBtn) {
    closeDaStudentModalBtn.onclick = async function () {
      if (minimizeModalBtn.disabled) {
        showMaximizeModalBtn();
      } else studentDayModal.hide();
    };
  }
  if (closeDaStudentModalBtn2) {
    closeDaStudentModalBtn2.onclick = async function () {
      if (minimizeModalBtn.disabled) {
        showMaximizeModalBtn();
      } else studentDayModal.hide();
    };
  }

  // Save And Close Button
  const saveAndCloseBtn = document.getElementById("saveAndCloseBtn");
  if (saveAndCloseBtn) {
    saveAndCloseBtn.onclick = function () {
      studentDayFormSubmitBtn.dispatchEvent(new Event("click"));
      if (minimizeModalBtn.disabled) {
        showMaximizeModalBtn();
      } else studentDayModal.hide();
    };
  }

  // Time Adjustment Buttons
  const adjustTimePlus15Btn = document.getElementById("adjustTimePlus15Btn");
  if (adjustTimePlus15Btn) {
    adjustTimePlus15Btn.onclick = function () {
      adjustApointementTimeMinutes(15);
    };
  }

  const setTimeNowBtn = document.getElementById("setTimeNowBtn");
  if (setTimeNowBtn) {
    setTimeNowBtn.addEventListener("click", setAppointementTimeToNow);
  }

  const adjustTimeMinus15Btn = document.getElementById("adjustTimeMinus15Btn");
  if (adjustTimeMinus15Btn) {
    adjustTimeMinus15Btn.addEventListener("click", function () {
      adjustApointementTimeMinutes(-15);
    });
  }

  // Attendance Radio Buttons
  const attendanceRadios = document.querySelectorAll(
    'input[name="attendance"]',
  );
  attendanceRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      onChangeAttendanceInputState(this);
      studentDayFormSubmitBtn.disabled = false;
      studentDayFormSubmitBtn.nextElementSibling.disabled = false;
    });
  });
});

function convertToListView() {
  const table = document.getElementById("requirementsTable");
  const tbody = table.querySelector("tbody");
  const rows = tbody.querySelectorAll("tr");
  const requirListViewContainer = document.getElementById("requirListView");

  if (rows.length === 0) {
    requirListViewContainer.innerHTML =
      "<div class='text-center text-muted'>لا يوجد مطلوبات لهذا اليوم.</div>";
    return;
  }
  requirListViewContainer.innerHTML = "";

  rows.forEach((row, index) => {
    const cells = row.querySelectorAll("td");

    // Extract data from cells
    const book = cells[0]?.innerText || "";
    const type = cells[1]?.innerText || "";
    const amount = cells[2]?.innerText || "";
    const details = cells[3]?.innerHTML || cells[3]?.innerText || "";
    const rating = cells[4]?.innerText || "";
    const errors = cells[5]?.innerText || "";
    const alerts = cells[6]?.innerText || "";
    const average = cells[7]?.innerText || "";
    const teacher = cells[8]?.innerText || "";
    const repeat = cells[9]?.innerText || "";
    const isSecondDay = JSON.parse(cells[11]?.innerText || "false");

    // Get button HTML and preserve functionality
    const buttonsDiv = cells[10]?.querySelector(".btn-group");
    let buttonsHTML = "";
    if (buttonsDiv && isSecondDay === studentsDayInfos.secondDayIsWorkingDay) {
      buttonsHTML = buttonsDiv.cloneNode(true).outerHTML;
    }

    // Create card
    const card = document.createElement("div");
    card.className = "requirement-card";
    card.innerHTML = `
                <div class="requirement-card-header">
                    <span class="book-title">${book} - ${type}</span>
                    <div class="card-actions">
                        ${buttonsHTML || ""}
                    </div>
                </div>
                <div class="full-details text-center">${parseRequirment(details, book)}</div>
                <div class="details-grid">
                    <div class="detail-item">
                        <span class="detail-label">المقدار:</span>
                        <span class="detail-value">${amount} <small style="font-size: .7em;">سطر</small></span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label"> على:</span>
                        <span class="detail-value" style="font-size:.9em;white-space:nowrap">${teacher}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">الأخطاء:</span>
                        <span class="detail-value">${errors == 0 ? "بدون" : errors}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">التنبيهات:</span>
                        <span class="detail-value">${alerts == 0 ? "بدون" : alerts}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">الإعادة:</span>
                        <span class="detail-value">${repeat == 0 ? "بدون" : repeat}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">التقدير:</span>
                        <span class="detail-value highlight">${rating}/10</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">الملاحظة:</span>
                        <span class="detail-value highlight" style="font-size:.9em">${formatEval(rating)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">النتيجة:</span>
                        <span class="detail-value highlight" style="color:limegreen">${average}</span>
                    </div>
                    
                </div>
            `;

    // Re-attach event listeners to buttons in the card
    const editBtn = card.querySelector(".btn-success");
    if (editBtn) {
      const originalEditBtn = buttonsDiv?.querySelector(".btn-success");
      if (originalEditBtn) {
        editBtn.onclick = () =>
          originalEditBtn.dispatchEvent(new Event("click"));
      }
    }

    const deleteBtn = card.querySelector(".btn-danger");
    if (deleteBtn) {
      const originalDeleteBtn = buttonsDiv?.querySelector(".btn-danger");
      if (originalDeleteBtn) {
        deleteBtn.onclick = () =>
          originalDeleteBtn.dispatchEvent(new Event("click"));
      }
    }

    requirListViewContainer.appendChild(card);
  });
}

const observer = new MutationObserver(function (mutations) {
  mutations.forEach(function (mutation) {
    if (
      studentDayModal._isShown &&
      (mutation.type === "childList" || mutation.type === "subtree")
    ) {
      convertToListView();
    }
  });
});

// Start observing the table body for changes
const tableBody = document.querySelector("#requirementsTable tbody");
if (tableBody) {
  observer.observe(tableBody, { childList: true, subtree: true });
}
