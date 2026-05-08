const editableFields = [
  "tagline",
  "headline",
  "intro",
  "philosophy",
  "values",
  "recognition",
  "studentSuccess",
  "leadership",
  "interactiveLessons",
  "schoolPrograms",
  "research",
  "education",
  "certifications",
  "experience"
];

const storageKey = "teacherPortfolioDraft";
const filesKey = "teacherPortfolioFiles";
const form = document.querySelector("#portfolioForm");
const fileList = document.querySelector("#fileList");
const fileInput = document.querySelector("#portfolioFileInput");
const fileTitleInput = document.querySelector("#fileTitleInput");
const fileDescriptionInput = document.querySelector("#fileDescriptionInput");
const addFileButton = document.querySelector("#addFileButton");
const resetButton = document.querySelector("#resetButton");

function getSavedDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function getSavedFiles() {
  try {
    return JSON.parse(localStorage.getItem(filesKey)) || [];
  } catch {
    return [];
  }
}

function writeText(target, value) {
  const element = document.querySelector(`[data-edit-target="${target}"]`);
  if (element && value) {
    element.textContent = value;
  }
}

function applyDraft(draft) {
  editableFields.forEach((field) => {
    writeText(field, draft[field]);

    const input = document.querySelector(`[name="${field}"]`);
    const target = document.querySelector(`[data-edit-target="${field}"]`);

    if (input && target) {
      input.value = draft[field] || target.textContent.trim();
    }
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[char];
  });
}

function renderFiles(files) {
  fileList.innerHTML = "";

  if (!files.length) {
    fileList.innerHTML = "<p>No files added yet.</p>";
    return;
  }

  files.forEach((file, index) => {
    const item = document.createElement("article");
    item.className = "file-item";

    const preview = file.type.startsWith("image/")
      ? `<img src="${file.dataUrl}" alt="${escapeHtml(file.title)}" />`
      : `<a href="${file.dataUrl}" download="${escapeHtml(file.name)}">Download attached file</a>`;

    item.innerHTML = `
      ${preview}
      <div>
        <h4>${escapeHtml(file.title)}</h4>
        <p>${escapeHtml(file.description)}</p>
        <small>${escapeHtml(file.name)}</small>
      </div>
      <button type="button" data-remove-file="${index}" aria-label="Remove ${escapeHtml(file.title)}">Remove</button>
    `;

    fileList.appendChild(item);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const draft = {};
  editableFields.forEach((field) => {
    const input = document.querySelector(`[name="${field}"]`);
    draft[field] = input.value.trim();
  });

  localStorage.setItem(storageKey, JSON.stringify(draft));
  applyDraft(draft);
});

addFileButton.addEventListener("click", () => {
  const selectedFile = fileInput.files[0];

  if (!selectedFile) {
    fileInput.focus();
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    const files = getSavedFiles();
    const fallbackTitle = selectedFile.name.replace(/\.[^/.]+$/, "");

    files.push({
      title: fileTitleInput.value.trim() || fallbackTitle,
      description: fileDescriptionInput.value.trim() || "Supporting portfolio file.",
      name: selectedFile.name,
      type: selectedFile.type || "application/octet-stream",
      dataUrl: reader.result
    });

    localStorage.setItem(filesKey, JSON.stringify(files));
    renderFiles(files);

    fileInput.value = "";
    fileTitleInput.value = "";
    fileDescriptionInput.value = "";
  });

  reader.readAsDataURL(selectedFile);
});

fileList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-file]");
  if (!button) {
    return;
  }

  const files = getSavedFiles();
  files.splice(Number(button.dataset.removeFile), 1);
  localStorage.setItem(filesKey, JSON.stringify(files));
  renderFiles(files);
});

resetButton.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  localStorage.removeItem(filesKey);
  window.location.reload();
});

applyDraft(getSavedDraft());
renderFiles(getSavedFiles());
