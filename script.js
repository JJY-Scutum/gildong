const STORAGE_KEY = "gildong-diaries";
const SETTINGS_KEY = "gildong-settings";

const MIN_FONT = 14;
const MAX_FONT = 22;
const FONT_STEP = 1;

let selectedDiaryId = null;

// DOM 요소
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".section");
const diaryForm = document.getElementById("diary-form");
const diaryList = document.getElementById("diary-list");
const listEmpty = document.getElementById("list-empty");
const diaryDetail = document.getElementById("diary-detail");
const detailTitle = document.getElementById("detail-title");
const detailDate = document.getElementById("detail-date");
const detailContent = document.getElementById("detail-content");
const detailClose = document.getElementById("detail-close");
const detailDelete = document.getElementById("detail-delete");
const diaryCount = document.getElementById("diary-count");
const darkModeToggle = document.getElementById("dark-mode-toggle");
const fontDecrease = document.getElementById("font-decrease");
const fontIncrease = document.getElementById("font-increase");
const diaryDateInput = document.getElementById("diary-date");

// 초기화
function init() {
  loadSettings();
  setTodayDate();
  renderDiaryList();
  updateDiaryCount();
  setupEventListeners();
}

function setupEventListeners() {
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showSection(link.dataset.section);
    });
  });

  diaryForm.addEventListener("submit", handleSaveDiary);
  detailClose.addEventListener("click", hideDetail);
  detailDelete.addEventListener("click", handleDeleteDiary);
  darkModeToggle.addEventListener("click", toggleDarkMode);
  fontDecrease.addEventListener("click", () => changeFontSize(-FONT_STEP));
  fontIncrease.addEventListener("click", () => changeFontSize(FONT_STEP));
}

// 섹션 전환
function showSection(sectionId) {
  sections.forEach((section) => {
    section.classList.toggle("section-active", section.id === sectionId);
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.section === sectionId);
  });

  if (sectionId !== "list") {
    hideDetail();
  }
}

// localStorage - 일기
function getDiaries() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveDiaries(diaries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(diaries));
}

function handleSaveDiary(e) {
  e.preventDefault();

  const title = document.getElementById("diary-title").value.trim();
  const date = document.getElementById("diary-date").value;
  const content = document.getElementById("diary-content").value.trim();

  if (!title || !date || !content) return;

  const diaries = getDiaries();
  const newDiary = {
    id: Date.now().toString(),
    title,
    date,
    content,
    createdAt: new Date().toISOString(),
  };

  diaries.unshift(newDiary);
  saveDiaries(diaries);

  diaryForm.reset();
  setTodayDate();
  renderDiaryList();
  updateDiaryCount();

  alert("일기가 저장되었습니다!");
  showSection("list");
}

function handleDeleteDiary() {
  if (!selectedDiaryId) return;

  if (!confirm("이 일기를 삭제하시겠습니까?")) return;

  const diaries = getDiaries().filter((d) => d.id !== selectedDiaryId);
  saveDiaries(diaries);

  hideDetail();
  renderDiaryList();
  updateDiaryCount();
}

function renderDiaryList() {
  const diaries = getDiaries();

  diaryList.innerHTML = "";
  listEmpty.style.display = diaries.length === 0 ? "block" : "none";

  diaries.forEach((diary) => {
    const li = document.createElement("li");
    li.className = "diary-list-item";
    li.innerHTML = `
      <div class="item-title">${escapeHtml(diary.title)}</div>
      <div class="item-date">${formatDate(diary.date)}</div>
    `;
    li.addEventListener("click", () => showDetail(diary.id));
    diaryList.appendChild(li);
  });
}

function showDetail(id) {
  const diary = getDiaries().find((d) => d.id === id);
  if (!diary) return;

  selectedDiaryId = id;
  detailTitle.textContent = diary.title;
  detailDate.textContent = formatDate(diary.date);
  detailContent.textContent = diary.content;
  diaryDetail.classList.remove("hidden");
}

function hideDetail() {
  selectedDiaryId = null;
  diaryDetail.classList.add("hidden");
}

function updateDiaryCount() {
  diaryCount.textContent = getDiaries().length;
}

// 설정 (다크모드, 폰트)
function getSettings() {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : { darkMode: false, fontSize: 16 };
  } catch {
    return { darkMode: false, fontSize: 16 };
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function loadSettings() {
  const settings = getSettings();

  if (settings.darkMode) {
    document.body.classList.add("dark-mode");
    darkModeToggle.textContent = "☀️";
  }

  applyFontSize(settings.fontSize);
}

function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark-mode");
  darkModeToggle.textContent = isDark ? "☀️" : "🌙";

  const settings = getSettings();
  settings.darkMode = isDark;
  saveSettings(settings);
}

function changeFontSize(delta) {
  const settings = getSettings();
  const newSize = Math.min(MAX_FONT, Math.max(MIN_FONT, settings.fontSize + delta));
  settings.fontSize = newSize;
  saveSettings(settings);
  applyFontSize(newSize);
}

function applyFontSize(size) {
  document.documentElement.style.setProperty("--font-size", `${size}px`);
}

// 유틸
function setTodayDate() {
  const today = new Date().toISOString().split("T")[0];
  diaryDateInput.value = today;
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const day = weekdays[date.getDay()];
  return `${y}년 ${m}월 ${d}일 (${day})`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

init();
