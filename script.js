async function loadPart(selector, url) {
  const host = document.querySelector(selector);
  if (!host) return;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    host.innerHTML = await res.text();
    highlightActiveNav();
    const yr = document.getElementById("copyYear");
    if (yr) yr.textContent = String(new Date().getFullYear());
  } catch (_) {}
}

function highlightActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll(".main-nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href) return;
    if (href === "/" && (path === "/" || path === "/index.html")) {
      a.classList.add("active");
    } else if (href !== "/" && path.startsWith(href)) {
      a.classList.add("active");
    } else {
      a.classList.remove("active");
    }
  });
}

function initMockTest() {
  const quizHost = document.getElementById("mockTestApp");
  if (!quizHost) return;

  const qs = [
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
      exp: "20% of 350 ante 70."
    },
    {
      tag: "Reasoning",
      q: "Clock, Watch, Timer — veetilo common concept edi?",
      opts: ["Time measurement", "Temperature", "Distance", "Weight"],
      ans: 0,
      exp: "Clock, Watch, Timer anni kalam kolavadaniki upayogapadutayi."
    }
  ];

  let idx = 0;
  let picked = new Array(qs.length).fill(null);
  let sec = 300;
  let intv = null;

  function formatTime() {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function startTimer() {
    clearInterval(intv);
    const el = document.getElementById("testTimer");
    if (el) el.textContent = formatTime();
    intv = setInterval(() => {
      sec--;
      const tEl = document.getElementById("testTimer");
      if (tEl) tEl.textContent = formatTime();
      if (sec <= 0) {
        clearInterval(intv);
        renderSummary();
      }
    }, 1000);
  }

  function renderSummary() {
    clearInterval(intv);
    let score = 0;
    qs.forEach((item, i) => {
      if (picked[i] === item.ans) score++;
    });
    quizHost.innerHTML = `
      <div class="panel" style="text-align:center;">
        <h2>Test Completed</h2>
        <p style="font-size:1.8rem;font-weight:900;color:#d97706;margin:10px 0;">${score} / ${qs.length}</p>
        <p>Prathi question explanation chusi malli practice cheyyandi.</p>
        <button class="btn" id="restartTestBtn">Restart Test</button>
      </div>
    `;
    document.getElementById("restartTestBtn").onclick = () => {
      idx = 0;
      picked = new Array(qs.length).fill(null);
      sec = 300;
      startTimer();
      renderQuestion();
    };
  }

  function renderQuestion() {
    const cur = qs[idx];
    const chosen = picked[idx];
    const att = picked.filter((x) => x !== null).length;

    const pillsHtml = qs
      .map((_, i) => {
        const cls = ["pill"];
        if (picked[i] !== null) cls.push("done");
        if (i === idx) cls.push("curr");
        return `<button class="${cls.join(" ")}" data-q="${i}">${i + 1}</button>`;
      })
      .join("");

    const optsHtml = cur.opts
      .map((op, i) => {
        const cls = ["opt"];
        if (chosen !== null) {
          if (i === cur.ans) cls.push("right");
          if (i === chosen && i !== cur.ans) cls.push("wrong");
        }
        return `<button class="${cls.join(" ")}" data-opt="${i}" ${chosen !== null ? "disabled" : ""}>${String.fromCharCode(65 + i)}. ${op}</button>`;
      })
      .join("");

    quizHost.innerHTML = `
      <div class="test-layout">
        <section class="panel">
          <div class="pills">${pillsHtml}</div>
          <div class="q-meta">${cur.tag} • Q${idx + 1} of ${qs.length}</div>
          <h2 style="margin-bottom:12px;">${cur.q}</h2>
          <div class="opts">${optsHtml}</div>
          ${chosen !== null ? `<div class="exp">Explanation: ${cur.exp}</div>` : ""}
          <div class="bar">
            <button class="btn btn-soft" id="prevQ" ${idx === 0 ? "disabled" : ""}>Previous</button>
            <button class="btn" id="nextQ">${idx === qs.length - 1 ? "Submit Test" : "Next"}</button>
          </div>
        </section>
        <aside class="panel">
          <strong>Timer</strong>
          <div class="timer" id="testTimer">${formatTime()}</div>
          <div class="row"><span>Attempted</span><strong>${att} / ${qs.length}</strong></div>
          <div class="row"><span>Domain</span><strong>rrbntpcadda.in</strong></div>
        </aside>
      </div>
    `;

    quizHost.querySelectorAll(".pill").forEach((b) => {
      b.onclick = () => {
        idx = Number(b.getAttribute("data-q"));
        renderQuestion();
      };
    });

    quizHost.querySelectorAll(".opt").forEach((b) => {
      b.onclick = () => {
        picked[idx] = Number(b.getAttribute("data-opt"));
        renderQuestion();
      };
    });

    document.getElementById("prevQ").onclick = () => {
      if (idx > 0) {
        idx--;
        renderQuestion();
      }
    };

    document.getElementById("nextQ").onclick = () => {
      if (idx < qs.length - 1) {
        idx++;
        renderQuestion();
      } else {
        renderSummary();
      }
    };
  }

  startTimer();
  renderQuestion();
}

document.addEventListener("DOMContentLoaded", () => {
  loadPart("#headerSlot", "/header.html");
  loadPart("#footerSlot", "/footer.html");
  initMockTest();
});
