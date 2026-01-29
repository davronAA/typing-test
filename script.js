let currentWords = WORDS_EN;
let currentLang = "en";
let currentWordCount = 10;
let currentMode = "words"; // Режим: "words" или "time"
let timeLimit = 30; // Лимит времени в секундах
let timeLeft = 30;
let correctChars = 0;
let incorrectChars = 0;
let missedChars = 0;
let extraChars = 0;
let totalCorrectChars = 0;
let totalIncorrectChars = 0;
let totalMissedChars = 0;
// Мы будем использовать эти переменные для финального экрана

const textContainer = document.getElementById("text");
const textDisplay = document.getElementById("text-display");
const input = document.getElementById("input");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const resCorrect = document.getElementById("res-correct");
const resIncorrect = document.getElementById("res-incorrect");
const resMissed = document.getElementById("res-missed");
const resultBox = document.getElementById("result");
const resTime = document.getElementById("res-time");
const resWpm = document.getElementById("res-wpm");
const resAccuracy = document.getElementById("res-accuracy");
const caret = document.getElementById("caret");

// Выносим поиск окна результата на глобальный уровень, чтобы restart его видел

let text = "";
let spans = [];
let startTime = null;
let timerInterval = null;


function changeMode(mode) {
    currentMode = mode;
    
    // Подсветка слов/время
    document.getElementById("mode-words").classList.toggle("active-mode", mode === 'words');
    document.getElementById("mode-time").classList.toggle("active-mode", mode === 'time');

    // Переключение видимости групп цифр
    const gWords = document.getElementById("group-words");
    const gTime = document.getElementById("group-time");

    if (mode === 'words') {
        gWords.classList.remove("hidden");
        gTime.classList.add("hidden");
    } else {
        gWords.classList.add("hidden");
        gTime.classList.remove("hidden");
    }

    restart();
}

function changeTimeLimit(seconds, element) {
    timeLimit = seconds;
    
    // Снимаем желтый цвет со всех кнопок времени
    document.querySelectorAll('.time-btn').forEach(btn => btn.classList.remove('active-mode'));
    // Добавляем желтый цвет нажатой кнопке
    element.classList.add('active-mode');
    
    restart();
}

function moveCaret() {
    const display = document.getElementById("text-display");
    const activeSpan = spans[input.value.length];

    if (!display || !activeSpan) return;

    // Вычисляем, сколько пикселей от начала ленты до текущей буквы
    const charOffset = activeSpan.offsetLeft;
    // Ширина текущей буквы, чтобы каретка стояла ПЕРЕД ней
    const charWidth = activeSpan.offsetWidth;

    // Сдвигаем ленту. 
    // Мы используем отрицательный offset, чтобы текст ехал влево.
    display.style.transform = `translate(${-charOffset}px, -50%)`;
}

function setLanguage(lang) {
    currentLang = lang;
    currentWords = lang === "ru" ? WORDS_RU : WORDS_EN;
    restart(); // При смене языка лучше всего полностью перезапустить тест
}

function getRandomWords(count) {
    let result = [];
    for (let i = 0; i < count; i++) {
        const index = Math.floor(Math.random() * currentWords.length);
        result.push(currentWords[index]);
    }
    return result.join(" ");
}


function generate(count) {
    // Определяем, сколько слов нужно создать
    // Если режим "time", берем с запасом (100 слов), иначе - выбранное число
    let wordsToGen = (currentMode === "time") ? 100 : count;
    
    // Получаем строку случайных слов
    text = getRandomWords(wordsToGen);
    
    // Очищаем поле отображения текста
    textDisplay.innerHTML = "";

    // Разбиваем текст на буквы и создаем для каждой <span>
    text.split("").forEach(char => {
        const span = document.createElement("span");
        span.textContent = char === " " ? "\u00A0" : char;
        textDisplay.appendChild(span);
    });

    // Обновляем список всех спанов для работы других функций
    spans = textDisplay.querySelectorAll("span");
    
    // Сбрасываем прогресс-бар в начало
    const progressBar = document.getElementById("progress-bar");
    if (progressBar) {
        progressBar.style.width = "0%";
    }

    // Ставим курсор на начальную позицию перед первой буквой
    setTimeout(moveCaret, 10);
    
    console.log(`Сгенерировано слов: ${wordsToGen} (Режим: ${currentMode})`);
}

function restart() {
    // 1. Находим окно результата и скрываем его
    const resultBox = document.getElementById("result");
    if (resultBox) {
        resultBox.classList.add("hidden");
        resultBox.style.display = "none"; // Принудительно скрываем, если удаление класса не сработало
    }

    // 2. Сбрасываем таймер и состояние игры
    clearInterval(timerInterval);
    startTime = null;

    // 3. Очищаем и включаем поле ввода
    input.value = "";
    input.disabled = false;

    // 4. Сбрасываем визуальные счетчики
    timeEl.textContent = "0";
    wpmEl.textContent = "0";
    accuracyEl.textContent = "100";

    // 5. Генерируем новый текст
    generate(currentWordCount);

    // 6. Возвращаем курсор в поле ввода
    input.focus();
    
    // 7. Сброс прогресс бара
    document.getElementById("progress-bar").style.width = "0%";

    console.log("Игра успешно перезапущена");
}

function changeCount(count, element) {
  currentWordCount = count;
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.classList.remove('active-mode');
  });
  element.classList.add('active-mode');
  restart();
}

function changeLang(lang) {
  document.getElementById('btn-en').classList.remove('active-mode');
  document.getElementById('btn-ru').classList.remove('active-mode');
    
  const activeBtn = lang === 'en' ? 'btn-en' : 'btn-ru';
  document.getElementById(activeBtn).classList.add('active-mode');
    
  setLanguage(lang);
}

input.addEventListener("input", () => {
    if (!startTime) startTimer();

    const value = input.value;

    // Сбрасываем счётчики
    correctChars = 0;
    incorrectChars = 0;

    spans.forEach((span, index) => {
        const char = value[index];

        if (char == null) {
            span.classList.remove("correct", "incorrect");
        } else if ((char === span.textContent) ||
        (span.textContent === "\u00A0")) {
            span.classList.add("correct");
            span.classList.remove("incorrect");
            correctChars++;
        } else {
            span.classList.add("incorrect");
            span.classList.remove("correct");
            incorrectChars++;
        }
    });

    missedChars = spans.length - value.length;
    if (missedChars < 0) missedChars = 0;

    // Активный символ
    spans.forEach(s => s.classList.remove("active"));
    if (spans[value.length]) spans[value.length].classList.add("active");

    // Расчет точности
    const accuracy = value.length > 0 
        ? Math.round((correctChars / value.length) * 100) 
        : 100;
    accuracyEl.textContent = accuracy;

    // Прогресс-бар
    const progress = (value.length / spans.length) * 100;
    const pBar = document.getElementById("progress-bar");
    if (pBar) pBar.style.width = progress + "%";

    moveCaret();

    // Завершение теста
    if (value.length >= spans.length) finishGame();
});


function startTimer() {
    startTime = Date.now();
    
    // Сбрасываем интервал, если он уже был запущен
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        // Сколько секунд прошло с начала теста
        const timePassed = Math.floor((Date.now() - startTime) / 1000);

        if (currentMode === "time") {
            // РЕЖИМ НА ВРЕМЯ: Обратный отсчет
            timeLeft = timeLimit - timePassed;
            
            if (timeEl) timeEl.textContent = timeLeft;

            // Если время вышло
            if (timeLeft <= 0) {
                if (timeEl) timeEl.textContent = 0;
                finishGame(); // Останавливаем тест
                return;
            }
        } else {
            // РЕЖИМ СЛОВ: Секундомер (считает вверх)
            if (timeEl) timeEl.textContent = timePassed;
        }

        // РАСЧЕТ WPM В РЕАЛЬНОМ ВРЕМЕНИ
        // (количество набранных символов / 5) / (прошедшее время в минутах)
        if (timePassed > 0) {
            const minutes = timePassed / 60;
            const characters = input.value.length;
            const currentWpm = Math.round((characters / 5) / minutes);
            if (wpmEl) wpmEl.textContent = currentWpm;
        }
    }, 1000);
}

// Вспомогательная функция для завершения игры (чтобы не дублировать код)
function finishGame() {
    clearInterval(timerInterval);
    input.disabled = true;
    showResult();
}

function showResult() {
    console.log("Пытаюсь показать результат...");
    
    const resultBox = document.getElementById("result");
    const gameContainer = document.getElementById("game-container");
    
    if (!resultBox) {
        console.error("Ошибка: Элемент с id='result' не найден в HTML!");
        return;
    }

    // 1. Скрываем основной интерфейс (как ты просил)
    if (gameContainer) {
        gameContainer.style.display = "none";
    }

    // 2. Расчет данных
    const finalWpm = document.getElementById("wpm").textContent;
    const finalAccuracy = document.getElementById("accuracy").textContent;
    
    // Считаем чистое время теста
    const timeInSeconds = Math.floor((Date.now() - startTime) / 1000) || 1;
    
    // CPM (Characters Per Minute)
    const charsTyped = input.value.length;
    const cpm = Math.round((charsTyped / timeInSeconds) * 60);

    // Форматируем дату и время (26 Jan 2026, 20:45:32)
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });

    // 3. Заполняем результат (согласно новым ID)
    if(document.getElementById("res-wpm")) document.getElementById("res-wpm").textContent = finalWpm;
    if(document.getElementById("res-accuracy")) document.getElementById("res-accuracy").textContent = finalAccuracy;
    if(document.getElementById("res-cpm")) document.getElementById("res-cpm").textContent = cpm;
    
    // Статистика символов (правильные/ошибки/лишние/пропущенные)
    // Расчет пропущенных символов (те, что остались в тесте нетронутыми)
    const totalCharsInTest = document.querySelectorAll("#text-display span").length;
    missedChars = totalCharsInTest - (correctChars + incorrectChars);
    if (missedChars < 0) missedChars = 0;

    // Заполняем статистику символов
    if (document.getElementById("res-correct"))
        document.getElementById("res-correct").textContent = correctChars;

    if (document.getElementById("res-incorrect"))
        document.getElementById("res-incorrect").textContent = incorrectChars;

    if (document.getElementById("res-missed"))
        document.getElementById("res-missed").textContent = missedChars;


    // Выводим точность
    const finalAcc = document.getElementById("accuracy").textContent;
    if(document.getElementById("res-accuracy")) 
        document.getElementById("res-accuracy").textContent = finalAcc;
    
    // Тип теста и длительность
    if(document.getElementById("res-type")) {
        document.getElementById("res-type").textContent = `english ${currentMode === 'time' ? timeLimit : currentWordCount}`;
    }
    if(document.getElementById("res-duration")) {
        document.getElementById("res-duration").textContent = timeInSeconds + "s";
    }
    if(document.getElementById("res-date")) {
        document.getElementById("res-date").textContent = `${dateStr} ${timeStr}`;
    }

    // Внутри showResult:
    if(document.getElementById("res-date")) {
        const now = new Date();
        const d = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        const t = now.toLocaleTimeString('en-GB', { hour12: false });
        document.getElementById("res-date").innerHTML = `${d}<br>${t}`; // <br> перенесет время на новую строку
    }

    // 4. Показываем окно
    resultBox.classList.remove("hidden");
    resultBox.style.display = "block";
    
    clearInterval(timerInterval);
    console.log("Результат отображен!");
}

// Инициализация при первом запуске
generate(currentWordCount);