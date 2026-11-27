const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const micButton = document.getElementById("micButton");
const voiceToggle = document.getElementById("voiceToggle");
const languageButton = document.getElementById("languageButton");
const languageLabel = document.getElementById("languageLabel");
const newChatButton = document.getElementById("newChat");
const welcomeEl = document.getElementById("welcome");
const mobileMenu = document.getElementById("mobileMenu");
const sidebar = document.querySelector(".sidebar");
const attachButton = document.getElementById("attachButton");
const fileInput = document.getElementById("fileInput");
const attachmentList = document.getElementById("attachmentList");

let language = "ky";
let voiceEnabled = true;
let isListening = false;
const selectedFiles = [];

const translation = {
  ky: {
    placeholder: "Марстан сураңыз...",
    welcomeTitle: "Салам! Мен Марс мен.",
    welcomeText: "Кыргызча же орусча жазып, суроо берсең болот.",
    online: "Жүйө онлайн",
    listening: "Угуу...",
  },
  ru: {
    placeholder: "Спросите Марс...",
    welcomeTitle: "Привет! Я Марс.",
    welcomeText: "Напишите по-кыргызски или по-русски — я помогу.",
    online: "Система онлайн",
    listening: "Слушаю...",
  }
};

function isRussian(text) {
  const kyrgyzLetters = /[ңөү]/i;
  if (kyrgyzLetters.test(text)) return false;
  const cyrillic = (text.match(/[а-яё]/gi) || []).length;
  return cyrillic > 0;
}

function getReply(text) {
  const q = text.toLowerCase();
  const ru = isRussian(text);

  if (/салам|привет|здравствуй|hello|hi/.test(q)) {
    return ru
      ? "Привет! Чем могу помочь сегодня?"
      : "Салам! Сурооңузду жоопко даярмын.";
  }
  if (/өзүң|о себе|кто ты|сен ким|ты кто/.test(q)) {
    return ru
      ? "Я Марс — двуязычный помощник для общения на русском и кыргызском. Пока я использую встроенные ответы, но могу вести простой разговор."
      : "Мен Марсмын — кыргызча жана орусча түшүнүүгө жана сүйлөөгө жардам берген искусственный интеллект жардамчы. Азырынча жөнөкөй жооп берм, мүмкүн болушунча жардамдашыбыз.";
  }
  if (/эмне кыл|что.*уметь|могу ли|кандай жардам|что ты/.test(q)) {
    return ru
      ? "Я могу объяснять простые темы, помогать с переводом, поддерживать разговор, давать идеи и отвечать на вопросы. Аудио-поддержка работает в браузерах с распознаванием речи."
      : "Мен суроолорго жооп берип, текст которууга, идея берүүгө жана жөнөкөй темаларда түшүндүрүүгө жардам бере алам.";
  }
  if (/суроо|пример|мисал/.test(q)) {
    return ru
      ? "Например:\n• Объясни правила современной кыргызской грамматики\n• Переведи фразу с русского на кыргызский\n• Помоги составить краткий план урока"
      : "Мисалы:\n• Кыргызстандын борбору кайсы?\n• Мени кыргызча сүйлөөгө үйрөт\n• Бул сөздү орусчага котор";
  }
  if (/котор|перевод|translate/.test(q)) {
    return ru
      ? "Напиши фразу и язык перевода, например: «Переведи на кыргызский: Доброе утро». Затем я дам вариант перевода."
      : "Кайсы фразаны кайрадан которкуңуз келет? «Салам» деген сөздү орусчага которгондай айтып бериңиз.";
  }
  if (/үйрөн|учить|сүйлөш/.test(q)) {
    return ru
      ? "Давайте практиковаться. Ответьте по-кыргызски: «Мен кечээ алма сатып алдым». Я помогу исправить текст."
      : "Жөнөкөй сүйлөшө баштайлы. Кыргызча айтып көр: «Менин атым — ...». Ошондон кийин үнүңүздү да колдонсоңуз болот.";
  }
  if (/жакшы|спасибо|рахмат|рахм/.test(q)) {
    return ru ? "Пожалуйста! Рад был помочь." : "Ар дайым көмөктөшүүгө даярмын!";
  }

  return ru
    ? "Понятно. Уточните, пожалуйста, что именно вам нужно: объяснение, перевод или помощь с текстом."
    : "Түшүндүм. Темаңызды бир аз кеңирээк айтып бериңиз: түшүндүрүү, котормо же текст түзүү керекпи?";
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function fileExtension(file) {
  return file.name.includes(".")
    ? file.name.split(".").pop().slice(0, 4)
    : "файл";
}

function renderAttachmentList() {
  attachmentList.replaceChildren();
  attachmentList.hidden = selectedFiles.length === 0;

  selectedFiles.forEach((item, index) => {
    const chip = document.createElement("div");
    chip.className = "attachment-chip";

    if (item.file.type.startsWith("image/")) {
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = item.file.name;
      chip.appendChild(image);
    } else {
      const icon = document.createElement("div");
      icon.className = "file-icon";
      icon.textContent = fileExtension(item.file);
      chip.appendChild(icon);
    }

    const info = document.createElement("div");
    info.className = "attachment-info";
    const name = document.createElement("span");
    name.className = "attachment-name";
    name.textContent = item.file.name;
    const size = document.createElement("span");
    size.className = "attachment-size";
    size.textContent = formatFileSize(item.file.size);
    info.append(name, size);

    const remove = document.createElement("button");
    remove.className = "remove-attachment";
    remove.type = "button";
    remove.setAttribute("aria-label", "Файлды алып салуу");
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      URL.revokeObjectURL(item.url);
      selectedFiles.splice(index, 1);
      renderAttachmentList();
    });

    chip.append(info, remove);
    attachmentList.appendChild(chip);
  });
}

function addMessage(text, role, attachments = []) {
  if (welcomeEl) welcomeEl.remove();

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "M";
    row.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";

  if (attachments.length) {
    const preview = document.createElement("div");
    preview.className = "sent-attachments";
    attachments.forEach((item) => {
      if (item.file.type.startsWith("image/")) {
        const image = document.createElement("img");
        image.src = item.url;
        image.alt = item.file.name;
        preview.appendChild(image);
      } else {
        const file = document.createElement("div");
        file.className = "sent-file";
        file.textContent = `${item.file.name} · ${formatFileSize(item.file.size)}`;
        preview.appendChild(file);
      }
    });
    bubble.appendChild(preview);
  }
  if (text) bubble.append(document.createTextNode(text));
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  scrollToBottom();
  return bubble;
}

function speak(text) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = isRussian(text) ? "ru-RU" : "ky-KG";
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

function sendMessage() {
  const text = inputEl.value.trim();
  if (!text && selectedFiles.length === 0) return;

  const attachments = selectedFiles.splice(0);
  addMessage(text, "user", attachments);
  inputEl.value = "";
  inputEl.style.height = "38px";
  renderAttachmentList();

  const typing = addMessage("Жазып жатат", "assistant");
  typing.classList.add("typing");

  setTimeout(() => {
    const reply = text ? getReply(text) : (language === "ru"
      ? "Файлы получены. Я могу принять изображения и документы и перейти к разбору их содержимого."
      : "Файлдар кабыл алынды. Сүрөттөрдү жана документтерди көрүүгө жана мазмуну менен иштөөгө даярмын.");
    typing.classList.remove("typing");
    typing.textContent = reply;
    document.getElementById("chatTitle").textContent =
      text.length > 28 ? text.slice(0, 28) + "…" : text;
    scrollToBottom();
    speak(reply);
  }, 550);
}

sendButton.addEventListener("click", sendMessage);
attachButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  Array.from(fileInput.files).forEach((file) => {
    selectedFiles.push({
      file,
      url: URL.createObjectURL(file)
    });
  });
  fileInput.value = "";
  renderAttachmentList();
});
document.querySelector(".composer").addEventListener("dragover", (event) => {
  event.preventDefault();
  event.currentTarget.style.borderColor = "#247a55";
});
document.querySelector(".composer").addEventListener("dragleave", (event) => {
  event.currentTarget.style.borderColor = "";
});
document.querySelector(".composer").addEventListener("drop", (event) => {
  event.preventDefault();
  event.currentTarget.style.borderColor = "";
  Array.from(event.dataTransfer.files).forEach((file) => {
    selectedFiles.push({
      file,
      url: URL.createObjectURL(file)
    });
  });
  renderAttachmentList();
});
inputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
inputEl.addEventListener("input", () => {
  inputEl.style.height = "38px";
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + "px";
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    inputEl.value = button.dataset.prompt;
    sendMessage();
  });
});

voiceToggle.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;
  voiceToggle.classList.toggle("active", voiceEnabled);
  if (!voiceEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
});

languageButton.addEventListener("click", () => {
  language = language === "ky" ? "ru" : "ky";
  const text = translation[language];
  languageLabel.textContent = language === "ky" ? "Кыргызча" : "Русский";
  document.documentElement.lang = language;
  inputEl.placeholder = text.placeholder;
  document.getElementById("welcomeTitle").textContent = text.welcomeTitle;
  document.getElementById("welcomeText").textContent = text.welcomeText;
});

newChatButton.addEventListener("click", () => {
  messagesEl.querySelectorAll(".message-row").forEach((row) => row.remove());
  document.getElementById("chatTitle").textContent =
    language === "ky" ? "Жаңы сүйлөшүү" : "Новый разговор";
  if (!welcomeEl.isConnected) location.reload();
});

mobileMenu.addEventListener("click", () => sidebar.classList.toggle("open"));

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  micButton.addEventListener("click", () => {
    if (isListening) {
      recognition.stop();
      return;
    }
    recognition.lang = language === "ky" ? "ky-KG" : "ru-RU";
    recognition.start();
  });

  recognition.onstart = () => {
    isListening = true;
    micButton.classList.add("listening");
  };
  recognition.onend = () => {
    isListening = false;
    micButton.classList.remove("listening");
  };
  recognition.onresult = (event) => {
    inputEl.value = event.results[0][0].transcript;
    sendMessage();
  };
  recognition.onerror = () => micButton.classList.remove("listening");
} else {
  micButton.title = "Бул браузерде үн менен жазуу жетишсиз";
  micButton.addEventListener("click", () => {
    inputEl.placeholder = "Үн таануу бул браузерде жетишсиз";
  });
}