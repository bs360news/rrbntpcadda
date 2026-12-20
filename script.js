
/* =====================================
   RRB NTPC ADDA - MODERN JAVASCRIPT
===================================== */

/* HEADER & FOOTER LOADER */
async function loadPart(selector, url) {
  const host = document.querySelector(selector);
  if (!host) return;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Loading failed");

    host.innerHTML = await response.text();

    highlightActiveNav();

    const year = document.getElementById("copyYear");
    if (year) year.textContent = new Date().getFullYear();

  } catch (error) {
    console.error("Page component loading error:", error);
  }
}

/* ACTIVE NAVIGATION */
function highlightActiveNav() {
  const path = window.location.pathname;

  document.querySelectorAll(".main-nav a").forEach(link => {
    const href = link.getAttribute("href");
    if (!href) return;

    const active =
      href === "/"
        ? path === "/" || path === "/index.html"
        : path.startsWith(href);

    link.classList.toggle("active", active);
  });
}

/* MOBILE MENU */
function initMobileMenu() {
  const menuBtn = document.querySelector("#menuToggle");
  const nav = document.querySelector(".main-nav");

  if (!menuBtn || !nav) return;

  menuBtn.addEventListener("click", () => {
    const opened = nav.classList.toggle("show");
    menuBtn.setAttribute("aria-expanded", String(opened));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("show");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* DARK / LIGHT MODE */
function initTheme() {
  const toggle = document.querySelector("#themeToggle");
  if (!toggle) return;

  const savedTheme = localStorage.getItem("rrbntpc-theme");
  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  function updateButton() {
    const dark =
      document.documentElement.getAttribute("data-theme") === "dark";

    toggle.textContent = dark ? "☀ Light" : "🌙 Dark";
  }

  updateButton();

  toggle.addEventListener("click", () => {
    const dark =
      document.documentElement.getAttribute("data-theme") === "dark";

    const theme = dark ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("rrbntpc-theme", theme);

    updateButton();
  });
}

/* MOCK TEST */
function initMockTest() {
  const quizHost = document.getElementById("mockTestApp");
  if (!quizHost) return;

  const questions = [
    {
      tag: "General Awareness",
      q: "South Central Railway (SCR) headquarters ekkada undi?",
      opts: ["Secunderabad", "Vijayawada", "Guntur", "Tirupati"],
      ans: 0,
      exp: "South Central Railway headquarters Secunderabad lo undi."
    },
    {
      tag: "Mathematics",
      q: "20% of 350 entha?",
      opts: ["50", "60", "70", "80"],
      ans: 2,
      exp: "350 lo 20% = 70."
    },
    {
      tag: "Reasoning",
      q: "Clock, Watch, Timer — veetilo common concept edi?",
      opts: ["Time measurement", "Temperature", "Distance", "Weight"],
      ans: 0,
      exp: "Clock, Watch, Timer anni time measure cheyadaniki upayogapadutayi."
    }
  ];

  let current = 0;
  let answers = Array(questions.length).fill(null);
  let seconds = 300;
  let timer = null;
  let submitted = false;

  const formatTime = () => {
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };

  function startTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
      if (submitted) return;

      seconds--;

      const display = document.getElementById("testTimer");
      if (display) {
        display.textContent = formatTime();
        display.classList.toggle("timer-warning", seconds <= 60);
      }

      if (seconds <= 0) {
        submitTest();
      }
    }, 1000);
  }

  function renderQuestion() {
    if (submitted) return;

    const q = questions[current];
    const selected = answers[current];
    const attempted = answers.filter(a => a !== null).length;

    const palette = questions.map((_, i) => `
      <button type="button"
        class="pill ${answers[i] !== null ? "done" : ""} ${i === current ? "curr" : ""}"
        data-question="${i}">
        ${i + 1}
      </button>
    `).join("");

    const options = q.opts.map((option, i) => {
      let state = "";

      if (selected !== null) {
        if (i === q.ans) state = "right";
        else if (i === selected) state = "wrong";
      }

      return `
        <button type="button"
          class="opt ${state}"
          data-option="${i}"
          ${selected !== null ? "disabled" : ""}>
          <span>${String.fromCharCode(65 + i)}</span>
          ${option}
          ${state === "right" ? " ✓" : ""}
          ${state === "wrong" ? " ✕" : ""}
        </button>
      `;
    }).join("");

    quizHost.innerHTML = `
      <div class="test-layout">

        <section class="panel mock-main">

          <div class="mock-top">
            <span class="q-meta">${q.tag}</span>
            <span class="q-meta">Question ${current + 1} / ${questions.length}</span>
          </div>

          <div class="progress-track">
            <div class="progress-fill"
              style="width:${((current + 1) / questions.length) * 100}%">
            </div>
          </div>

          <div class="pills">${palette}</div>

          <h2 class="mock-question">${q.q}</h2>

          <div class="opts">${options}</div>

          ${selected !== null ? `
            <div class="exp">
              <strong>${selected === q.ans ? "Correct Answer!" : "Incorrect Answer"}</strong>
              <p>${q.exp}</p>
            </div>
          ` : ""}

          <div class="bar">
            <button class="btn btn-soft" id="prevQ"
              ${current === 0 ? "disabled" : ""}>
              ← Previous
            </button>

            <button class="btn" id="nextQ">
              ${current === questions.length - 1 ? "Submit Test" : "Next →"}
            </button>
          </div>

        </section>

        <aside class="panel mock-sidebar">

          <h3>Test Overview</h3>

          <div class="timer" id="testTimer">${formatTime()}</div>

          <div class="row">
            <span>Attempted</span>
            <strong>${attempted}/${questions.length}</strong>
          </div>

          <div class="row">
            <span>Remaining</span>
            <strong>${questions.length - attempted}</strong>
          </div>

          <div class="row">
            <span>Correct</span>
            <strong>${answers.filter((a, i) => a === questions[i].ans).length}</strong>
          </div>

          <p class="palette-title">Question Palette</p>
          <div class="pills">${palette}</div>

          <button class="btn btn-submit" id="finishTest">
            Finish Test
          </button>

        </aside>
      </div>
    `;

    quizHost.querySelectorAll("[data-question]").forEach(button => {
      button.addEventListener("click", () => {
        current = Number(button.dataset.question);
        renderQuestion();
      });
    });

    quizHost.querySelectorAll("[data-option]").forEach(button => {
      button.addEventListener("click", () => {
        answers[current] = Number(button.dataset.option);
        renderQuestion();
      });
    });

    document.getElementById("prevQ").onclick = () => {
      if (current > 0) {
        current--;
        renderQuestion();
      }
    };

    document.getElementById("nextQ").onclick = () => {
      if (current < questions.length - 1) {
        current++;
        renderQuestion();
      } else {
        submitTest();
      }
    };

    document.getElementById("finishTest").onclick = submitTest;
  }

  function submitTest() {
    if (submitted) return;

    submitted = true;
    clearInterval(timer);

    const correct = answers.filter((a, i) => a === questions[i].ans).length;
    const attempted = answers.filter(a => a !== null).length;
    const wrong = attempted - correct;
    const skipped = questions.length - attempted;

    quizHost.innerHTML = `
      <div class="panel result-panel">

        <div class="result-icon">🏆</div>
        <h2>Test Completed!</h2>
        <p>Your performance summary</p>

        <div class="result-score">${correct} / ${questions.length}</div>

        <div class="result-grid">
          <div><strong>${correct}</strong><span>Correct</span></div>
          <div><strong>${wrong}</strong><span>Wrong</span></div>
          <div><strong>${skipped}</strong><span>Skipped</span></div>
        </div>

        <h3>Answer Review</h3>

        ${questions.map((q, i) => `
          <div class="review-item">
            <strong>Q${i + 1}. ${q.q}</strong>
            <p>Your Answer: ${answers[i] === null ? "Not Attempted" : q.opts[answers[i]]}</p>
            <p>Correct Answer: ${q.opts[q.ans]}</p>
            <p>${q.exp}</p>
          </div>
        `).join("")}

        <button class="btn" id="restartTestBtn">↻ Restart Test</button>

      </div>
    `;

    document.getElementById("restartTestBtn").onclick = () => {
      current = 0;
      answers = Array(questions.length).fill(null);
      seconds = 300;
      submitted = false;
      renderQuestion();
      startTimer();
    };
  }

  renderQuestion();
  startTimer();
}

/* PAGE START */
document.addEventListener("DOMContentLoaded", () => {
  loadPart("#headerSlot", "/header.html");
  loadPart("#footerSlot", "/footer.html");

  initMobileMenu();
  initTheme();
  initMockTest();
});



document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".ratio-options").forEach(function (box) {
    const walker = document.createTreeWalker(
      box,
      NodeFilter.SHOW_TEXT
    );

    let nodes = [];
    while (walker.nextNode()) {
      nodes.push(walker.currentNode);
    }

    nodes.forEach(function (node) {
      const html = node.textContent.replace(
        /\(([A-D])\)/g,
        '<span class="option-label">$1</span>'
      );

      if (html !== node.textContent) {
        const temp = document.createElement("span");
        temp.innerHTML = html;
        node.replaceWith(...temp.childNodes);
      }
    });
  });
});
