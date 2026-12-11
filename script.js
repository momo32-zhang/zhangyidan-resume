const data = window.PORTFOLIO_DATA;
const prefersFinePointer = window.matchMedia("(pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const printResumeButton = document.querySelector("#print-resume");
printResumeButton?.addEventListener("click", () => window.print());

const evidenceMap = document.querySelector("#evidence-map-result");
const evidenceStories = {
  research: {
    eyebrow: "RESEARCH & ANALYSIS",
    title: "研究与分析",
    items: [
      ["课程研究", "AI赋能产品贸易研究", "资料梳理 · 数据口径比较 · 图表结构", "#experience-research"],
      ["实践调研", "县域实体零售数字化调研", "场景观察 · 用户需求 · 转型路径", "#experience-retail"],
    ],
  },
  trade: {
    eyebrow: "TRADE & FINANCE",
    title: "贸易理解",
    items: [
      ["竞赛成果", "全国大学生数字贸易大赛", "省级二等奖 · 数字贸易方向", "#experience-awards"],
      ["校园荣誉", "校级「运河杯」", "二等奖 · 项目策划与汇报展示", "#experience-awards"],
    ],
  },
  collaboration: {
    eyebrow: "TEAM & COMMUNITY",
    title: "组织协作",
    items: [
      ["社团实践", "精弘网络与 SSDC", "参与校园论坛、资助实践与团队协作", "#experience-forum"],
      ["校园参与", "校园论坛与资助实践活动", "参与论坛实践 · 活动组织与志愿服务", "#experience-aid"],
    ],
  },
  product: {
    eyebrow: "PRODUCT & INTERACTION",
    title: "产品表达",
    items: [
      ["个人作品 · 开发中", "张译丹个人简历探索站", "响应式页面 · 粒子互动 · 本地关键词匹配原型", "#case-study"],
      ["交互实验", "可选手势浏览经历", "访客主动开启摄像头 · 也支持触屏与键盘", "#case-study"],
    ],
  },
};
document.querySelectorAll("[data-evidence-skill]").forEach((button) => {
  button.addEventListener("click", () => {
    const story = evidenceStories[button.dataset.evidenceSkill];
    if (!story || !evidenceMap) return;
    document.querySelectorAll("[data-evidence-skill]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    evidenceMap.innerHTML = `
      <span class="evidence-map__eyebrow">${story.eyebrow}</span>
      <h3>${story.title}</h3>
      <div class="evidence-map__items">${story.items.map(([label, title, detail, href]) => `
        <a href="${href}"><span>${label}</span><strong>${title}</strong><i>${detail}</i></a>
      `).join("")}</div>
      <p class="evidence-map__note">每项能力都对应页面中的经历或作品，点击卡片可直接查看。</p>
    `;
  });
});

// Ambient blue/pink particle field. Reduced motion gets a still field.
const particleCanvas = document.querySelector("#particle-field");
const particleContext = particleCanvas?.getContext("2d");
if (particleCanvas && particleContext) {
  let particleWidth = 0;
  let particleHeight = 0;
  let particles = [];
  const pointer = { x: -1000, y: -1000, px: -1000, py: -1000, pulse: 0 };
  const resizeParticles = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    particleWidth = window.innerWidth;
    particleHeight = window.innerHeight;
    particleCanvas.width = particleWidth * ratio;
    particleCanvas.height = particleHeight * ratio;
    particleCanvas.style.width = `${particleWidth}px`;
    particleCanvas.style.height = `${particleHeight}px`;
    particleContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(72, Math.max(28, Math.floor(particleWidth / 19)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * particleWidth,
      y: Math.random() * particleHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.6,
      pink: Math.random() > 0.55,
    }));
  };
  resizeParticles();
  window.addEventListener("resize", resizeParticles, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.px = pointer.x; pointer.py = pointer.y;
    pointer.x = event.clientX; pointer.y = event.clientY;
  }, { passive: true });
  window.addEventListener("pointerdown", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.pulse = 1; }, { passive: true });
  const drawParticles = () => {
    particleContext.clearRect(0, 0, particleWidth, particleHeight);
    if (pointer.x > 0 && pointer.y > 0) {
      const halo = particleContext.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 205);
      halo.addColorStop(0, "rgba(237,120,189,.22)");
      halo.addColorStop(.48, "rgba(101,153,245,.13)");
      halo.addColorStop(1, "rgba(108,158,255,0)");
      particleContext.fillStyle = halo;
      particleContext.fillRect(pointer.x - 205, pointer.y - 205, 410, 410);
      if (pointer.pulse > 0) {
        const radius = (1 - pointer.pulse) * 118;
        particleContext.beginPath(); particleContext.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        particleContext.strokeStyle = `rgba(237,120,189,${pointer.pulse * .6})`;
        particleContext.lineWidth = 2; particleContext.stroke();
        pointer.pulse = Math.max(0, pointer.pulse - .035);
      }
    }
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10 || p.x > particleWidth + 10) p.vx *= -1;
        if (p.y < -10 || p.y > particleHeight + 10) p.vy *= -1;
      }
      const dx = p.x - pointer.x; const dy = p.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (!prefersReducedMotion && distance < 190 && distance > 0) {
        const pull = (1 - distance / 190) * 2.6;
        p.x += dx / distance * pull;
        p.y += dy / distance * pull;
      }
      const color = p.pink ? "237,120,189" : "101,153,245";
      particleContext.beginPath(); particleContext.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      particleContext.fillStyle = `rgba(${color},.94)`; particleContext.shadowBlur = 16; particleContext.shadowColor = `rgba(${color},.72)`; particleContext.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j]; const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 145) {
          particleContext.beginPath(); particleContext.moveTo(p.x, p.y); particleContext.lineTo(q.x, q.y);
          particleContext.strokeStyle = `rgba(${p.pink ? "237,120,189" : "101,153,245"},${(1 - d / 145) * 0.22})`;
          particleContext.lineWidth = 0.7; particleContext.stroke();
        }
      }
    }
    particleContext.shadowBlur = 0;
    if (!prefersReducedMotion) requestAnimationFrame(drawParticles);
  };
  drawParticles();
}

const bindings = document.querySelectorAll("[data-bind]");
bindings.forEach((element) => {
  const key = element.dataset.bind;
  if (data.identity[key]) {
    element.textContent = data.identity[key];
  }
});

document.title = `${data.identity.name} — Front-end Portfolio`;

const yearElement = document.querySelector("#year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const emailLink = document.querySelector("#email-link");
const githubLink = document.querySelector("#github-link");
const behanceLink = document.querySelector("#behance-link");

if (data.links.email) {
  emailLink.href = `mailto:${data.links.email}`;
} else {
  emailLink.href = "#";
  emailLink.setAttribute("aria-disabled", "true");
  emailLink.addEventListener("click", (event) => {
    event.preventDefault();
  });
}

for (const [key, element] of [
  ["github", githubLink],
  ["behance", behanceLink],
]) {
  if (!element) continue;
  const href = data.links[key];
  if (href) {
    element.href = href;
    element.target = "_blank";
    element.rel = "noreferrer";
  } else {
    element.hidden = true;
  }
}

const projectGrid = document.querySelector("#project-grid");
const emptyProject = document.querySelector("#empty-project");
const projectDialog = document.querySelector("#project-dialog");
const projectDialogContent = document.querySelector("#project-dialog-content");

function renderProjects() {
  projectGrid.innerHTML = "";

  data.projects.forEach((project, projectIndex) => {
    const article = document.createElement("article");
    article.className = `project-card reveal project-card--${project.accent || "blue"}`;
    article.style.setProperty("--project-order", projectIndex);
    article.innerHTML = `
      <button class="project-card__button" type="button" aria-label="查看项目：${project.title}">
        <span class="project-card__meta">
          <span>${project.index}</span>
          <span>${project.category}</span>
          <span>${project.year}</span>
        </span>
        <span class="project-card__art" aria-hidden="true">
          <span class="project-card__wire"></span>
          <span class="project-card__word">${project.title}</span>
          <span class="project-card__badge">CASE STUDY ↗</span>
        </span>
        <span class="project-card__body">
          <span class="project-card__heading">
            <strong>${project.title}</strong>
            <span>${project.subtitle}</span>
          </span>
          <span class="project-card__summary">${project.summary}</span>
          <span class="project-card__tags">
            ${project.tags.map((tag) => `<span>${tag}</span>`).join("")}
          </span>
        </span>
      </button>
    `;

    article.querySelector("button").addEventListener("click", () => {
      openProject(project);
    });
    projectGrid.appendChild(article);
  });
}

function openProject(project) {
  projectDialogContent.innerHTML = `
    <div class="project-dialog__hero">
      <span class="section-index">${project.index} / CASE STUDY</span>
      <h2>${project.title}</h2>
      <p>${project.subtitle}</p>
    </div>
    <div class="project-dialog__grid">
      <section>
        <span>项目概述</span>
        <p>${project.details}</p>
      </section>
      <section>
        <span>我的参与</span>
        <p>${project.contribution}</p>
      </section>
      <section>
        <span>当前结果</span>
        <p>${project.result}</p>
      </section>
      <section>
        <span>技术标签</span>
        <div class="project-dialog__tags">
          ${project.tags.map((tag) => `<span>${tag}</span>`).join("")}
        </div>
      </section>
    </div>
  `;
  projectDialog.showModal();
}

renderProjects();

emptyProject.hidden = data.projects.length > 0;

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

[projectDialog, document.querySelector("#disclosure-dialog")].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.querySelector("[data-open-disclosure]").addEventListener("click", () => {
  document.querySelector("#disclosure-dialog").showModal();
});

// Resume Q&A uses only supplied resume facts; it is an explainable local demo, not an AI service.
const resumeAnswers = {
  summary: "张译丹关注数字贸易、跨境电商与人工智能应用。她参与县域实体零售调研、数字贸易竞赛和校园社团实践，正在把行业关注与数字产品体验结合。",
  trade: "相关经历包括：参与县域实体零售数字化调研；参与“世界义乌 AI”等创新项目的方案梳理与展示；获得全国大学生数字贸易大赛省级二等奖。这里仅概述材料中明确提供的内容。",
  team: "材料提到她参与竞赛资料整理、方案设计与团队协作；在精弘网络参与校园论坛工作；在 SSDC 参与校资助实践及活动组织，并曾主持冬季物资捐赠活动。",
  role: "可迁移优势包括数字贸易竞赛经历、县域零售调研，以及资料整理、报告撰写和汇报展示经验。匹配结论基于简历关键词，不代表岗位录用评估。",
};
const answerPanel = document.querySelector("#lab-answer");
function showAnswer(title, body) {
  answerPanel.replaceChildren();
  const label = document.createElement("span");
  const paragraph = document.createElement("p");
  label.textContent = title;
  paragraph.textContent = body;
  answerPanel.append(label, paragraph);
}
document.querySelector("#ask-resume").addEventListener("click", () => {
  const question = document.querySelector("#resume-question");
  showAnswer("简历助手 · 本地演示", resumeAnswers[question.value]);
});
// Local, explainable job-description scan. It reports evidence coverage, never a hiring score.
const matchResults = document.querySelector("#match-results");
const roleInput = document.querySelector("#role-input");
const matchDimensions = [
  { label: "数字贸易", terms: /数字贸易|跨境|贸易|国际经济|进出口|外贸|电商/i, title: "竞赛与贸易实践", evidence: "数字贸易大赛省二等奖；参与贸易场景调研与项目实践", href: "#experience-awards" },
  { label: "AI 产品", terms: /人工智能|\bai\b|智能产品|产品运营|产品经理/i, title: "AI 项目实践", evidence: "参与「世界义乌 AI」项目方案梳理与展示", href: "#experience-research" },
  { label: "研究与数据", terms: /研究|数据|分析|调研|市场|商业/i, title: "调研与分析", evidence: "县域实体零售调研、资料整理与报告撰写", href: "#experience-retail" },
  { label: "团队协作", terms: /协作|团队|组织|沟通|活动|项目管理|协调/i, title: "校园实践", evidence: "竞赛团队协作、校园论坛与资助活动组织", href: "#experience-forum" },
];
function renderMatchResults(role) {
  matchResults.replaceChildren();
  const eyebrow = document.createElement("span");
  eyebrow.className = "match-results__eyebrow";
  eyebrow.textContent = "MATCH PREVIEW · 本地规则演示";
  matchResults.append(eyebrow);
  const relevant = matchDimensions.filter((item) => item.terms.test(role));
  if (!relevant.length) {
    const note = document.createElement("p");
    note.textContent = "暂未识别到简历已配置的方向关键词。可以试试“数字贸易、AI 产品运营、用户调研、项目协作”等词。";
    matchResults.append(note);
    return;
  }
  const summary = document.createElement("div");
  summary.className = "match-results__summary";
  const count = document.createElement("strong");
  count.className = "match-results__count";
  count.textContent = relevant.length + " 个方向";
  count.setAttribute("aria-label", "识别到 " + relevant.length + " 个相关方向");
  summary.append(count);
  const summaryText = document.createElement("p");
  summaryText.textContent = "识别到 " + relevant.length + " 个与现有简历材料相关的方向；展开卡片可查看对应依据。";
  const cards = document.createElement("div");
  cards.className = "match-results__cards";
  relevant.forEach((item) => {
    const link = document.createElement("a");
    link.className = "match-result-card";
    link.href = item.href;
    const label = document.createElement("span");
    label.textContent = "对应方向 · " + item.label;
    const title = document.createElement("strong");
    title.textContent = item.title;
    const evidence = document.createElement("small");
    evidence.textContent = item.evidence;
    link.append(label, title, evidence);
    cards.append(link);
  });
  matchResults.append(summary, summaryText, cards);
}
document.querySelectorAll("[data-role-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    roleInput.value = button.dataset.roleSample;
    roleInput.focus();
  });
});
document.querySelector("#match-role").addEventListener("click", () => {
  const role = roleInput.value.trim();
  if (!role) {
    roleInput.focus();
    matchResults.replaceChildren();
    const note = document.createElement("p");
    note.textContent = "先粘贴岗位描述，或点击上方示例关键词。";
    matchResults.append(note);
    return;
  }
  renderMatchResults(role);
});
roleInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") document.querySelector("#match-role").click();
});

// Guided routes let visitors choose a short, role-focused path through the portfolio.
const tourRoutes = {
  quick: [
    ["先看个人简介", "从数字贸易方向、当前关注和个人项目开始，快速了解张译丹。", "#about"],
    ["浏览代表项目", "查看「世界义乌 AI」项目方案梳理与展示，以及个人简历探索站的交互设计。", "#case-study"],
    ["了解竞赛成果", "数字贸易大赛为省级二等奖；这里也汇总了校园项目策划展示经历。", "#experience-awards"],
  ],
  trade: [
    ["从贸易视角出发", "先了解数字贸易方向，再沿着相关项目和实践继续浏览。", "#about"],
    ["看看县域调研", "了解县域实体零售数字化调研中的门店观察、平台信息与资料整理。", "#experience-retail"],
    ["查看竞赛成果", "全国大学生数字贸易大赛获得省级二等奖，点击可定位到简历中的竞赛信息。", "#experience-awards"],
  ],
  ai: [
    ["从真实场景进入", "先了解「世界义乌 AI」项目的方案梳理与展示，看看贸易场景如何引出产品问题。", "#experience-research"],
    ["试用岗位关键词匹配", "粘贴岗位描述，查看现有简历事实能对应哪些方向；结果由本地规则生成。", "#resume-lab"],
    ["沿能力证据继续看", "从研究分析、贸易理解、组织协作和产品表达，跳转到各自对应的经历。", "#evidence-map"],
  ],
};
let activeTour = "quick";
let activeTourIndex = 0;
const tourModes = [...document.querySelectorAll("[data-tour-mode]")];
function renderTour() {
  const route = tourRoutes[activeTour];
  const [title, detail, href] = route[activeTourIndex];
  document.querySelector("#tour-step").textContent = "ROUTE " + String(activeTourIndex + 1).padStart(2, "0") + " / " + String(route.length).padStart(2, "0");
  document.querySelector("#tour-title").textContent = title;
  document.querySelector("#tour-detail").textContent = detail;
  document.querySelector("#tour-link").href = href;
  document.querySelector("#tour-count").textContent = (activeTourIndex + 1) + " / " + route.length;
  const progress = document.querySelector("#tour-progress");
  progress.setAttribute("aria-valuemax", String(route.length));
  progress.setAttribute("aria-valuenow", String(activeTourIndex + 1));
  progress.firstElementChild.style.width = ((activeTourIndex + 1) / route.length * 100) + "%";
}
tourModes.forEach((button) => {
  button.addEventListener("click", () => {
    activeTour = button.dataset.tourMode;
    activeTourIndex = 0;
    tourModes.forEach((mode) => {
      const selected = mode === button;
      mode.classList.toggle("is-active", selected);
      mode.setAttribute("aria-pressed", String(selected));
    });
    renderTour();
  });
});
document.querySelector("#tour-prev").addEventListener("click", () => {
  activeTourIndex = (activeTourIndex - 1 + tourRoutes[activeTour].length) % tourRoutes[activeTour].length;
  renderTour();
});
document.querySelector("#tour-next").addEventListener("click", () => {
  activeTourIndex = (activeTourIndex + 1) % tourRoutes[activeTour].length;
  renderTour();
});

// The constellation links portfolio themes to the actual evidence sections.
const tradeNodes = {
  study: ["贸易视角", "数字化与跨境应用", "关注贸易数字化与跨境应用，并通过调研和项目实践持续探索。", "#about"],
  ai: ["AI × 贸易", "项目方案与展示", "参与「世界义乌 AI」项目的方案梳理与展示，探索 AI 与贸易场景的结合。", "#experience-research"],
  research: ["县域调研", "实体零售数字化", "参与县域实体零售调研，整理门店观察、平台信息和政策资料。", "#experience-retail"],
  award: ["竞赛成果", "数字贸易省二等奖", "全国大学生数字贸易大赛获得省级二等奖。", "#experience-awards"],
  team: ["团队协作", "校园实践与组织", "通过竞赛协作、校园论坛与资助活动组织积累协作实践。", "#experience-forum"],
};
const tradeButtons = [...document.querySelectorAll("[data-trade-node]")];
tradeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const [title, subtitle, detail, href] = tradeNodes[button.dataset.tradeNode];
    tradeButtons.forEach((node) => {
      const selected = node === button;
      node.classList.toggle("is-active", selected);
      node.setAttribute("aria-pressed", String(selected));
    });
    const panel = document.querySelector("#trade-detail");
    panel.replaceChildren();
    const eyebrow = document.createElement("span");
    eyebrow.className = "trade-detail__eyebrow";
    eyebrow.textContent = "SELECTED NODE / " + String(Object.keys(tradeNodes).indexOf(button.dataset.tradeNode) + 1).padStart(2, "0");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = detail;
    const link = document.createElement("a");
    link.href = href;
    link.append(document.createTextNode("查看经历：" + subtitle + " "));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);
    panel.append(eyebrow, heading, paragraph, link);
  });
});

// Camera starts only after explicit opt-in. MediaPipe loads on demand; when its CDN or
// model is unavailable, fall back to lightweight camera-motion swipes.
const gestureButton = document.querySelector("#gesture-toggle");
const gestureStatus = document.querySelector("#gesture-status");
let gestureStream = null;
let gestureDetector = null;
let gestureRaf = 0;
let gestureCooldown = 0;
let lastGestureY = null;
let lastGestureTime = 0;
let gestureVideo = null;
let gestureMode = "off";
let lastVisionFrameAt = 0;
let selectedExperienceIndex = -1;
const experienceCards = [...document.querySelectorAll(".experience-card")];
experienceCards.forEach((card, index) => {
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", "定位到第 " + (index + 1) + " 段经历：" + (card.querySelector("h3")?.textContent || "经历"));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectExperience(index);
    }
  });
});
function selectExperience(index) {
  const card = experienceCards[index];
  if (!card) return;
  selectedExperienceIndex = index;
  card.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
  card.classList.add("gesture-highlight");
  setTimeout(() => card.classList.remove("gesture-highlight"), 1100);
}
async function stopGestureMode(message = "手势已关闭") {
  cancelAnimationFrame(gestureRaf);
  if (gestureStream) gestureStream.getTracks().forEach((track) => track.stop());
  gestureStream = null;
  gestureDetector?.close();
  gestureDetector = null;
  gestureVideo?.remove();
  gestureVideo = null;
  gestureMode = "off";
  lastGestureY = null;
  gestureButton.setAttribute("aria-pressed", "false");
  gestureButton.textContent = "开启手势模式";
  gestureStatus.textContent = message;
}
function cameraErrorMessage(error) {
  if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") return "摄像头权限未开启。请在浏览器网站设置中允许摄像头后重试。";
  if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") return "没有检测到可用摄像头；仍可用触屏或键盘浏览经历。";
  if (error.name === "NotReadableError" || error.name === "TrackStartError") return "摄像头可能正被其他应用占用，请关闭其他应用后重试。";
  return "摄像头无法启动。请通过 HTTPS 地址打开，并检查浏览器的摄像头权限。";
}
async function requestGestureCamera() {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "user" }, width: { ideal: 320 }, height: { ideal: 240 } },
      audio: false,
    });
  } catch (error) {
    if (error.name !== "OverconstrainedError" && error.name !== "ConstraintNotSatisfiedError") throw error;
    return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  }
}
async function loadHandDetector() {
  const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/+esm");
  const files = await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm");
  const options = {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
    },
    runningMode: "VIDEO",
    numHands: 1,
  };
  try {
    return await vision.HandLandmarker.createFromOptions(files, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "GPU" },
    });
  } catch {
    return vision.HandLandmarker.createFromOptions(files, options);
  }
}
function runMotionSwipeFallback() {
  const sample = document.createElement("canvas");
  sample.width = 64;
  sample.height = 48;
  const context = sample.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas unavailable");
  let previous = null;
  let previousCenter = null;
  let nextSampleAt = 0;
  gestureMode = "motion";
  gestureStatus.textContent = "摄像头已开启：手势模型暂不可用，已切换为挥手控制。请在镜头内向上或向下挥手。";
  const detectMotion = (now) => {
    if (!gestureStream || !gestureVideo) return;
    if (now >= nextSampleAt && gestureVideo.readyState >= 2) {
      nextSampleAt = now + 120;
      context.drawImage(gestureVideo, 0, 0, sample.width, sample.height);
      const frame = context.getImageData(0, 0, sample.width, sample.height).data;
      if (previous) {
        let count = 0;
        let weightedY = 0;
        for (let y = 5; y < 43; y += 1) for (let x = 5; x < 59; x += 1) {
          const offset = (y * sample.width + x) * 4;
          const current = frame[offset] * 0.299 + frame[offset + 1] * 0.587 + frame[offset + 2] * 0.114;
          const before = previous[offset] * 0.299 + previous[offset + 1] * 0.587 + previous[offset + 2] * 0.114;
          if (Math.abs(current - before) > 30) { count += 1; weightedY += y; }
        }
        if (count > 24) {
          const center = weightedY / count;
          if (previousCenter !== null && now > gestureCooldown && Math.abs(center - previousCenter) > 6) {
            const base = selectedExperienceIndex >= 0 ? selectedExperienceIndex : 0;
            const direction = center < previousCenter ? 1 : -1;
            selectExperience((base + direction + experienceCards.length) % experienceCards.length);
            gestureCooldown = now + 1200;
            gestureStatus.textContent = "已切换经历。请在镜头内向上或向下挥手继续切换。";
            previousCenter = null;
          } else previousCenter = center;
        }
      }
      previous = frame;
    }
    gestureRaf = requestAnimationFrame(detectMotion);
  };
  detectMotion(performance.now());
}
gestureButton.addEventListener("click", async () => {
  if (gestureStream) return stopGestureMode();
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    gestureStatus.textContent = "当前浏览器无法访问摄像头。请通过 HTTPS 地址打开，并允许摄像头权限。";
    return;
  }
  gestureButton.disabled = true;
  gestureStatus.textContent = "正在请求摄像头权限…";
  try {
    // Ask for permission first; model/CDN failures won't hide the browser prompt.
    gestureStream = await requestGestureCamera();
    gestureVideo = document.createElement("video");
    gestureVideo.className = "gesture-preview";
    gestureVideo.autoplay = true;
    gestureVideo.muted = true;
    gestureVideo.playsInline = true;
    gestureVideo.srcObject = gestureStream;
    document.body.append(gestureVideo);
    await gestureVideo.play();
    gestureButton.setAttribute("aria-pressed", "true");
    gestureButton.textContent = "关闭手势模式";
    gestureStatus.textContent = "摄像头已开启，正在加载手势识别…";

    let detectorTimeout;
    let fallbackStarted = false;
    const detectorPromise = loadHandDetector();
    detectorPromise.then((lateDetector) => {
      if (fallbackStarted || !gestureStream) lateDetector.close();
    }).catch(() => {});
    try {
      gestureDetector = await Promise.race([
        detectorPromise,
        new Promise((_, reject) => { detectorTimeout = setTimeout(() => reject(new Error("timeout")), 5000); }),
      ]);
      clearTimeout(detectorTimeout);
    } catch {
      clearTimeout(detectorTimeout);
      fallbackStarted = true;
      runMotionSwipeFallback();
      return;
    }

    gestureMode = "hand";
    gestureStatus.textContent = "摄像头已开启：张开手掌，上下移动切换经历。";
    const detect = () => {
      if (!gestureDetector || !gestureVideo || gestureVideo.readyState < 2) return (gestureRaf = requestAnimationFrame(detect));
      const now = performance.now();
      if (now - lastVisionFrameAt < 100) return (gestureRaf = requestAnimationFrame(detect));
      lastVisionFrameAt = now;
      const hand = gestureDetector.detectForVideo(gestureVideo, now).landmarks?.[0];
      if (hand) {
        const openPalm = [8, 12, 16, 20].every((tip, i) => hand[tip].y < hand[[6, 10, 14, 18][i]].y);
        if (openPalm) {
          const y = hand[9].y;
          if (lastGestureY === null) {
            lastGestureY = y;
            lastGestureTime = now;
          } else if (now > gestureCooldown && now - lastGestureTime > 220 && Math.abs(y - lastGestureY) > 0.13) {
            const base = selectedExperienceIndex >= 0 ? selectedExperienceIndex : 0;
            selectExperience((base + (y < lastGestureY ? 1 : -1) + experienceCards.length) % experienceCards.length);
            gestureCooldown = now + 900;
            gestureStatus.textContent = "已切换经历。张开手掌上下移动可继续切换。";
            lastGestureY = null;
            lastGestureTime = now;
          } else if (now - lastGestureTime > 1500) {
            lastGestureY = y;
            lastGestureTime = now;
          }
        } else if (lastGestureY !== null && now - lastGestureTime > 1500) {
          lastGestureY = null;
        }
      }
      gestureRaf = requestAnimationFrame(detect);
    };
    detect();
  } catch (error) {
    await stopGestureMode(cameraErrorMessage(error));
  } finally {
    gestureButton.disabled = false;
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && gestureStream) stopGestureMode("页面切到后台，摄像头已关闭。");
});

const menuToggle = document.querySelector("#menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  mobileMenu.setAttribute("aria-hidden", "true");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const nextOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(nextOpen));
  mobileMenu.setAttribute("aria-hidden", String(!nextOpen));
  document.body.classList.toggle("menu-open", nextOpen);
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";

themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = isDark ? "light" : "dark";
  localStorage.setItem("portfolio-theme", isDark ? "light" : "dark");
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".desktop-nav a");
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
      });
    },
    { threshold: [0.2, 0.5, 0.75] },
  );
  sections.forEach((section) => navObserver.observe(section));
}

if (prefersFinePointer && !prefersReducedMotion) {
  const dot = document.querySelector(".cursor--dot");
  const ring = document.querySelector(".cursor--ring");
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;

  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll("a, button, .project-card").forEach((element) => {
    element.addEventListener("pointerenter", () => ring.classList.add("is-hovering"));
    element.addEventListener("pointerleave", () => ring.classList.remove("is-hovering"));
  });
}

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (prefersReducedMotion) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--rotate-x", `${y * -2.8}deg`);
    card.style.setProperty("--rotate-y", `${x * 2.8}deg`);
    card.style.setProperty("--glow-x", `${(x + 0.5) * 100}%`);
    card.style.setProperty("--glow-y", `${(y + 0.5) * 100}%`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  });
});

const heroVisual = document.querySelector(".hero__visual");
const heroCard = document.querySelector(".hero-card");
if (heroVisual && heroCard && prefersFinePointer && !prefersReducedMotion) {
  heroVisual.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = heroVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroCard.style.animation = "none";
    heroCard.style.transform = `rotateX(${y * -13}deg) rotateY(${x * 16}deg) translateY(-8px)`;
    heroVisual.style.setProperty("--pointer-x", `${(x + 0.5) * 100}%`);
    heroVisual.style.setProperty("--pointer-y", `${(y + 0.5) * 100}%`);
  });
  heroVisual.addEventListener("pointerleave", () => {
    heroCard.style.transform = "";
    heroCard.style.animation = "";
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

