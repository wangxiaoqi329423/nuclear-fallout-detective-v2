/* ============================================
   核沉降物的侦探 — 开场页面脚本
   ============================================ */

// --- DOM 引用 ---
const stageRadio    = document.getElementById("stage-radio");
const stagePhoto    = document.getElementById("stage-photo");
const stageIdentity = document.getElementById("stage-identity");
const radioTextEl   = document.getElementById("radio-text");
const photoTextEl   = document.getElementById("photo-text");
const btnStart      = document.getElementById("btn-start");
const introScene    = document.getElementById("intro-scene");
const introBg       = document.getElementById("intro-bg");
const introTextEl   = document.getElementById("intro-text");
const introHintEl   = document.getElementById("intro-hint");
const introSkip     = document.getElementById("intro-skip");
const introWave     = document.getElementById("intro-wave");

var introStep = 0;
var introTimers = [];
var introStarted = false;
var introClickLocked = false;
var activeTypingState = null;

// --- 工具函数 ---

function delay(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function getTypingDelay(ch, baseSpeed) {
  var speed = Math.max(baseSpeed || 80, 70);
  if (ch === "\n") return 220;
  if ("。！？；：……，、,.!?;:".indexOf(ch) !== -1) return 145;
  return speed;
}

function finishActiveTyping() {
  if (!activeTypingState || activeTypingState.done) return false;
  activeTypingState.skip();
  return true;
}

document.addEventListener("click", function (event) {
  if (finishActiveTyping()) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  }
}, true);

function typewriterToElement(el, text, speed) {
  if (!el) return Promise.resolve();
  if (activeTypingState && !activeTypingState.done) activeTypingState.skip();

  el.textContent = "";
  el.classList.add("typing");

  return new Promise(function (resolve) {
    var i = 0;
    var state = {
      el: el,
      text: text,
      done: false,
      timer: null,
      resolve: resolve,
      skip: function () {
        if (state.done) return;
        clearTimeout(state.timer);
        el.textContent = text;
        el.classList.remove("typing");
        state.done = true;
        if (activeTypingState === state) activeTypingState = null;
        resolve();
      }
    };

    activeTypingState = state;

    function tick() {
      if (state.done) return;
      if (i >= text.length) {
        el.classList.remove("typing");
        state.done = true;
        if (activeTypingState === state) activeTypingState = null;
        resolve();
        return;
      }
      var ch = text[i];
      el.textContent += ch;
      i++;
      state.timer = setTimeout(tick, getTypingDelay(ch, speed));
    }

    tick();
  });
}

/**
 * 打字机逐字输出
 * @param {HTMLElement} el  目标元素
 * @param {string}       text 要输出的文字
 * @param {number}       speed 每字间隔 (ms)
 */
function typeText(el, text, speed) {
  return typewriterToElement(el, text, speed || 80);
}

/**
 * 切换阶段
 * @param {HTMLElement} hideEl 要隐藏的阶段
 * @param {HTMLElement} showEl 要显示的新阶段
 */
function switchStage(hideEl, showEl) {
  return new Promise(function (resolve) {
    hideEl.classList.add("hidden");
    showEl.classList.remove("hidden");

    // 等待 CSS transition 完成
    var onEnd = function () {
      hideEl.removeEventListener("transitionend", onEnd);
      resolve();
    };
    hideEl.addEventListener("transitionend", onEnd);

    // 兜底：transition 未触发时也继续
    setTimeout(resolve, 900);
  });
}

// --- 阶段1：收音机 ---

/* ============================================
   开篇四幕引导
   ============================================ */

var introSlides = [
  {
    image: "assets/intro-radio.jpg",
    duration: 5000,
    className: "intro-step-1",
    lines: [
      [{ text: "你有没有怀疑过——" }],
      [{ text: "官方说的“" }, { text: "安全", red: true }, { text: "”，真的安全吗？" }]
    ]
  },
  {
    image: "assets/intro-radio-close.jpg",
    duration: 5000,
    className: "intro-step-2",
    wave: true,
    noise: true,
    lines: [
      [{ text: "滋...滋...滋..." }]
    ]
  },
  {
    image: "assets/intro-boat.jpg",
    duration: 10000,
    className: "intro-step-3",
    lines: [
      [{ text: "他们不想让你知道的事，" }],
      [{ text: "都在" }, { text: "这艘船上", red: true }, { text: "。" }]
    ]
  },
  {
    image: "",
    duration: 0,
    className: "intro-step-4",
    final: true,
    lines: [
      [{ text: "1954年，" }],
      [{ text: "一艘日本渔船意外揭开了" }],
      [{ text: "人类历史上最大规模的" }],
      [{ text: "真相隐瞒", red: true }, { text: "之一。" }],
      [{ text: "" }],
      [{ text: "现在，" }],
      [{ text: "你来做那个" }, { text: "打破谎言", red: true }, { text: "的人。" }]
    ]
  }
];

function clearIntroTimers() {
  for (var i = 0; i < introTimers.length; i++) clearTimeout(introTimers[i]);
  introTimers = [];
}

function setIntroTimer(fn, ms) {
  var timer = setTimeout(fn, ms);
  introTimers.push(timer);
  return timer;
}

function renderIntroLine(segments) {
  var line = document.createElement("div");
  line.className = "intro-line";
  introTextEl.appendChild(line);

  return new Promise(function (resolve) {
    var segmentIndex = 0;
    var charIndex = 0;
    var currentSpan = null;
    var done = false;
    var state = {
      done: false,
      skip: function () {
        if (done) return;
        line.innerHTML = "";
        for (var s = 0; s < segments.length; s++) {
          var span = document.createElement("span");
          if (segments[s].red) span.className = "intro-red";
          span.textContent = segments[s].text;
          line.appendChild(span);
        }
        line.classList.add("done");
        done = true;
        state.done = true;
        if (activeTypingState === state) activeTypingState = null;
        resolve();
      }
    };

    activeTypingState = state;

    function tick() {
      if (done) return;
      if (segmentIndex >= segments.length) {
        line.classList.add("done");
        done = true;
        state.done = true;
        if (activeTypingState === state) activeTypingState = null;
        resolve();
        return;
      }

      var segment = segments[segmentIndex];
      if (!currentSpan) {
        currentSpan = document.createElement("span");
        if (segment.red) currentSpan.className = "intro-red";
        line.appendChild(currentSpan);
      }

      if (charIndex < segment.text.length) {
        var ch = segment.text[charIndex];
        currentSpan.textContent += ch;
        charIndex++;
        setIntroTimer(tick, getTypingDelay(ch, 80));
      } else {
        segmentIndex++;
        charIndex = 0;
        currentSpan = null;
        setIntroTimer(tick, 80);
      }
    }

    tick();
  });
}

async function typeIntroSlide(slide) {
  for (var i = 0; i < slide.lines.length; i++) {
    await renderIntroLine(slide.lines[i]);
    await new Promise(function (resolve) {
      setIntroTimer(resolve, 130);
    });
  }
}

function showIntroStep(step) {
  if (!introScene || !introTextEl) return;

  clearIntroTimers();
  introStep = Math.max(0, Math.min(step, introSlides.length - 1));
  var slide = introSlides[introStep];

  introScene.className = "intro-scene " + slide.className;
  introTextEl.innerHTML = "";
  introTextEl.classList.toggle("intro-noise", !!slide.noise);
  if (introWave) introWave.classList.toggle("hidden", !slide.wave);
  if (introHintEl) introHintEl.classList.toggle("hidden", !!slide.final);
  if (btnStart) btnStart.classList.toggle("hidden", !slide.final);

  if (introBg) {
    if (slide.image) {
      introBg.src = slide.image;
      introBg.classList.remove("hidden");
    } else {
      introBg.removeAttribute("src");
      introBg.classList.add("hidden");
    }
  }

  typeIntroSlide(slide);

  if (!slide.final) {
    setIntroTimer(function () {
      showIntroStep(introStep + 1);
    }, slide.duration);
  }
}

function advanceIntro() {
  if (!introScene || introClickLocked || introStep >= introSlides.length - 1) return;
  introClickLocked = true;
  showIntroStep(introStep + 1);
  setIntroTimer(function () {
    introClickLocked = false;
  }, 260);
}

function skipIntro() {
  showIntroStep(3);
}

function startIntro() {
  if (!introScene || introStarted) return;
  introStarted = true;
  introScene.addEventListener("click", function (event) {
    if (event.target.closest("button")) return;
    advanceIntro();
  });
  if (introSkip) {
    introSkip.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      skipIntro();
    });
  }
  if (btnStart) {
    btnStart.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      clearIntroTimers();
      enterKuboHomeScene();
    });
  }
  showIntroStep(0);
}

async function runRadioStage() {
  await typeText(radioTextEl, "滋滋——", 60);
  await delay(300);

  await typeText(radioTextEl, "信号接入中……", 60);
  await delay(1000);

  await typeText(radioTextEl, "你有没有怀疑过——", 65);
  await delay(500);

  await typeText(radioTextEl, '官方说的“安全”，真的安全吗？', 65);
  await delay(1200);

  await switchStage(stageRadio, stagePhoto);
}

// --- 阶段2：历史照片 ---

async function runPhotoStage() {
  photoTextEl.classList.add("typing");
  photoTextEl.textContent = "";
  await delay(400);

  await typeText(photoTextEl, "1954年。", 80);
  await delay(600);

  await typeText(photoTextEl, "一艘日本渔船进入了核试验区。", 60);
  await delay(700);

  await typeText(photoTextEl, "船员以为那是雪。", 65);
  await delay(600);

  await typeText(photoTextEl, "其实，那是放射性沉降物。", 60);
  await delay(800);

  await typeText(photoTextEl, "他们不想让你知道的事，都在这艘船上。", 55);
  await delay(1500);

  await switchStage(stagePhoto, stageIdentity);
}

// --- 阶段3：玩家身份（静止页面，等玩家点击按钮） ---

function setupIdentityStage() {
  btnStart.addEventListener("click", function () {
    if (this.dataset.action) return;
    enterKuboHomeScene();
  });
}

/* ============================================
   调查点1：久保山家
   ============================================ */

// 从 intro 页面加载时，清除上一次游戏的旧状态，确保每次开始都是全新进度
if (document.getElementById("intro-scene") || document.getElementById("stage-radio")) {
  sessionStorage.removeItem("nfd_kubo_diary_collected");
  sessionStorage.removeItem("nfd_house_archive_stored");
  sessionStorage.removeItem("nfd_archive_collection_count");
  sessionStorage.removeItem("nfd_hospital_record_collected");
  sessionStorage.removeItem("nfd_hospital_archive_stored");
  sessionStorage.removeItem("nfd_lab_ash_sample_stored");
  sessionStorage.removeItem("nfd_lab_kimura_note_stored");
  sessionStorage.removeItem("nfd_hospital_comparison_shown");
}

var kuboDiaryCollected = sessionStorage.getItem("nfd_kubo_diary_collected") === "true";
var houseArchiveModalStage = "diary";
var houseArchiveStored = sessionStorage.getItem("nfd_house_archive_stored") === "true";
var archiveCollectionCount = Number(sessionStorage.getItem("nfd_archive_collection_count") || "0");
var hospitalRecordCollected = sessionStorage.getItem("nfd_hospital_record_collected") === "true";
var hospitalArchiveStored = sessionStorage.getItem("nfd_hospital_archive_stored") === "true";
var hospitalArchiveModalStage = "medical";
var labAshSampleStored = sessionStorage.getItem("nfd_lab_ash_sample_stored") === "true";
var labKimuraNoteStored = sessionStorage.getItem("nfd_lab_kimura_note_stored") === "true";
var labCurrentEvidenceType = "";
var archiveCollection = [];
var hospitalOfficialExtraUnlocked = hospitalRecordCollected;
var hospitalComparisonShown = sessionStorage.getItem("nfd_hospital_comparison_shown") === "true";

function syncArchiveCollection() {
  archiveCollection = [];
  if (houseArchiveStored) {
    archiveCollection.push({
      id: "001",
      source: "久保山家日记",
      keyline: "异常闪光、白色灰烬、脱发、皮肤灼烧感、肤色变黑。"
    });
  }
  if (hospitalArchiveStored) {
    archiveCollection.push({
      id: "002",
      source: "东京大学医院 久保山爱吉病历",
      keyline: "白血球1,900；骨髓细胞仅正常的1/10；体表残留放射性；累计全身剂量250–330rad。"
    });
  }
  if (labAshSampleStored) {
    archiveCollection.push({
      id: "003",
      source: "灰烬样本分析",
      keyline: "珊瑚基质 + 高浓度裂变产物。"
    });
  }
  if (labKimuraNoteStored) {
    archiveCollection.push({
      id: "004",
      source: "木村健二郎实验笔记",
      keyline: "铀-237鉴定，揭露污染源头。"
    });
  }
  archiveCollectionCount = archiveCollection.length;
  sessionStorage.setItem("nfd_archive_collection_count", String(archiveCollectionCount));
  return archiveCollection;
}

syncArchiveCollection();

function buildKuboHomeScene() {
  if (document.getElementById("stage-kubo-home")) return;

  var scene = document.createElement("section");
  scene.id = "stage-kubo-home";
  scene.className = "kubo-stage house-image-scene hidden";
  scene.innerHTML =
    '<img class="house-bg" src="assets/scene-house.png" alt="久保山家室内场景">' +
    '<div class="house-overlay"></div>' +
    '<header class="kubo-topbar house-topbar" aria-hidden="true">' +
      '<div><h1>调查点1：久保山家</h1><p>已收集证据：<strong id="kubo-evidence-count">0</strong> / <strong>1</strong></p></div>' +
    '</header>' +
    '<div class="house-info">' +
      '<strong><span class="house-pin" aria-hidden="true"></span>当前位置：久保山家</strong>' +
      '<p id="kubo-task-text">寻找船员的日记，了解他在事件中的经历。</p>' +
    '</div>' +
    '<button class="kubo-diary house-hotspot" id="kubo-diary" type="button" aria-label="点击查看日记" data-action="open-diary">' +
      '<span class="house-hotspot-label">点击查看日记</span><span class="house-hotspot-line"></span><span class="house-hotspot-arrow">↓</span><span class="house-hotspot-finger">☝</span><b class="evidence-stamp">已调查</b>' +
    '</button>' +
    '<div class="house-side-stack">' +
      '<button class="kubo-official-tab house-official-tab house-side-tab house-side-tab--official" id="kubo-official-tab" type="button">官方<br>说法</button>' +
      '<button class="house-side-tab house-side-tab--archive" id="house-archive-tab" type="button">档案集<span class="house-side-tab-count" id="house-archive-count">0</span></button>' +
    '</div>' +
    '<footer class="kubo-bottom house-bottombar">' +
      '<p class="kubo-warning" id="kubo-warning"></p>' +
      '<button class="kubo-next house-next-btn" id="kubo-next" type="button" data-action="go-hospital">前往医院调查 &gt;</button>' +
    '</footer>' +
    '<div class="diary-modal hidden" id="kubo-diary-modal"><div class="diary-modal-backdrop" id="kubo-diary-backdrop"></div><div class="diary-modal-content" id="kubo-diary-content"><button class="diary-modal-close" id="kubo-diary-close" type="button">×</button><div class="diary-image-stage" id="diary-image-stage"><img class="diary-modal-image" id="kubo-diary-image" src="assets/diary-page.png" alt="船员日记摘录"><button class="diary-modal-action" id="kubo-collect-diary" type="button" data-action="collect-diary">收入档案</button></div><div class="archive-card-stage hidden" id="house-archive-card-stage"><div class="archive-card-wrap"><img class="archive-card-image" src="assets/archive-card.png" alt=""><div class="archive-card-overlay"><h2 class="archive-card-title">档案卡 #001</h2><p class="archive-card-source">来源：久保山家日记</p><p class="archive-card-keyline">关键信息：异常闪光、白色灰烬、脱发、皮肤灼烧感、肤色变黑。</p></div></div><button class="archive-card-action" id="house-store-archive" type="button" data-action="store-diary-archive">存档</button></div></div></div>' +
    '<div class="archive-collection-panel hidden" id="house-archive-panel"><div class="archive-collection-backdrop" id="house-archive-panel-backdrop"></div><div class="archive-collection-card"><button class="diary-modal-close" id="house-archive-panel-close" type="button">×</button><h2>档案集</h2><div id="house-archive-panel-body"></div></div></div>' +
    '<div class="kubo-modal hidden" id="kubo-official-modal"><div class="kubo-modal-card official"><button class="kubo-modal-close" id="kubo-official-close" type="button">×</button><h2>美国原子能委员会声明</h2><p>“第五福龙丸船员受到的影响是有限的。<br>放射性水平远低于可能造成严重危害的阈值。”</p><small>这是一份官方声明。你需要用调查材料判断它是否可信。</small></div></div>';

  document.body.appendChild(scene);

  document.getElementById("kubo-diary").addEventListener("click", function () {
    if (this.dataset.action) return;
    openKuboDiaryPanel();
  });
  document.getElementById("kubo-diary-close").addEventListener("click", closeKuboDiaryPanel);
  document.getElementById("kubo-diary-backdrop").addEventListener("click", closeKuboDiaryPanel);
  document.getElementById("kubo-diary-image").addEventListener("error", function () {
    if (this.getAttribute("src") !== "assets/diary-page.jpg") {
      this.src = "assets/diary-page.jpg";
      this.classList.add("diary-image--jpg");
    }
  });
  document.getElementById("kubo-collect-diary").addEventListener("click", function () {
    if (this.dataset.action) return;
    collectKuboDiary();
  });
  document.getElementById("house-store-archive").addEventListener("click", function () {
    if (this.dataset.action) return;
    storeKuboDiaryArchive();
  });
  document.getElementById("kubo-official-tab").addEventListener("click", function () {
    document.getElementById("kubo-official-modal").classList.remove("hidden");
  });
  document.getElementById("house-archive-tab").addEventListener("click", openHouseArchiveCollection);
  document.getElementById("house-archive-panel-close").addEventListener("click", closeHouseArchiveCollection);
  document.getElementById("house-archive-panel-backdrop").addEventListener("click", closeHouseArchiveCollection);
  document.getElementById("kubo-official-close").addEventListener("click", function () {
    document.getElementById("kubo-official-modal").classList.add("hidden");
  });
  document.getElementById("kubo-next").addEventListener("click", function () {
    if (this.dataset.action) return;
    goToHospitalFromKubo();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeKuboDiaryPanel();
  });

  updateKuboHomeState();
}

function enterKuboHomeScene() {
  clearIntroTimers();
  buildKuboHomeScene();
  if (introScene) introScene.classList.add("hidden");
  if (stageIdentity) stageIdentity.classList.add("hidden");
  var kuboStage = document.getElementById("stage-kubo-home");
  if (kuboStage) kuboStage.classList.remove("hidden");
  updateKuboHomeState();
}

function updateKuboHomeState() {
  var countEl = document.getElementById("kubo-evidence-count");
  if (!countEl) return;

  countEl.textContent = kuboDiaryCollected ? "1" : "0";
  document.getElementById("kubo-diary").classList.toggle("collected", kuboDiaryCollected);
  var diaryAction = document.getElementById("kubo-collect-diary");
  if (diaryAction) {
    diaryAction.textContent = "收入档案";
    diaryAction.classList.remove("diary-image-action--disabled");
  }
  var archiveCount = document.getElementById("house-archive-count");
  if (archiveCount) {
    archiveCount.textContent = String(archiveCollectionCount);
    archiveCount.classList.toggle("visible", archiveCollectionCount > 0);
  }
  var archiveTab = document.getElementById("house-archive-tab");
  if (archiveTab) archiveTab.classList.toggle("stored", houseArchiveStored);
  document.getElementById("kubo-next").classList.add("enabled");
  document.getElementById("kubo-task-text").textContent = kuboDiaryCollected ?
    "日记已收入证据。下一步，去医院核对身体损伤记录。" :
    "寻找船员的日记，了解他在事件中的经历。";
}

function openKuboDiaryPanel() {
  var diary = document.getElementById("kubo-diary");
  diary.classList.remove("pressed");
  void diary.offsetWidth;
  diary.classList.add("pressed");
  showHouseArchiveStage("diary");
  document.getElementById("kubo-diary-modal").classList.remove("hidden");
}

function closeKuboDiaryPanel() {
  document.getElementById("kubo-diary-modal").classList.add("hidden");
}

function showHouseArchiveStage(stage) {
  houseArchiveModalStage = stage;
  var diaryStage = document.getElementById("diary-image-stage");
  var cardStage = document.getElementById("house-archive-card-stage");
  if (diaryStage) diaryStage.classList.toggle("hidden", stage !== "diary");
  if (cardStage) cardStage.classList.toggle("hidden", stage !== "archive");
}

function collectKuboDiary() {
  showHouseArchiveStage("archive");
}

function storeKuboDiaryArchive() {
  if (!kuboDiaryCollected) {
    kuboDiaryCollected = true;
    sessionStorage.setItem("nfd_kubo_diary_collected", "true");
    sessionStorage.setItem("nfd_prior_evidence_complete", "true");
  }
  if (!houseArchiveStored) {
    houseArchiveStored = true;
    sessionStorage.setItem("nfd_house_archive_stored", "true");
  }
  syncArchiveCollection();
  closeKuboDiaryPanel();
  updateKuboHomeState();
}

function openHouseArchiveCollection() {
  var panel = document.getElementById("house-archive-panel");
  var body = document.getElementById("house-archive-panel-body");
  if (!panel || !body) return;
  if (houseArchiveStored) {
    body.innerHTML =
      '<p class="archive-collection-count">已收录档案：' + archiveCollectionCount + '份</p>' +
      '<div class="archive-collection-entry"><strong>档案卡 #001</strong><span>来源：久保山家日记</span><p>关键信息：异常闪光、白色灰烬、脱发、皮肤灼烧感、肤色变黑。</p></div>';
  } else {
    body.innerHTML = '<p class="archive-collection-empty">档案集为空<br>请先调查并存档证据。</p>';
  }
  panel.classList.remove("hidden");
}

function closeHouseArchiveCollection() {
  var panel = document.getElementById("house-archive-panel");
  if (panel) panel.classList.add("hidden");
}

function goToHospitalFromKubo() {
  if (!kuboDiaryCollected) {
    var warning = document.getElementById("kubo-warning");
    if (warning) {
      warning.textContent = "你跳过了船员日记。这会让后续证据链少一块。";
      setTimeout(function () {
        warning.textContent = "";
      }, 2000);
    }
  }
  enterImmersiveHospitalScene();
}

/* ============================================
   调查点2：东京大学医院
   ============================================ */

function buildImmersiveHospitalScene() {
  if (document.getElementById("stage-hospital-immersive")) return;

  var scene = document.createElement("section");
  scene.id = "stage-hospital-immersive";
  scene.className = "hospital-immersive hospital-image-scene hidden";
  scene.innerHTML =
    '<img class="hospital-bg" src="assets/scene-hospital.png" alt="东京大学医院病房">' +
    '<div class="hospital-overlay"></div>' +
    '<div class="hospital-location-info"><strong><span class="house-pin" aria-hidden="true"></span>当前位置：东京大学医院</strong><p id="hospital-i-task">调查船员的身体状况，获取医学记录。</p></div>' +
    '<button class="hospital-record-hotspot" id="hospital-record-folder" type="button" data-action="open-record" aria-label="查看东京大学医院病历夹"></button>' +
    '<div class="house-side-stack hospital-side-stack">' +
      '<button class="hospital-official-tab house-side-tab house-side-tab--official" id="hospital-official-tab" type="button">官方<br>说法</button>' +
      '<button class="house-side-tab house-side-tab--archive" id="hospital-archive-tab" type="button">档案集<span class="house-side-tab-count" id="hospital-archive-count">0</span></button>' +
    '</div>' +
    '<footer class="hospital-i-bottom hospital-bottom-bar"><p class="hospital-i-warning" id="hospital-i-warning"></p><button class="hospital-i-next hospital-next-btn" id="hospital-i-next" type="button" data-action="go-lab">前往实验室调查 &gt;</button></footer>' +
    '<div class="medical-modal hidden" id="hospital-record-modal"><div class="medical-modal-backdrop" id="hospital-record-backdrop"></div><div class="medical-modal-content"><button class="medical-modal-close" id="hospital-record-close" type="button">×</button><div class="medical-placeholder" id="hospital-medical-stage"><img class="medical-record-image" src="assets/hospital-record.png" alt="东京大学医院病历"><button class="medical-modal-action" id="hospital-collect-record" type="button" data-action="collect-record">收入证据</button></div><div class="archive-card-stage hidden" id="hospital-archive-card-stage"><div class="archive-card-wrap hospital-archive-card-wrap"><img class="archive-card-image" src="assets/archive-card.png" alt=""><div class="archive-card-overlay hospital-card-overlay"><h2 class="archive-card-title">档案卡 #002</h2><p class="archive-card-source">来源：东京大学医院 久保山爱吉病历</p><div class="archive-card-keyline hospital-card-keyline"><strong>关键信息：</strong><br>白血球1,900（正常下限一半以下）<br>骨髓细胞仅正常的1/10<br>体表残留放射性9mR/h（16天后仍超标）<br>累计全身剂量250–330rad<br>内部被曝：铀-237、锶-90检出<br><br><strong>证伪指向：</strong>官方“低危害”“局部影响”“化学作用”均不成立。</div></div></div><button class="archive-card-action" id="hospital-store-archive" type="button" data-action="store-hospital-archive">存档</button></div></div></div>' +
    '<div class="archive-collection-panel hidden" id="hospital-archive-panel"><div class="archive-collection-backdrop" id="hospital-archive-panel-backdrop"></div><div class="archive-collection-card"><button class="diary-modal-close" id="hospital-archive-panel-close" type="button">×</button><h2>档案集</h2><div id="hospital-archive-panel-body"></div></div></div>' +
    '<div class="hospital-i-modal hidden" id="hospital-official-modal"><div class="hospital-i-card official"><button class="hospital-i-close" id="hospital-official-close" type="button">×</button><h2>官方说法</h2><h3>美国原子能委员会声明</h3><p>“第五福龙丸船员受到的影响是有限的。放射性水平远低于可能造成严重危害的阈值。”</p><h3>美国原子能委员会补充说明</h3><p>“日本船员的皮肤损伤可能主要源于珊瑚灰的化学刺激，而非放射性。”</p><div class="hospital-extra-official" id="hospital-extra-official"><h3>美国原子能委员会·后续声明（1954年4月后）</h3><p>“对日本渔民的初步医学检查显示，其症状主要源于珊瑚灰的化学刺激，而非放射性。美国专家认为，这些人的长期健康风险微不足道。”</p><small>此说法与东京大学医院病历存在明显冲突。</small></div></div></div>' +
    '<div class="hospital-i-modal hidden" id="hospital-comparison-modal"><div class="hospital-i-card comparison"><button class="hospital-i-close" id="hospital-comparison-close" type="button">×</button><h2>将医学事实与官方声明对照</h2><p>16天后，体内仍有放射性残留。<br>如果只是“珊瑚灰”，为什么会有铀-237？</p><p>——实验室或许有答案。</p></div></div>' +
    '<div class="hospital-tooltip" id="hospital-tooltip"></div>';

  document.body.appendChild(scene);

  document.getElementById("hospital-record-folder").addEventListener("click", function () {
    if (this.dataset.action) return;
    openHospitalRecordPanel();
  });
  document.getElementById("hospital-record-close").addEventListener("click", closeHospitalRecordPanel);
  document.getElementById("hospital-record-backdrop").addEventListener("click", closeHospitalRecordPanel);
  document.getElementById("hospital-collect-record").addEventListener("click", function () {
    if (this.dataset.action) return;
    collectHospitalRecord();
  });
  document.getElementById("hospital-store-archive").addEventListener("click", function () {
    if (this.dataset.action) return;
    storeHospitalArchive();
  });
  document.getElementById("hospital-official-tab").addEventListener("click", function () {
    document.getElementById("hospital-official-modal").classList.remove("hidden");
  });
  document.getElementById("hospital-archive-tab").addEventListener("click", openHospitalArchiveCollection);
  document.getElementById("hospital-archive-panel-close").addEventListener("click", closeHospitalArchiveCollection);
  document.getElementById("hospital-archive-panel-backdrop").addEventListener("click", closeHospitalArchiveCollection);
  document.getElementById("hospital-official-close").addEventListener("click", function () {
    document.getElementById("hospital-official-modal").classList.add("hidden");
  });
  document.getElementById("hospital-comparison-close").addEventListener("click", function () {
    document.getElementById("hospital-comparison-modal").classList.add("hidden");
  });
  document.getElementById("hospital-i-next").addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    continueFromHospitalToLab();
  });

  bindHospitalOptionalDetails();
  updateHospitalState();
}

function enterImmersiveHospitalScene() {
  buildImmersiveHospitalScene();
  var kubo = document.getElementById("stage-kubo-home");
  if (kubo) kubo.classList.add("hidden");
  var hospitalStage = document.getElementById("stage-hospital-immersive");
  if (hospitalStage) hospitalStage.classList.remove("hidden");
  updateHospitalState();
}

function updateHospitalState() {
  var recordFolder = document.getElementById("hospital-record-folder");
  if (!recordFolder) return;
  syncArchiveCollection();
  recordFolder.classList.toggle("collected", hospitalRecordCollected);
  document.getElementById("hospital-i-next").classList.add("enabled");
  document.getElementById("hospital-i-task").textContent = hospitalRecordCollected ?
    "病历已收入档案。继续追踪灰烬与放射性来源。" :
    "调查船员的身体状况，获取医学记录。";
  var archiveCount = document.getElementById("hospital-archive-count");
  if (archiveCount) {
    archiveCount.textContent = String(archiveCollection.length);
    archiveCount.classList.toggle("visible", archiveCollection.length > 0);
  }
  var archiveTab = document.getElementById("hospital-archive-tab");
  if (archiveTab) archiveTab.classList.toggle("stored", hospitalArchiveStored);
  document.getElementById("hospital-extra-official").classList.toggle("unlocked", hospitalRecordCollected);
}

function openHospitalRecordPanel() {
  var folder = document.getElementById("hospital-record-folder");
  folder.classList.remove("pressed");
  void folder.offsetWidth;
  folder.classList.add("pressed");
  showHospitalArchiveStage("medical");
  document.getElementById("hospital-record-modal").classList.remove("hidden");
}

function closeHospitalRecordPanel() {
  document.getElementById("hospital-record-modal").classList.add("hidden");
}

function showHospitalArchiveStage(stage) {
  hospitalArchiveModalStage = stage;
  var medicalStage = document.getElementById("hospital-medical-stage");
  var cardStage = document.getElementById("hospital-archive-card-stage");
  if (medicalStage) medicalStage.classList.toggle("hidden", stage !== "medical");
  if (cardStage) cardStage.classList.toggle("hidden", stage !== "archive");
}

function collectHospitalRecord() {
  showHospitalArchiveStage("archive");
}

function storeHospitalArchive() {
  var firstCollect = !hospitalRecordCollected;
  if (!hospitalRecordCollected) {
    hospitalRecordCollected = true;
    hospitalOfficialExtraUnlocked = true;
    sessionStorage.setItem("nfd_hospital_record_collected", "true");
    sessionStorage.setItem("nfd_prior_evidence_complete", "true");
  }
  if (!hospitalArchiveStored) {
    hospitalArchiveStored = true;
    sessionStorage.setItem("nfd_hospital_archive_stored", "true");
  }
  syncArchiveCollection();
  closeHospitalRecordPanel();
  updateHospitalState();
  if (firstCollect && !hospitalComparisonShown) {
    hospitalComparisonShown = true;
    sessionStorage.setItem("nfd_hospital_comparison_shown", "true");
    setTimeout(function () {
      document.getElementById("hospital-comparison-modal").classList.remove("hidden");
    }, 350);
  }
}

function openHospitalArchiveCollection() {
  var panel = document.getElementById("hospital-archive-panel");
  var body = document.getElementById("hospital-archive-panel-body");
  if (!panel || !body) return;
  syncArchiveCollection();
  if (archiveCollection.length) {
    var html = '<p class="archive-collection-count">已收录档案：' + archiveCollection.length + '份</p>';
    for (var i = 0; i < archiveCollection.length; i++) {
      html += '<div class="archive-collection-entry"><strong>档案卡 #' + archiveCollection[i].id + '</strong><span>来源：' + archiveCollection[i].source + '</span></div>';
    }
    body.innerHTML = html;
  } else {
    body.innerHTML = '<p class="archive-collection-empty">档案集为空<br>请先调查并存档证据。</p>';
  }
  panel.classList.remove("hidden");
}

function closeHospitalArchiveCollection() {
  var panel = document.getElementById("hospital-archive-panel");
  if (panel) panel.classList.add("hidden");
}

function continueFromHospitalToLab() {
  sessionStorage.setItem("nfd_prior_evidence_complete", "true");
  if (!hospitalRecordCollected) {
    var warning = document.getElementById("hospital-i-warning");
    if (warning) {
      warning.textContent = "你跳过了医院病历。医学证据暂时缺失。";
      setTimeout(function () {
        warning.textContent = "";
      }, 2000);
    }
  }
  window.location.assign("lab.html");
}

function bindHospitalOptionalDetails() {
  var details = [
    { selector: ".hospital-i-radio", text: "美国政府今日表示，太平洋核试验未造成人员伤亡，日本渔船的情况正在调查中。" },
    { selector: ".hospital-i-lilies", text: "久保山生前最爱百合花。花已枯萎，无人更换。" },
    { selector: ".nurse-note-i", text: "3月23日，患者问我：“我会死吗？”我答不出。他的白细胞还在降。" }
  ];
  for (var i = 0; i < details.length; i++) {
    (function (item) {
      var el = document.querySelector(item.selector);
      if (!el) return;
      el.addEventListener("click", function (e) {
        var tip = document.getElementById("hospital-tooltip");
        tip.textContent = item.text;
        tip.classList.add("visible");
        tip.style.left = Math.min(e.clientX + 12, window.innerWidth - 240) + "px";
        tip.style.top = Math.max(e.clientY - 44, 86) + "px";
        clearTimeout(tip._timer);
        tip._timer = setTimeout(function () {
          tip.classList.remove("visible");
        }, 3200);
      });
    })(details[i]);
  }
}

// --- 入口 ---

if (introScene && btnStart) {
  startIntro();
} else if (stageRadio && stagePhoto && stageIdentity && btnStart) {
  (async function init() {
    setupIdentityStage();

    await runRadioStage();
    await runPhotoStage();
  })();
}

/* ============================================
   全局事件委托 — 导航跳转
   ============================================ */

document.addEventListener("click", function(event) {
  var target = event.target.closest("[data-action]");
  if (!target) return;
  var action = target.dataset.action;
  console.log("[nav] data-action:", action);

  switch (action) {
    case "go-kubo":
      console.log("→ go-kubo: enterKuboHomeScene");
      enterKuboHomeScene();
      break;
    case "go-hospital":
      console.log("→ go-hospital: goToHospitalFromKubo");
      goToHospitalFromKubo();
      break;
    case "go-lab":
      console.log("→ go-lab: continueFromHospitalToLab");
      continueFromHospitalToLab();
      break;
    case "open-diary":
      console.log("→ open-diary: openKuboDiaryPanel");
      openKuboDiaryPanel();
      break;
    case "collect-diary":
      console.log("→ collect-diary: collectKuboDiary");
      collectKuboDiary();
      break;
    case "store-diary-archive":
      console.log("→ store-diary-archive: storeKuboDiaryArchive");
      storeKuboDiaryArchive();
      break;
    case "open-record":
      console.log("→ open-record: openHospitalRecordPanel");
      openHospitalRecordPanel();
      break;
    case "collect-record":
      console.log("→ collect-record: collectHospitalRecord");
      collectHospitalRecord();
      break;
    case "store-hospital-archive":
      console.log("→ store-hospital-archive: storeHospitalArchive");
      storeHospitalArchive();
      break;
    default:
      // data-action may be handled by lab IIFE
      break;
  }
});

/* ============================================
   调查点3：东京大学化学实验室
   ============================================ */

(function setupLabStage() {
  var labScene = document.getElementById("lab-scene");
  if (!labScene) return;

  var legacyTopBar = document.querySelector(".top-bar");
  if (legacyTopBar) legacyTopBar.remove();

  labScene.className = "room lab-room lab-image-scene";
  labScene.innerHTML =
    '<img class="lab-bg" src="assets/scene-lab.png" alt="东京大学化学实验室">' +
    '<div class="lab-image-overlay"></div>' +
    '<div class="lab-location-info"><strong><span class="house-pin" aria-hidden="true"></span>当前位置：东京大学化学实验室</strong><p>分析灰烬样本，核对木村健二郎的实验记录。</p></div>' +
    '<button class="lab-record-hotspot lab-record-hotspot--note" id="kimura-note" type="button" aria-label="木村健二郎实验笔记" data-action="collect-note"></button>' +
    '<button class="lab-record-hotspot lab-record-hotspot--ash" id="ash-sample" type="button" aria-label="灰烬样本分析" data-action="collect-ash"></button>' +
    '<div class="house-side-stack lab-side-stack">' +
      '<button class="house-side-tab house-side-tab--official" id="lab-btn-official" type="button" data-action="show-official">官方<br>说法</button>' +
      '<button class="house-side-tab house-side-tab--archive" id="lab-archive-tab" type="button" data-action="show-lab-archive">档案集<span class="house-side-tab-count" id="lab-archive-count">0</span></button>' +
    '</div>' +
    '<p class="lab-skip-warning" id="lab-skip-warning"></p>';

  if (!document.getElementById("lab-evidence-modal")) {
    labScene.insertAdjacentHTML("afterend",
      '<div class="lab-evidence-modal hidden" id="lab-evidence-modal"><div class="lab-evidence-modal-backdrop" id="lab-evidence-backdrop"></div><div class="lab-evidence-modal-content"><button class="lab-evidence-modal-close" id="lab-evidence-close" type="button">×</button><div class="lab-evidence-image-stage" id="lab-evidence-image-stage"><img class="lab-evidence-image" id="lab-evidence-image" src="" alt=""><button class="lab-evidence-action" id="lab-evidence-collect" type="button" data-action="lab-evidence-to-card">收入证据</button></div><div class="archive-card-stage hidden" id="lab-new-archive-card-stage"><div class="archive-card-wrap lab-new-archive-card-wrap"><img class="archive-card-image" src="assets/archive-card.png" alt=""><div class="archive-card-overlay lab-card-overlay"><h2 class="archive-card-title" id="lab-new-card-title">档案卡 #003</h2><p class="archive-card-source" id="lab-new-card-source">来源：灰烬样本分析</p><p class="archive-card-keyline" id="lab-new-card-info">关键信息：</p></div></div><button class="archive-card-action" id="lab-store-archive" type="button" data-action="store-lab-archive">存档</button></div></div></div>' +
      '<div class="archive-collection-panel hidden" id="lab-archive-panel"><div class="archive-collection-backdrop" id="lab-archive-panel-backdrop"></div><div class="archive-collection-card"><button class="diary-modal-close" id="lab-archive-panel-close" type="button">×</button><h2>档案集</h2><div id="lab-archive-panel-body"></div></div></div>'
    );
  }

  var ashButton = document.getElementById("ash-sample");
  var noteButton = document.getElementById("kimura-note");
  var evidenceCounter = document.getElementById("lab-evidence-count");
  var readingPanel = document.getElementById("lab-reading");
  var readingTitle = document.getElementById("lab-reading-title");
  var readingText = document.getElementById("lab-reading-text");
  var readingClose = document.getElementById("lab-reading-close");
  var archiveOverlay = document.getElementById("lab-archive-overlay");
  var cardId = document.getElementById("lab-card-id");
  var cardSource = document.getElementById("lab-card-source");
  var cardInfo = document.getElementById("lab-card-info");
  var cardClose = document.getElementById("lab-card-close");
  var compareModal = document.getElementById("lab-compare-modal");
  var compareClose = document.getElementById("lab-compare-close");
  var officialButton = document.getElementById("lab-btn-official");
  var officialPanel = document.getElementById("lab-official-panel");
  var officialClose = document.getElementById("lab-official-close");
  var officialOverlay = officialPanel.querySelector(".official-panel-overlay");
  var officialExtraDivider = document.getElementById("official-extra-divider");
  var officialExtraStatement = document.getElementById("official-extra-statement");
  var bottomAction = document.getElementById("lab-bottom-action");
  var pairingButton = document.getElementById("lab-to-pairing");
  var labEvidenceModal = document.getElementById("lab-evidence-modal");
  var labEvidenceImageStage = document.getElementById("lab-evidence-image-stage");
  var labEvidenceImage = document.getElementById("lab-evidence-image");
  var labNewArchiveStage = document.getElementById("lab-new-archive-card-stage");
  var labNewCardTitle = document.getElementById("lab-new-card-title");
  var labNewCardSource = document.getElementById("lab-new-card-source");
  var labNewCardInfo = document.getElementById("lab-new-card-info");
  var labArchivePanel = document.getElementById("lab-archive-panel");
  var labArchivePanelBody = document.getElementById("lab-archive-panel-body");
  var labArchiveCount = document.getElementById("lab-archive-count");
  var labSkipWarning = document.getElementById("lab-skip-warning");
  var pairingScreen = document.getElementById("pairing-screen");
  var pairingCompleteCount = document.getElementById("pairing-complete-count");
  var pairingErrorCount = document.getElementById("pairing-error-count");
  var pairingFeedback = document.getElementById("pairing-feedback");
  var endingScreen = document.getElementById("ending-screen");
  var endingTitle = document.getElementById("ending-title");
  var endingText = document.getElementById("ending-text");
  var selectedReportPath = sessionStorage.getItem("nfd_selected_report_path_v2") || "";
  var officeChoiceLocked = selectedReportPath !== "";
  var hasEditorCalled = false;
  var officeDialogueStep = "idle";
  var officeNoteReady = false;
  var officeNoteOpened = false;
  var recordsRoomState = {
    archiveStepMode: "footnotes",
    currentMatchingIndex: 0,
    recordsMatchedOrder: [],
    archiveIntroShown: false,
    footnotesViewed: {},
    footnoteCount: 0,
    selectedOfficialCard: null,
    matchedPairs: {},
    matchedPairCount: 0,
    pairingErrorCount: 0,
    consecutivePairingErrors: 0,
    editorHintShown: false,
    draftGenerated: false,
    introPlayed: false,
    hintTimer: null
  };

  var recordsFootnotes = [
    { id: "f1", icon: "信封", source: "久保山家", text: "妻子的便条：“丈夫临终说：不要让我的死白费。”" },
    { id: "f2", icon: "毛线球", source: "久保山家", text: "未完成的红色毛衣。" },
    { id: "f3", icon: "钢笔", source: "医院", text: "熊取医生手记：“患者问我：我会死吗？我答不出。”" },
    { id: "f4", icon: "护士帽", source: "医院", text: "护士便签：“他最喜欢百合。今天他昏迷了。”" },
    { id: "f5", icon: "仪表", source: "实验室", text: "盖革计数器原始记录：“稀释1000倍后仍超1000计数/分钟。”" },
    { id: "f6", icon: "手稿", source: "实验室", text: "木村笔记草稿：“铀-237不会说谎。”" }
  ];

  var recordsOfficialCards = [
    { id: "A", title: "官方声明A", text: "“放射性沉降物的水平远低于可能对人体、动物或作物造成危害的阈值。”" },
    { id: "B", title: "官方声明B", text: "“日本船员的皮肤损伤主要是由于珊瑚灰的化学作用，而非放射性。”" },
    { id: "C", title: "官方声明C", text: "“影响范围有限，未超出安全区域。风向的意外转变导致了这次事件。”" },
    { id: "D", title: "官方声明D", text: "“这艘日本渔船可能进入了禁区。有迹象表明，它可能是一艘‘红色间谍船’。”" }
  ];

  var recordsTruthCards = [
    { id: "A", title: "真实记录1", text: "“久保山爱吉全身累计辐射剂量250–330 rad，白细胞降至1,900，骨髓抑制，16天后体表仍残留放射性。”" },
    { id: "B", title: "真实记录2", text: "“灰烬中检出铀-237，只能由快中子轰击铀-238产生。氢弹使用了天然铀外壳，污染来自核裂变，不是珊瑚灰。”" },
    { id: "C", title: "真实记录3", text: "“官方划定的‘危险区域’为爆炸点周围450海里。但‘第五福龙丸’位于该区域之外，仍遭受严重辐射。事后美国扩大禁区，证明原区域不足以保障安全。”" },
    { id: "D", title: "真实记录4", text: "“久保山等船员家境贫寒，出海是为谋生。出发前，妻子借钱购买橡胶靴和干粮。他们从未收到任何警告，也绝非间谍。”" }
  ];

  var recordsErrorHints = [
    "病历上写着‘白细胞1,900’，距离爆炸已经16天了。官方的‘低危害’和这个数字对得上吗？",
    "木村教授从灰烬里找到了铀-237。那是核裂变的铁证，不是珊瑚灰。",
    "官方事后扩大了禁区，这本身说明原来的‘安全范围’不够大。渔船在禁区外被污染，证明影响范围远超官方所说。",
    "日记里写过，妻子借钱给他买橡胶靴。他是为了养家才出海的，不是间谍。斯特劳斯的指控没有任何证据。"
  ];

  var recordsSuccessMessages = {
    A: "官方说‘安全’，但久保山的身体说‘不’。",
    B: "珊瑚灰只是载体，真正致命的是铀-237。",
    C: "禁区外也遭殃，官方划的安全线根本不够。",
    D: "他不是间谍。他是一个借钱买靴子的父亲。"
  };

  var recordsDraftText = "标题：官方“安全”声明与事实的裂痕\n\n1954年3月1日，美国在比基尼环礁引爆“布拉沃”氢弹。官方称放射性沉降物“远低于危害阈值”。然而，本调查获得的医学记录显示，日本渔船“第五福龙丸”船员久保山爱吉全身累计辐射达250–330 rad，白细胞降至1,900，骨髓抑制，16天后体表仍残留放射性。\n\n官方将船员的皮肤损伤归因于“珊瑚灰的化学作用”。但东京大学木村健二郎教授从灰烬中分离出铀-237——核裂变的独特产物，证明污染来自铀外壳的裂变，而非普通珊瑚。\n\n官方称影响“局部、可控”，并划定450海里禁区。但“第五福龙丸”位于禁区之外，仍遭受严重辐射。事后美国被迫扩大禁区，证明原有安全范围根本不足。\n\n最令人愤怒的是，AEC主席斯特劳斯竟暗示这艘渔船是“红色间谍船”。事实是，船员们家境贫寒，出海只为谋生。久保山出发前，妻子借钱为他买橡胶靴。他们从未收到任何警告。\n\n这些矛盾不是偶然。它们指向一个事实：官方叙事隐瞒了核试验的真实代价，甚至不惜污蔑受害者。";
  var finalInvestigationPath = "";
  var reportGenerated = false;
  var historyTruthViewed = false;
  var reportGenerationStarted = false;
  var reportGenerationProgress = 0;
  var reportGenerationDone = false;
  var truthRevealStarted = false;
  var truthRevealStep = 0;
  var truthRevealDone = false;
  var truthOfficialKillTruthShown = false;
  var truthOfficialKillTruthClicked = false;
  var shareCardGenerated = false;
  var completedPaths = [];
  var gameStartTime = Number(sessionStorage.getItem("nfd_game_start_time")) || Date.now();
  var shareImageCanvas = null;
  var lastShareCardBlob = null;

  sessionStorage.setItem("nfd_game_start_time", String(gameStartTime));

  var labState = {
    ashSampleCollected: labAshSampleStored,
    kimuraNoteCollected: labKimuraNoteStored,
    compareShown: false,
    priorEvidenceComplete: document.referrer.indexOf("hospital.html") !== -1 ||
      sessionStorage.getItem("nfd_prior_evidence_complete") === "true" ||
      localStorage.getItem("nfd_prior_evidence_complete") === "true"
  };

  if (document.referrer.indexOf("hospital.html") !== -1) {
    sessionStorage.setItem("nfd_prior_evidence_complete", "true");
    localStorage.setItem("nfd_prior_evidence_complete", "true");
  }

  var pairingState = {
    selectedLeft: null,
    completed: 0,
    errors: 0,
    matchedPairs: {}
  };

  var labEvidence = {
    ash: {
      button: ashButton,
      stateKey: "ashSampleCollected",
      image: "assets/ash-sample-report.png",
      alt: "灰烬样本分析图",
      cardId: "档案卡 #003",
      source: "灰烬样本分析",
      info: "关键信息：珊瑚基质 + 高浓度裂变产物 → 官方“化学灼伤”解释不成立"
    },
    note: {
      button: noteButton,
      stateKey: "kimuraNoteCollected",
      image: "assets/kimura-note.png",
      alt: "木村健二郎实验笔记图",
      cardId: "档案卡 #004",
      source: "木村健二郎实验笔记",
      info: "关键信息：铀-237鉴定 → 氢弹三级结构 → 反驳“化学灼伤” → 揭露污染源头"
    }
  };

  function getCollectedCount() {
    var total = 0;
    if (labState.ashSampleCollected) total++;
    if (labState.kimuraNoteCollected) total++;
    return total;
  }

  function updateLabStatus() {
    var count = getCollectedCount();
    syncArchiveCollection();
    if (evidenceCounter) evidenceCounter.textContent = String(count);
    if (labArchiveCount) {
      labArchiveCount.textContent = String(archiveCollection.length);
      labArchiveCount.classList.toggle("visible", archiveCollection.length > 0);
    }
    var labArchiveTab = document.getElementById("lab-archive-tab");
    if (labArchiveTab) labArchiveTab.classList.toggle("stored", count > 0);
    if (count === 2) {
      if (evidenceCounter) evidenceCounter.classList.add("complete");
      officialExtraDivider.classList.remove("hidden");
      officialExtraStatement.classList.remove("hidden");
      bottomAction.classList.remove("hidden");

      if (!labState.compareShown) {
        labState.compareShown = true;
        setTimeout(function () {
          compareModal.classList.remove("hidden");
        }, 450);
      }
    }
  }

  function hasCompleteEvidenceChain() {
    return labState.priorEvidenceComplete &&
      labState.ashSampleCollected &&
      labState.kimuraNoteCollected;
  }

  function typeLabText(text) {
    typewriterToElement(readingText, text, 80);
  }

  function showArchiveCard(data) {
    cardId.textContent = data.cardId;
    cardSource.textContent = data.source;
    cardInfo.textContent = data.info;
    archiveOverlay.classList.remove("hidden");
  }

  function collectEvidence(kind) {
    var data = labEvidence[kind];
    labCurrentEvidenceType = kind;

    data.button.classList.remove("pressed");
    void data.button.offsetWidth;
    data.button.classList.add("pressed");

    showLabEvidenceStage("image");
    labEvidenceImage.src = data.image;
    labEvidenceImage.alt = data.alt;
    labEvidenceModal.classList.remove("hidden");
  }

  function showLabEvidenceStage(stage) {
    labEvidenceImageStage.classList.toggle("hidden", stage !== "image");
    labNewArchiveStage.classList.toggle("hidden", stage !== "archive");
  }

  function showLabArchiveCard() {
    var data = labEvidence[labCurrentEvidenceType];
    if (!data) return;
    labNewCardTitle.textContent = data.cardId;
    labNewCardSource.textContent = "来源：" + data.source;
    labNewCardInfo.textContent = data.info;
    showLabEvidenceStage("archive");
  }

  function storeLabArchive() {
    var data = labEvidence[labCurrentEvidenceType];
    if (!data) return;

    if (labCurrentEvidenceType === "ash" && !labAshSampleStored) {
      labAshSampleStored = true;
      labState.ashSampleCollected = true;
      sessionStorage.setItem("nfd_lab_ash_sample_stored", "true");
    }

    if (labCurrentEvidenceType === "note" && !labKimuraNoteStored) {
      labKimuraNoteStored = true;
      labState.kimuraNoteCollected = true;
      sessionStorage.setItem("nfd_lab_kimura_note_stored", "true");
    }

    data.button.classList.add("collected");
    labEvidenceModal.classList.add("hidden");
    updateLabStatus();
  }

  function openLabArchiveCollection() {
    syncArchiveCollection();
    if (archiveCollection.length) {
      var html = '<p class="archive-collection-count">已收录档案：' + archiveCollection.length + '份</p>';
      for (var i = 0; i < archiveCollection.length; i++) {
        html += '<div class="archive-collection-entry"><strong>档案卡 #' + archiveCollection[i].id + '</strong><span>来源：' + archiveCollection[i].source + '</span></div>';
      }
      labArchivePanelBody.innerHTML = html;
    } else {
      labArchivePanelBody.innerHTML = '<p class="archive-collection-empty">档案集为空<br>请先调查并存档证据。</p>';
    }
    labArchivePanel.classList.remove("hidden");
  }

  function closeLabArchiveCollection() {
    labArchivePanel.classList.add("hidden");
  }

  function goOfficeFromLab() {
    if (getCollectedCount() < 2 && labSkipWarning) {
      labSkipWarning.textContent = "你跳过了部分实验室证据。科学证据链暂时不完整。";
      setTimeout(function () {
        labSkipWarning.textContent = "";
        enterOfficeScene();
      }, 850);
      return;
    }
    enterOfficeScene();
  }

  ashButton.addEventListener("click", function () {
    if (this.dataset.action) return;
    collectEvidence("ash");
  });

  noteButton.addEventListener("click", function () {
    if (this.dataset.action) return;
    collectEvidence("note");
  });

  readingClose.addEventListener("click", function () {
    readingPanel.classList.add("hidden");
  });

  cardClose.addEventListener("click", function () {
    archiveOverlay.classList.add("hidden");
  });

  document.getElementById("lab-evidence-close").addEventListener("click", function () {
    labEvidenceModal.classList.add("hidden");
  });

  document.getElementById("lab-evidence-backdrop").addEventListener("click", function () {
    labEvidenceModal.classList.add("hidden");
  });

  document.getElementById("lab-evidence-collect").addEventListener("click", function () {
    if (this.dataset.action) return;
    showLabArchiveCard();
  });

  document.getElementById("lab-store-archive").addEventListener("click", function () {
    if (this.dataset.action) return;
    storeLabArchive();
  });

  document.getElementById("lab-archive-tab").addEventListener("click", function () {
    if (this.dataset.action) return;
    openLabArchiveCollection();
  });

  document.getElementById("lab-archive-panel-close").addEventListener("click", closeLabArchiveCollection);
  document.getElementById("lab-archive-panel-backdrop").addEventListener("click", closeLabArchiveCollection);

  compareClose.addEventListener("click", function () {
    compareModal.classList.add("hidden");
  });

  officialButton.addEventListener("click", function () {
    if (this.dataset.action) return;
    officialPanel.classList.remove("hidden");
  });

  function closeOfficialPanel() {
    officialPanel.classList.add("hidden");
  }

  officialClose.addEventListener("click", closeOfficialPanel);
  officialOverlay.addEventListener("click", closeOfficialPanel);

  pairingButton.addEventListener("click", function () {
    if (this.dataset.action) return;
    labScene.classList.add("fade-out");
    bottomAction.classList.add("hidden");
    readingPanel.classList.add("hidden");
    setTimeout(function () {
      pairingScreen.classList.remove("hidden");
    }, 420);
  });

  function addOfficeButton() {
    if (!bottomAction || document.getElementById("lab-to-office")) return;

    var officeButton = document.createElement("button");
    officeButton.className = "archive-button lab-office-button";
    officeButton.id = "lab-to-office";
    officeButton.type = "button";
    officeButton.setAttribute("data-action", "go-office");
    officeButton.textContent = "返回办公室";
    bottomAction.appendChild(officeButton);
  }

  function setPairingFeedback(message, type) {
    pairingFeedback.textContent = message;
    pairingFeedback.classList.remove("success", "error");
    if (type) pairingFeedback.classList.add(type);
  }

  function updatePairingStats() {
    pairingCompleteCount.textContent = String(pairingState.completed);
    pairingErrorCount.textContent = String(pairingState.errors);
  }

  function clearPairSelection() {
    var selected = pairingScreen.querySelectorAll(".pair-item.selected");
    for (var i = 0; i < selected.length; i++) {
      selected[i].classList.remove("selected");
    }
    pairingState.selectedLeft = null;
  }

  function markWrong(leftButton, rightButton) {
    leftButton.classList.remove("wrong");
    rightButton.classList.remove("wrong");
    void leftButton.offsetWidth;
    leftButton.classList.add("wrong");
    rightButton.classList.add("wrong");
  }

  function completePair(pairKey, leftButton, rightButton) {
    pairingState.matchedPairs[pairKey] = true;
    pairingState.completed++;
    leftButton.classList.add("matched");
    rightButton.classList.add("matched");
    leftButton.disabled = true;
    rightButton.disabled = true;
    clearPairSelection();
    updatePairingStats();
    setPairingFeedback("配对成功", "success");

    if (pairingState.completed === 4) {
      setTimeout(showEnding, 700);
    }
  }

  function showEnding() {
    var ending;
    if (!hasCompleteEvidenceChain()) {
      ending = {
        title: "不完整调查路径",
        text: "你发现了一部分异常，但证据链仍不完整。官方解释仍然留下了可乘之机。历史中的真相，常常不是因为不存在，而是因为没有被完整地连接起来。"
      };
    } else if (pairingState.errors > 2) {
      ending = {
        title: "官方解释路径",
        text: "你收集到了一些材料，但没有正确建立证据与声明之间的关系。官方叙事因此继续占据上风。信息被隐瞒时，真相不只需要证据，也需要判断力。"
      };
    } else {
      ending = {
        title: "独立核验路径",
        text: "你没有直接接受官方声明，而是将身体损伤、医学报告、灰烬样本和实验笔记逐一对照。证据链显示：第五福龙丸事件并非普通海上事故，而是核试验放射性沉降物造成的跨国伤害事件。"
      };
    }

    endingTitle.textContent = ending.title;
    endingText.textContent = ending.text;
    pairingScreen.classList.add("hidden");
    endingScreen.classList.remove("hidden");

    if (!document.getElementById("ending-to-office")) {
      var endingCard = endingScreen.querySelector(".ending-card");
      var btn = document.createElement("button");
      btn.id = "ending-to-office";
      btn.className = "archive-button";
      btn.type = "button";
      btn.setAttribute("data-action", "go-office");
      btn.textContent = "继续调查 → 报社办公室";
      endingCard.appendChild(btn);
    }
  }

  function setupPairingChallenge() {
    var leftItems = pairingScreen.querySelectorAll(".pair-left");
    var rightItems = pairingScreen.querySelectorAll(".pair-right");

    for (var i = 0; i < leftItems.length; i++) {
      leftItems[i].addEventListener("click", function () {
        if (this.classList.contains("matched")) return;
        clearPairSelection();
        pairingState.selectedLeft = this;
        this.classList.add("selected");
        setPairingFeedback("已选择声明。现在点击一条真实记录。", "");
      });
    }

    for (var j = 0; j < rightItems.length; j++) {
      rightItems[j].addEventListener("click", function () {
        if (this.classList.contains("matched")) return;
        if (!pairingState.selectedLeft) {
          setPairingFeedback("请先点击左侧官方声明。", "error");
          return;
        }

        var leftButton = pairingState.selectedLeft;
        var leftPair = leftButton.getAttribute("data-pair");
        var rightPair = this.getAttribute("data-pair");

        if (leftPair === rightPair) {
          completePair(leftPair, leftButton, this);
        } else {
          pairingState.errors++;
          updatePairingStats();
          markWrong(leftButton, this);
          clearPairSelection();
          setPairingFeedback("这组证据无法直接反驳该声明，请重新判断。", "error");
        }
      });
    }
  }

  setupPairingChallenge();
  addOfficeButton();
  if (labState.ashSampleCollected) ashButton.classList.add("collected");
  if (labState.kimuraNoteCollected) noteButton.classList.add("collected");
  if (pairingButton) pairingButton.classList.add("hidden");
  bottomAction.classList.remove("hidden");
  updateLabStatus();

  function buildOfficeScene() {
    if (document.getElementById("office-scene")) return;

    var office = document.createElement("section");
    office.className = "office-screen hidden";
    office.id = "office-scene";
    office.innerHTML =
      '<img class="office-bg" id="office-bg" src="assets/scene-office.png" alt="报社办公室">' +
      '<div class="office-call-glow" id="office-call-glow"></div>' +
      '<div class="office-location-info"><strong><span class="house-pin" aria-hidden="true"></span>当前位置：报社办公室</strong><p>截稿前，你必须现在做出判断。</p></div>' +
      '<div class="house-side-stack office-side-stack">' +
        '<button class="house-side-tab house-side-tab--official" id="office-official-tab" type="button">官方<br>说法</button>' +
        '<button class="house-side-tab house-side-tab--archive" id="office-archive-tab" type="button">档案集<span class="house-side-tab-count" id="office-archive-count">0</span></button>' +
      '</div>' +
      '<button class="office-phone-hotspot" id="office-phone" type="button" aria-label="响铃电话"></button>' +
      '<div class="editor-call hidden" id="editor-call"><strong>编辑来电</strong><div class="editor-call-text" id="editor-call-text"></div></div>' +
      '<div class="office-thought hidden" id="office-thought">（你纠结无奈，抓了抓头发。抿了抿唇，正盘算着怎么回复，电话被粗暴挂断。）</div>' +
      '<button class="office-note-hotspot hidden" id="office-note-hotspot" type="button" aria-label="查看办公室便签"></button>' +
      '<div class="choice-note hidden" id="choice-note">' +
        '<h2>编辑问：你的调查结论是什么？</h2>' +
        '<p>请从下面三项中选择一项。这将决定你明天见报的报道方向。</p>' +
        '<button class="report-choice" type="button" data-action="select-report" data-path="official"><strong>官方解释路径</strong><span>“算了。官方说什么就是什么吧。<br>珊瑚灰也好，风向意外也好……<br>我还能怎样？一个记者能改变什么？”</span><em>你放弃了追问。报道将采用官方口径，你不再核查。</em></button>' +
        '<button class="report-choice" type="button" data-action="select-report" data-path="incomplete"><strong>不完整调查路径</strong><span>“证据……是真的。日记里的疼痛是真的，病历上的数字是真的，灰烬里的铀-237也是真的。<br>但我的证据链条……真的完整吗？<br>我不敢说官方一定在撒谎，也不敢说他们一定诚实。<br>我卡在中间，不知道该信哪边。”</span><em>你陷入自我怀疑，无法做出最终判断。报道将如实记录你的矛盾。</em></button>' +
        '<button class="report-choice" type="button" data-action="select-report" data-path="independent"><strong>独立核验路径</strong><span>“久保山说他的身体像被电流烧灼。<br>医生说他十六天后体内还有放射性。<br>木村教授从灰烬里找到了铀-237。<br>官方说‘安全’——那是谎言。<br>他们可以隐瞒，但我不会沉默。”</span><em>你认定官方隐瞒真相，决定揭露。报道将直面矛盾。</em></button>' +
      '</div>' +
      '<div class="editor-reply hidden" id="editor-reply"></div>' +
      '<div class="report-lock hidden" id="report-lock"><b></b><span>报道方向已锁定。你的选择已记录。</span></div>' +
      '<div class="office-bottom-actions hidden" id="office-bottom-actions">' +
        '<button class="office-primary" id="btn-extra-investigation" type="button" data-action="go-records-room">继续补充调查</button>' +
        '<button class="office-primary" id="btn-publish-now" type="button" data-action="go-final-report">直接发布</button>' +
      '</div>' +
      '<div class="archive-collection-panel hidden" id="office-archive-panel"><div class="archive-collection-backdrop" id="office-archive-panel-backdrop"></div><div class="archive-collection-card"><button class="diary-modal-close" id="office-archive-panel-close" type="button">×</button><h2>档案集</h2><div id="office-archive-panel-body"></div></div></div>';

    var stepSix = document.createElement("section");
    stepSix.className = "records-room hidden";
    stepSix.id = "step-six-placeholder";
    stepSix.innerHTML =
      '<div class="records-bg">' +
        '<div class="records-window"><span></span><span></span><span></span></div>' +
        '<div class="records-clock"><div class="records-hour"></div><div class="records-minute"></div></div>' +
        '<div class="records-shelves"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="records-notice">资料室·严禁外借·违者开除</div>' +
      '</div>' +
      '<header class="records-top">' +
        '<div><span>补充注脚：<strong id="records-footnote-count">0</strong>/6</span><div class="records-progress"><b id="records-footnote-bar"></b></div></div>' +
        '<div><span>证据配对：<strong id="records-pair-count">0</strong>/4 <em id="records-all-correct"></em></span><div class="records-progress"><b id="records-pair-bar"></b></div></div>' +
      '</header>' +
      '<main class="records-worktable" id="records-worktable">' +
        '<section class="records-step records-step--footnotes" id="records-footnote-screen"><div class="records-section records-footnotes"><h2>报社资料室 · 补充调查</h2><p>翻开未读档案。它们不是必需品，但每一份细节都会让报道更有重量。</p><div class="archive-box-grid" id="records-footnote-grid"></div></div><button class="records-publish-anytime records-continue-btn" id="records-continue-transition" type="button">继续</button></section>' +
        '<section class="records-step records-transition-screen hidden" id="records-transition-screen"><div class="records-transition-text" id="records-transition-text"></div></section>' +
        '<section class="records-step records-step--matching hidden" id="records-matching-screen"><div class="records-section records-pairing"><h2>证据核对台</h2><div class="records-current-file"><span id="records-current-index">真实记录 1 / 4</span><p id="records-current-truth"></p></div><div class="records-official-options" id="records-official-options"></div><div class="records-feedback" id="records-feedback">选择一条能被上方真实记录<span>直接反驳</span>的官方声明。</div><div class="records-confirm" id="records-confirm"></div></div><button class="records-publish-anytime" id="records-publish-anytime" type="button" data-action="go-report">够了，准备发布</button></section>' +
      '</main>' +
      '<div class="records-modal hidden" id="records-footnote-modal"><div class="records-scan"><button id="records-footnote-close" type="button">×</button><h3 id="records-footnote-title"></h3><p id="records-footnote-source"></p><div id="records-footnote-text"></div><strong>已收入注脚</strong></div></div>' +
      '<div class="records-modal hidden" id="records-editor-hint"><div class="records-hint-card"><button id="records-hint-close" type="button">×</button><h3>编辑部的提示</h3><p>你已经有了推翻官方说法的全部证据。</p><p>医学报告：辐射剂量远高于“安全”标准。<br>木村笔记：铀-237证明是核裂变污染，不是珊瑚灰。<br>禁区争议：渔船在禁区外仍受污染，影响范围被低估。<br>污名化指控：船员是穷渔民，不是间谍。</p><p>把这些串起来，你这么聪明一定可以发现真相的～</p></div></div>' +
      '<div class="records-draft hidden" id="records-draft"><div class="records-draft-paper"><div id="records-draft-text"></div><div class="records-draft-actions"><button class="office-primary" id="records-publish-report" type="button" data-action="go-report">发布报道</button><button class="office-secondary" id="records-check-again" type="button" data-action="check-again">再检查一遍</button></div></div></div>';

    var stepSeven = document.createElement("section");
    stepSeven.className = "office-placeholder hidden";
    stepSeven.id = "step-seven-placeholder";
    stepSeven.innerHTML =
      '<section class="final-office" id="final-office">' +
        '<img class="final-office-bg" src="assets/scene-office.png" alt="清晨报社办公室">' +
        '<div class="final-window"></div><div class="final-clock"></div><div class="final-typewriter"></div><div class="final-cup"></div>' +
        '<div class="final-intro" id="final-intro"></div>' +
        '<div class="final-progress"><span>正在生成调查报告...</span><b><i id="final-progress-bar"></i></b></div>' +
      '</section>' +
      '<section class="final-report hidden" id="final-report">' +
        '<div class="final-lead" id="final-lead"></div>' +
        '<article class="final-paper"><h1>关于“第五福龙丸”事件的调查报告</h1><p class="final-byline">调查记者：匿名调查记者<br>调查日期：1954年3月—4月</p><div id="final-report-body"></div><p class="final-basis" id="final-basis"></p><button class="archive-button" id="final-to-history" type="button" data-action="go-history">继续查看历史真相</button></article>' +
      '</section>' +
      '<section class="truth-screen hidden" id="truth-screen">' +
        '<div class="press-machine"></div><h1>历史真相</h1><div class="truth-lines" id="truth-lines"></div><div class="truth-stamp hidden" id="truth-stamp">物理事实不会被行政声明终止</div><div class="truth-cards hidden" id="truth-cards"><div><h3>1954年3月31日两份文件对比</h3><p>GAC会议记录 vs 斯特劳斯声明。红线连接同一天的矛盾。</p></div><div><h3>木村健二郎实验笔记</h3><p>泛黄笔记纸上，U-237 被红框圈出。</p></div><div><h3>久保山爱吉</h3><p>船员、父亲、受害者。不是间谍。</p></div></div><button class="archive-button" id="truth-to-conclusion" type="button" data-action="go-conclusion">查看调查结论</button></section>' +
      '<section class="truth-reveal-flow hidden" id="truth-reveal-flow"><div class="truth-reveal-bg" id="truth-reveal-bg"></div><div class="truth-reveal-shade"></div><h2 id="truth-reveal-title"></h2><div class="truth-reveal-body" id="truth-reveal-body"></div></section>' +
      '<section class="final-conclusion hidden" id="final-conclusion"><div class="conclusion-wrap"><div class="conclusion-card"><p id="conclusion-text"></p></div><button class="conclusion-close" id="close-conclusion" type="button">关闭</button></div><div class="conclusion-end-message hidden" id="conclusion-end-message">调查已结束。</div></section>' +
      '<section class="share-screen hidden" id="step-eight-placeholder">' +
        '<div class="share-skyline"><span></span><span></span><span></span><span></span></div><div class="share-sea"></div>' +
        '<div class="share-manuscript"></div><div class="share-tea"></div>' +
        '<div class="share-main"><h2>你的调查，值得被更多人看到。</h2><div class="share-actions-main"><button class="office-primary" id="generate-share-card" type="button" data-action="generate-share">生成分享卡片</button><button class="office-secondary" id="restart-investigation" type="button" data-action="restart">重新调查</button><button class="office-secondary hidden" id="open-archive-room" type="button" data-action="open-archive">进入档案室</button></div><p id="share-toast"></p></div>' +
        '<div class="share-preview hidden" id="share-preview"><div class="share-polaroid"><canvas id="share-card-canvas" width="1080" height="1440"></canvas><div class="share-stamp-anim">已存档·1954年</div><div class="share-signature" id="share-signature"></div></div><div class="share-preview-actions"><button class="office-primary" id="save-share-card" type="button" data-action="save-share">保存到相册</button><button class="office-secondary" id="share-to-friend" type="button" data-action="share-friend">分享给朋友</button><button class="office-secondary" id="close-share-card" type="button" data-action="close-share">关闭</button></div></div>' +
        '<div class="records-modal hidden" id="restart-confirm"><div class="records-hint-card"><h3>重新开始调查？</h3><p>你的所有进度将被重置，但你已解锁的档案室会保留。</p><div class="conclusion-actions"><button class="office-primary" id="restart-confirm-yes" type="button" data-action="restart-confirm">确认</button><button class="office-secondary" id="restart-confirm-no" type="button" data-action="restart-cancel">取消</button></div></div></div>' +
        '<div class="office-placeholder hidden" id="archive-room-placeholder"><div class="office-placeholder-card"><h2>档案室</h2><p>你已经完成三条调查路径。这里将展示原始文献、书籍、照片、玩家三条路径记录，以及你在不同判断中看到的真相裂缝。</p><button class="archive-button" id="back-to-share" type="button" data-action="back-to-share">返回分享页</button></div></div>' +
      '</section>';

    document.body.appendChild(office);
    document.body.appendChild(stepSix);
    document.body.appendChild(stepSeven);

    bindOfficeEvents();
  }

  function enterOfficeScene() {
    buildOfficeScene();
    archiveOverlay.classList.add("hidden");
    compareModal.classList.add("hidden");
    readingPanel.classList.add("hidden");
    pairingScreen.classList.add("hidden");
    endingScreen.classList.add("hidden");
    officialPanel.classList.add("hidden");
    bottomAction.classList.add("hidden");
    labScene.classList.add("fade-out");

    setTimeout(function () {
      document.getElementById("office-scene").classList.remove("hidden");
      startOfficeSequence();
    }, 420);
  }

  async function typeOfficeText(el, text, speed) {
    await typewriterToElement(el, text, speed || 80);
  }

  async function startOfficeSequence() {
    var choiceNote = document.getElementById("choice-note");
    updateOfficeArchiveBadge();

    if (officeChoiceLocked) {
      renderOfficeBaseBackground();
      showLockedOfficeChoice();
      return;
    }

    if (hasEditorCalled) {
      if (officeNoteReady && !officeNoteOpened) {
        renderOfficeNoteBackground();
        officeDialogueStep = "note-ready";
        document.getElementById("office-note-hotspot").classList.remove("hidden");
      } else if (officeNoteOpened) {
        officeDialogueStep = "choice";
        choiceNote.classList.remove("hidden");
      }
      return;
    }

    hasEditorCalled = true;
    officeDialogueStep = "waiting-call";
    await delay(1500);
    await playEditorCall();
  }

  async function playEditorCall() {
    var phone = document.getElementById("office-phone");
    var glow = document.getElementById("office-call-glow");
    var call = document.getElementById("editor-call");
    var callText = document.getElementById("editor-call-text");

    phone.classList.add("ringing");
    glow.classList.add("active");
    await delay(900);
    officeDialogueStep = "editor-call";
    call.classList.remove("hidden");
    await typeOfficeText(callText, "稿子呢？别告诉我你还在查。明天要见报。\n你现在手里有什么？你的稿子赶紧交上来！\n被别的报社捷足先登的话，我们就前功尽弃了！", 24);
    phone.classList.remove("ringing");
    glow.classList.remove("active");
  }

  function renderOfficeBaseBackground() {
    var bg = document.getElementById("office-bg");
    if (bg) bg.src = "assets/scene-office.png";
    var hotspot = document.getElementById("office-note-hotspot");
    if (hotspot) hotspot.classList.add("hidden");
  }

  function renderOfficeNoteBackground() {
    var bg = document.getElementById("office-bg");
    if (bg) bg.src = "assets/scene-office-note.png";
  }

  function bindOfficeEvents() {
    var choices = document.querySelectorAll(".report-choice");
    for (var i = 0; i < choices.length; i++) {
      choices[i].addEventListener("click", function () {
        if (this.dataset.action) return;
        chooseReportPath(this);
      });
    }

    document.getElementById("editor-call").addEventListener("click", function () {
      if (officeDialogueStep !== "editor-call") return;
      this.classList.add("hidden");
      officeDialogueStep = "thought";
      document.getElementById("office-thought").classList.remove("hidden");
    });

    document.getElementById("office-thought").addEventListener("click", function () {
      if (officeDialogueStep !== "thought") return;
      this.classList.add("hidden");
      officeNoteReady = true;
      officeDialogueStep = "note-ready";
      renderOfficeNoteBackground();
      document.getElementById("office-note-hotspot").classList.remove("hidden");
    });

    document.getElementById("office-note-hotspot").addEventListener("click", function () {
      if (officeDialogueStep !== "note-ready") return;
      officeNoteOpened = true;
      officeDialogueStep = "choice";
      this.classList.add("hidden");
      document.getElementById("choice-note").classList.remove("hidden");
    });

    document.getElementById("office-official-tab").addEventListener("click", function () {
      officialPanel.classList.remove("hidden");
    });

    document.getElementById("office-archive-tab").addEventListener("click", openOfficeArchiveCollection);
    document.getElementById("office-archive-panel-close").addEventListener("click", closeOfficeArchiveCollection);
    document.getElementById("office-archive-panel-backdrop").addEventListener("click", closeOfficeArchiveCollection);

    document.getElementById("btn-extra-investigation").addEventListener("click", function () {
      if (this.dataset.action) return;
      enterRecordsRoom();
    });

    document.getElementById("btn-publish-now").addEventListener("click", function () {
      if (this.dataset.action) return;
      sessionStorage.setItem("nfd_selected_report_path_v2", selectedReportPath);
      enterFinalReportStep();
    });

    setupRecordsRoom();
  }

  function updateOfficeArchiveBadge() {
    syncArchiveCollection();
    var count = document.getElementById("office-archive-count");
    if (!count) return;
    count.textContent = String(archiveCollection.length);
    count.classList.toggle("visible", archiveCollection.length > 0);
    document.getElementById("office-archive-tab").classList.toggle("stored", archiveCollection.length > 0);
  }

  function openOfficeArchiveCollection() {
    var panel = document.getElementById("office-archive-panel");
    var body = document.getElementById("office-archive-panel-body");
    if (!panel || !body) return;
    syncArchiveCollection();
    if (archiveCollection.length) {
      var html = '<p class="archive-collection-count">已收录档案：' + archiveCollection.length + '份</p>';
      for (var i = 0; i < archiveCollection.length; i++) {
        html += '<div class="archive-collection-entry"><strong>档案卡 #' + archiveCollection[i].id + '</strong><span>来源：' + archiveCollection[i].source + '</span></div>';
      }
      body.innerHTML = html;
    } else {
      body.innerHTML = '<p class="archive-collection-empty">档案集为空<br>请先调查并存档证据。</p>';
    }
    panel.classList.remove("hidden");
  }

  function closeOfficeArchiveCollection() {
    var panel = document.getElementById("office-archive-panel");
    if (panel) panel.classList.add("hidden");
  }

  function updateOfficeBottomAction() {
    var extra = document.getElementById("btn-extra-investigation");
    var publish = document.getElementById("btn-publish-now");
    if (!extra || !publish) return;

    extra.classList.add("hidden");
    publish.classList.add("hidden");

    if (selectedReportPath === "official") {
      publish.classList.remove("hidden");
    } else if (selectedReportPath === "incomplete" || selectedReportPath === "independent") {
      extra.classList.remove("hidden");
    }
  }

  async function chooseReportPath(button) {
    if (officeChoiceLocked) return;

    selectedReportPath = button.getAttribute("data-path");
    officeChoiceLocked = true;
    sessionStorage.setItem("nfd_selected_report_path_v2", selectedReportPath);

    button.classList.add("locked-flash");
    document.getElementById("office-phone").classList.add("ring-once");
    await delay(360);
    document.getElementById("office-phone").classList.remove("ring-once");

    var reply = document.getElementById("editor-reply");
    reply.classList.remove("hidden");
    await typeOfficeText(reply, "“好，就按这个方向写。明天见报。别让我失望。”", 30);

    showLockedOfficeChoice();
  }

  function showLockedOfficeChoice() {
    var choices = document.querySelectorAll(".report-choice");
    for (var i = 0; i < choices.length; i++) {
      var isSelected = choices[i].getAttribute("data-path") === selectedReportPath;
      choices[i].disabled = true;
      choices[i].classList.toggle("selected-report", isSelected);
    }

    officeDialogueStep = "locked";
    document.getElementById("choice-note").classList.add("hidden");
    document.getElementById("report-lock").classList.remove("hidden");
    document.getElementById("office-bottom-actions").classList.remove("hidden");
    updateOfficeBottomAction();
  }

  function shuffleRecords(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function setupRecordsRoom() {
    var footnoteGrid = document.getElementById("records-footnote-grid");
    var officialList = document.getElementById("records-official-options");
    if (!footnoteGrid || footnoteGrid.children.length > 0) return;

    for (var i = 0; i < recordsFootnotes.length; i++) {
      var footnote = recordsFootnotes[i];
      var box = document.createElement("button");
      box.className = "archive-box";
      box.type = "button";
      box.setAttribute("data-action", "open-footnote");
      box.setAttribute("data-footnote", footnote.id);
      box.innerHTML = '<span>' + footnote.icon + '</span><strong>档案盒</strong><em>' + footnote.source + '</em><b>已阅</b>';
      footnoteGrid.appendChild(box);
      box.addEventListener("click", function () {
        if (this.dataset.action) return;
        openFootnote(this.getAttribute("data-footnote"));
      });
    }

    for (var o = 0; o < recordsOfficialCards.length; o++) {
      officialList.appendChild(createRecordsOption(recordsOfficialCards[o]));
    }

    updateRecordsMatchingQuestion();

    document.getElementById("records-continue-transition").addEventListener("click", showRecordsTransition);
    document.getElementById("records-transition-screen").addEventListener("click", showRecordsMatchingScreen);

    document.getElementById("records-footnote-close").addEventListener("click", function () {
      document.getElementById("records-footnote-modal").classList.add("hidden");
    });

    document.getElementById("records-hint-close").addEventListener("click", function () {
      document.getElementById("records-editor-hint").classList.add("hidden");
    });

    document.getElementById("records-publish-anytime").addEventListener("click", function () {
      if (this.dataset.action) return;
      publishFromRecordsRoom();
    });

    document.getElementById("records-publish-report").addEventListener("click", function () {
      if (this.dataset.action) return;
      publishFromRecordsRoom();
    });

    document.getElementById("records-check-again").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("records-draft").classList.add("hidden");
      document.getElementById("records-worktable").classList.remove("collapsed");
      document.getElementById("records-publish-anytime").classList.remove("hidden");
    });

    document.getElementById("final-to-history").addEventListener("click", function () {
      if (this.dataset.action) return;
      startTruthRevealFlow();
    });

    document.getElementById("truth-to-conclusion").addEventListener("click", function () {
      if (this.dataset.action) return;
      showFinalConclusion();
    });

    document.getElementById("close-conclusion").addEventListener("click", closeFinalConclusion);

    document.getElementById("generate-share-card").addEventListener("click", function () {
      if (this.dataset.action) return;
      generateShareCard();
    });

    document.getElementById("save-share-card").addEventListener("click", function () {
      if (this.dataset.action) return;
      saveShareCard();
    });

    document.getElementById("share-to-friend").addEventListener("click", function () {
      if (this.dataset.action) return;
      shareToFriend();
    });

    document.getElementById("close-share-card").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("share-preview").classList.add("hidden");
    });

    document.getElementById("restart-investigation").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("restart-confirm").classList.remove("hidden");
    });

    document.getElementById("restart-confirm-no").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("restart-confirm").classList.add("hidden");
    });

    document.getElementById("restart-confirm-yes").addEventListener("click", function () {
      if (this.dataset.action) return;
      restartInvestigation();
    });

    document.getElementById("open-archive-room").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("archive-room-placeholder").classList.remove("hidden");
    });

    document.getElementById("back-to-share").addEventListener("click", function () {
      if (this.dataset.action) return;
      document.getElementById("archive-room-placeholder").classList.add("hidden");
    });

    updateRecordsProgress();
  }

  function createRecordsOption(card) {
    var button = document.createElement("button");
    button.className = "records-card records-card--official records-option-card";
    button.type = "button";
    button.setAttribute("data-pair", card.id);
    button.innerHTML = '<strong>' + card.title + '</strong><span>' + card.text + '</span><em>已核对</em>';
    button.addEventListener("click", function () {
      handleRecordsOptionClick(button);
    });
    return button;
  }

  async function showRecordsTransition() {
    recordsRoomState.archiveStepMode = "transition";
    clearTimeout(recordsRoomState.hintTimer);
    document.getElementById("records-footnote-screen").classList.add("hidden");
    document.getElementById("records-matching-screen").classList.add("hidden");
    var transition = document.getElementById("records-transition-screen");
    var text = document.getElementById("records-transition-text");
    transition.classList.remove("ready");
    transition.classList.remove("hidden");
    text.textContent = "";
    await delay(1000);
    await typeOfficeText(
      text,
      "报社资料室 · 凌晨3:00\n距离截稿还有3小时。\n你可以在这里核查原始档案，也可以将官方声明与你的调查材料进行比对。\n每完成一项，你的报道就多一份支撑。",
      28
    );
    recordsRoomState.archiveIntroShown = true;
    transition.classList.add("ready");
  }

  function showRecordsMatchingScreen() {
    if (recordsRoomState.archiveStepMode !== "transition") return;
    if (!recordsRoomState.archiveIntroShown) return;
    recordsRoomState.archiveStepMode = "matching";
    var transition = document.getElementById("records-transition-screen");
    transition.classList.remove("ready");
    document.getElementById("records-transition-screen").classList.add("hidden");
    document.getElementById("records-matching-screen").classList.remove("hidden");
    updateRecordsMatchingQuestion();
    resetRecordsHintTimer();
  }

  function createRecordsCard(card, side) {
    var button = document.createElement("button");
    button.className = "records-card records-card--" + side;
    button.type = "button";
    button.setAttribute("data-pair", card.id);
    button.setAttribute("data-side", side);
    button.innerHTML = '<strong>' + card.title + '</strong><span>' + card.text + '</span><em>已核对</em>';
    button.addEventListener("click", function () {
      handleRecordsCardClick(button);
    });
    return button;
  }

  async function enterRecordsRoom() {
    buildOfficeScene();
    document.getElementById("office-scene").classList.add("hidden");
    document.getElementById("step-seven-placeholder").classList.add("hidden");
    var room = document.getElementById("step-six-placeholder");
    room.classList.remove("hidden");
    document.getElementById("records-footnote-screen").classList.toggle("hidden", recordsRoomState.archiveStepMode !== "footnotes");
    document.getElementById("records-transition-screen").classList.add("hidden");
    document.getElementById("records-matching-screen").classList.toggle("hidden", recordsRoomState.archiveStepMode !== "matching");
    if (recordsRoomState.archiveStepMode === "matching") updateRecordsMatchingQuestion();
    if (recordsRoomState.archiveStepMode === "matching") resetRecordsHintTimer();
  }

  function resetRecordsHintTimer() {
    if (recordsRoomState.editorHintShown) return;
    clearTimeout(recordsRoomState.hintTimer);
    recordsRoomState.hintTimer = setTimeout(function () {
      showRecordsEditorHint();
    }, 22000);
  }

  function showRecordsEditorHint() {
    if (recordsRoomState.editorHintShown) return;
    recordsRoomState.editorHintShown = true;
    document.getElementById("records-editor-hint").classList.remove("hidden");
  }

  function openFootnote(id) {
    if (recordsRoomState.archiveStepMode === "matching") resetRecordsHintTimer();
    var footnote = null;
    for (var i = 0; i < recordsFootnotes.length; i++) {
      if (recordsFootnotes[i].id === id) footnote = recordsFootnotes[i];
    }
    if (!footnote) return;

    if (!recordsRoomState.footnotesViewed[id]) {
      recordsRoomState.footnotesViewed[id] = true;
      recordsRoomState.footnoteCount++;
      var box = document.querySelector('.archive-box[data-footnote="' + id + '"]');
      if (box) box.classList.add("viewed");
      updateRecordsProgress();
    }

    document.getElementById("records-footnote-title").textContent = "档案盒 · " + footnote.icon;
    document.getElementById("records-footnote-source").textContent = "来源：" + footnote.source;
    document.getElementById("records-footnote-text").textContent = footnote.text;
    document.getElementById("records-footnote-modal").classList.remove("hidden");
  }

  function getNextUnmatchedTruthIndex() {
    for (var i = 0; i < recordsTruthCards.length; i++) {
      if (!recordsRoomState.matchedPairs[recordsTruthCards[i].id]) return i;
    }
    return recordsTruthCards.length;
  }

  function updateRecordsMatchingQuestion() {
    recordsRoomState.currentMatchingIndex = getNextUnmatchedTruthIndex();
    var indexEl = document.getElementById("records-current-index");
    var truthEl = document.getElementById("records-current-truth");
    if (!indexEl || !truthEl) return;

    var options = document.querySelectorAll(".records-option-card");
    for (var i = 0; i < options.length; i++) {
      var pair = options[i].getAttribute("data-pair");
      var matched = !!recordsRoomState.matchedPairs[pair];
      options[i].classList.toggle("matched", matched);
      options[i].disabled = matched;
    }

    if (recordsRoomState.currentMatchingIndex >= recordsTruthCards.length) {
      indexEl.textContent = "证据配对：4 / 4";
      truthEl.textContent = "全部正确！四条真实记录已经与官方声明完成核对。";
      document.getElementById("records-feedback").textContent = "全部正确！";
      return;
    }

    var current = recordsTruthCards[recordsRoomState.currentMatchingIndex];
    indexEl.textContent = "真实记录 " + (recordsRoomState.currentMatchingIndex + 1) + " / 4";
    truthEl.textContent = current.text.replace(/^“|”$/g, "");
  }

  function handleRecordsOptionClick(card) {
    resetRecordsHintTimer();
    if (card.classList.contains("matched")) return;

    var current = recordsTruthCards[recordsRoomState.currentMatchingIndex];
    if (!current) return;

    var officialId = card.getAttribute("data-pair");
    var truthId = current.id;

    if (officialId === truthId) {
      recordsRoomState.matchedPairs[officialId] = true;
      recordsRoomState.recordsMatchedOrder.push(officialId);
      recordsRoomState.matchedPairCount++;
      recordsRoomState.consecutivePairingErrors = 0;
      card.classList.add("matched", "stamp-hit");
      card.disabled = true;
      document.getElementById("records-feedback").textContent = "配对成功";
      document.getElementById("records-confirm").textContent = recordsSuccessMessages[officialId];
      updateRecordsProgress();

      setTimeout(function () {
        card.classList.remove("stamp-hit");
        updateRecordsMatchingQuestion();
        if (recordsRoomState.matchedPairCount === 4) {
          setTimeout(generateRecordsDraft, 650);
        }
      }, 520);
    } else {
      recordsRoomState.pairingErrorCount++;
      recordsRoomState.consecutivePairingErrors++;
      card.classList.remove("wrong");
      void card.offsetWidth;
      card.classList.add("wrong");
      var hint = recordsErrorHints[(recordsRoomState.pairingErrorCount - 1) % recordsErrorHints.length];
      document.getElementById("records-feedback").textContent = hint;
      updateRecordsProgress();
      if (recordsRoomState.consecutivePairingErrors >= 2) {
        showRecordsEditorHint();
      }
    }
  }

  function handleRecordsCardClick(card) {
    resetRecordsHintTimer();
    if (card.classList.contains("matched")) return;

    var side = card.getAttribute("data-side");
    if (side === "official") {
      clearRecordsSelection();
      recordsRoomState.selectedOfficialCard = card;
      card.classList.add("selected");
      document.getElementById("records-feedback").textContent = "已选择官方声明。现在选择一条真实记录。";
      return;
    }

    if (!recordsRoomState.selectedOfficialCard) {
      document.getElementById("records-feedback").textContent = "请先点击左侧官方声明。";
      return;
    }

    var official = recordsRoomState.selectedOfficialCard;
    var officialId = official.getAttribute("data-pair");
    var truthId = card.getAttribute("data-pair");

    if (officialId === truthId) {
      recordsRoomState.matchedPairs[officialId] = true;
      recordsRoomState.matchedPairCount++;
      recordsRoomState.consecutivePairingErrors = 0;
      official.classList.add("matched");
      card.classList.add("matched");
      official.disabled = true;
      card.disabled = true;
      clearRecordsSelection();
      document.getElementById("records-feedback").textContent = "配对成功。";
      document.getElementById("records-confirm").textContent = recordsSuccessMessages[officialId];
      updateRecordsProgress();

      if (recordsRoomState.matchedPairCount === 4) {
        setTimeout(generateRecordsDraft, 650);
      }
    } else {
      recordsRoomState.pairingErrorCount++;
      recordsRoomState.consecutivePairingErrors++;
      shakeRecordsCards(official, card);
      clearRecordsSelection();
      var hint = recordsErrorHints[(recordsRoomState.pairingErrorCount - 1) % recordsErrorHints.length];
      document.getElementById("records-feedback").textContent = hint;
      updateRecordsProgress();
      if (recordsRoomState.consecutivePairingErrors >= 2) {
        showRecordsEditorHint();
      }
    }
  }

  function clearRecordsSelection() {
    var selected = document.querySelectorAll(".records-card.selected");
    for (var i = 0; i < selected.length; i++) {
      selected[i].classList.remove("selected");
    }
    recordsRoomState.selectedOfficialCard = null;
  }

  function shakeRecordsCards(a, b) {
    a.classList.remove("wrong");
    b.classList.remove("wrong");
    void a.offsetWidth;
    a.classList.add("wrong");
    b.classList.add("wrong");
  }

  function updateRecordsProgress() {
    var footnotePct = (recordsRoomState.footnoteCount / 6) * 100;
    var pairPct = (recordsRoomState.matchedPairCount / 4) * 100;
    document.getElementById("records-footnote-count").textContent = String(recordsRoomState.footnoteCount);
    document.getElementById("records-pair-count").textContent = String(recordsRoomState.matchedPairCount);
    document.getElementById("records-footnote-bar").style.width = footnotePct + "%";
    document.getElementById("records-pair-bar").style.width = pairPct + "%";
    document.getElementById("records-all-correct").textContent =
      recordsRoomState.matchedPairCount === 4 ? "全部正确！" : "";
  }

  async function generateRecordsDraft() {
    if (recordsRoomState.draftGenerated) return;
    recordsRoomState.draftGenerated = true;
    document.getElementById("records-worktable").classList.add("collapsed");
    document.getElementById("records-publish-anytime").classList.add("hidden");
    var draft = document.getElementById("records-draft");
    draft.classList.remove("hidden");
    await typeOfficeText(document.getElementById("records-draft-text"), recordsDraftText, 8);
  }

  function publishFromRecordsRoom() {
    sessionStorage.setItem("nfd_footnote_count", String(recordsRoomState.footnoteCount));
    sessionStorage.setItem("nfd_matched_pair_count", String(recordsRoomState.matchedPairCount));
    sessionStorage.setItem("nfd_pairing_error_count", String(recordsRoomState.pairingErrorCount));
    sessionStorage.setItem("nfd_selected_report_path_v2", selectedReportPath);
    enterFinalReportStep();
  }

  function calculateFinalInvestigationPath() {
    if (recordsRoomState.matchedPairCount === 4) return "independent";
    if (recordsRoomState.pairingErrorCount >= 3) return "official";
    return "incomplete";
  }

  function getFinalLeadText() {
    var path = selectedReportPath || "incomplete";
    if (path === "independent") {
      return "你的调查与历史真相一致。\n你从日记、病历和实验室证据中，拼出了被遮蔽的事实。\n以下是你的调查报告。";
    }
    if (path === "official") {
      return "你选择了相信官方声明。\n但历史真相与你的判断不同。\n请在阅读后重新思考你的结论。\n以下是你的调查报告。";
    }
    return "你的证据链不完整，但历史真相比你找到的更多。\n那些你没能收集到的碎片，已经补全在下面。\n以下是你的调查报告。";
  }

  function getFinalConclusionText() {
    var selected = selectedReportPath || "incomplete";
    if (selected === finalInvestigationPath && selected === "independent") {
      return "我选择了独立核验，也通过证据完成了核验。日记、病历、灰烬样本和木村笔记共同指向同一个事实：第五福龙丸不是普通海上事故，而是核试验放射性沉降物造成的跨国伤害事件。我的报道方向与历史真相一致。";
    }
    if (selected === "official") {
      return "我曾选择相信官方声明。但历史材料证明，这一判断并不成立。官方关于“低危害”“珊瑚灰”“影响有限”和“间谍船”的说法，都被医学记录、实验室证据和船员日记逐一反驳。我的判断曾经偏向权威，但事实并不站在权威一边。";
    }
    if (selected === "incomplete") {
      return "我承认证据链不完整，因此没有贸然下结论。后来出现的医学记录、实验室笔记和禁区争议补全了证据链。历史真相显示：当信息被遮蔽时，谨慎是必要的，但真相仍需要被继续追问。";
    }
    if (selected === "independent" && finalInvestigationPath !== "independent") {
      return "我选择了独立核验的方向，但我的证据链还没有完全闭合。历史真相证明我的怀疑是有方向的，但真正有力量的报道，不只需要立场，也需要完整的证据连接。";
    }
    return "我的报道在截稿压力下做出了选择。历史真相显示，证据是否完整、配对是否准确，会直接影响一篇报道能否抵达事实。";
  }

  async function enterFinalReportStep() {
    finalInvestigationPath = calculateFinalInvestigationPath();
    reportGenerationStarted = true;
    reportGenerationProgress = 0;
    reportGenerationDone = false;
    truthRevealStarted = false;
    truthRevealStep = 0;
    truthRevealDone = false;
    truthOfficialKillTruthShown = false;
    truthOfficialKillTruthClicked = false;
    document.getElementById("office-scene").classList.add("hidden");
    document.getElementById("step-six-placeholder").classList.add("hidden");
    var stepSeven = document.getElementById("step-seven-placeholder");
    stepSeven.classList.remove("hidden");
    document.getElementById("final-office").classList.remove("hidden");
    document.getElementById("final-report").classList.add("hidden");
    document.getElementById("truth-screen").classList.add("hidden");
    document.getElementById("truth-reveal-flow").classList.add("hidden");
    document.getElementById("final-conclusion").classList.add("hidden");
    document.getElementById("step-eight-placeholder").classList.add("hidden");
    document.getElementById("final-progress-bar").style.width = "0%";

    await typeOfficeText(document.getElementById("final-intro"), "清晨5:55。\n你回到办公室，在稿纸上敲下最后一个句号。\n你的调查报告即将生成。", 24);
    reportGenerationProgress = 100;
    document.getElementById("final-progress-bar").style.width = "100%";
    await delay(3100);
    reportGenerationDone = true;
    showFinalReport();
  }

  async function showFinalReport() {
    reportGenerated = true;
    document.getElementById("final-office").classList.add("hidden");
    document.getElementById("final-report").classList.remove("hidden");
    await typeOfficeText(document.getElementById("final-lead"), getFinalLeadText(), 18);
    await typeOfficeText(document.getElementById("final-report-body"), getInvestigationReportText(), 4);
    document.getElementById("final-basis").textContent = getFinalBasisText();
    await delay(1500);
    startTruthRevealFlow();
  }

  function getInvestigationReportText() {
    return "我前往烧津市，探访了船员久保山爱吉的家属，阅读了他的航海日记。日记中记录了3月1日西边天空的异常闪光，随后白色灰烬降落。返港后，久保山出现脱发、皮肤铅灰色、女儿惊呼“像黑人”等症状。\n\n我调阅了东京大学医院的病历。数据显示，久保山白细胞降至1,900，骨髓抑制，16天后体表仍残留放射性。累计全身辐射剂量约250-330 rad，接近致死量的一半。\n\n我访问了东京大学化学实验室，查阅了木村健二郎教授的实验笔记。他从灰烬中分离出铀-237——这种同位素只能由快中子轰击铀-238产生。这意味着氢弹使用了天然铀外壳，污染来自核裂变，而非官方所说的“珊瑚灰化学作用”。\n\n我将这些证据与AEC的官方声明进行比对：\n\n    官方称“放射性远低于危害阈值” → 事实：久保山所受辐射已造成严重骨髓损伤。\n\n    官方称“珊瑚灰化学作用” → 事实：灰烬中含有铀-237，是核裂变产物。\n\n    官方称“影响局部，风向意外” → 事实：渔船在禁区外仍受污染，事后禁区被扩大。\n\n    官方称“可能是间谍船” → 事实：船员为养家出海，出发前妻子借钱买靴。\n\n结论\n\n" + getReportConclusionText();
  }

  function getReportConclusionText() {
    var path = selectedReportPath || "incomplete";
    if (path === "independent") {
      return "结论：官方声明与事实存在系统性矛盾。放射性沉降物的危害被严重低估，污染范围远超出官方承认的区域，船员的受害被污名化。我的调查证实，官方在隐瞒真相。";
    }
    if (path === "official") {
      return "结论：尽管我倾向于相信官方声明，但上述证据中的矛盾无法被忽略。或许珊瑚灰真的会造成类似辐射的伤害，或许风向确实意外……但一个渔民的死亡，和十六天后仍残留的放射性，让我无法平静。我把证据留在这里，请读者自己判断。";
    }
    return "结论：以上证据展现了官方声明与事实之间的明显裂痕。但由于我的调查未能补全全部证据链，我不能断言官方在“故意说谎”。我只能说：我看到的矛盾足够沉重，值得每一个读者自己去判断。真相可能比我找到的更多。";
  }

  function getFinalBasisText() {
    var path = selectedReportPath || "incomplete";
    if (path === "official") {
      return "你未进行证据核对。以下为历史真相。";
    }
    var basis = "你的报告基于：" + recordsRoomState.matchedPairCount + "/4 组证据核对，" +
      recordsRoomState.footnoteCount + "/6 个原始档案注脚。";
    if (path === "incomplete") {
      basis += "\n（你的调查有缺口，但真相不会因此消失。）";
    }
    return basis;
  }

  function getTruthRevealScenes() {
    if (selectedReportPath === "official") {
      return [
        {
          title: "1. 黑屏几秒",
          hideTitle: true,
          centerTransition: true,
          className: "truth-reveal--black",
          lines: [
            { text: "......", role: "dots" },
            { text: "你选择了相信官方的说法。\n屏幕逐渐陷入黑暗。", role: "bottom" }
          ],
          hold: 1700
        },
        {
          title: "3. 你的声音",
          hideTitle: true,
          className: "truth-reveal--voice",
          image: "assets/truth-official-voice.png",
          lines: [
            { text: "你看了我的日记。" },
            { text: "你看了医院的病历。" },
            { text: "你看了木村教授的实验笔记。" },
            { text: "你知道他死的时候，身体像被火烧。" },
            { text: "他连最后一件毛衣都没有织完。" },
            { text: "可是你在稿子上写：“官方说的可能是真的。”" },
            { text: "你说……那是“珊瑚灰”？" },
            { text: "我不是要杀你。" },
            { text: "我只是想问——如果死的是你，你还会写那句话吗？" }
          ],
          hold: 1400
        },
        {
          title: "",
          hideTitle: true,
          className: "truth-reveal--kill-truth",
          lines: [
            { text: "你的报道，\n杀死了真相", role: "kill", typewriter: true }
          ],
          hold: 400,
          clickToContinue: true
        },
        {
          title: "历史真相",
          className: "truth-reveal--official-final",
          image: "assets/truth-official-final.png",
          lines: [
            { text: "1954年3月1日" },
            { text: "比基尼环礁，一声巨响。" },
            { text: "灰落无声，海被污染。" },
            { text: "久保山爱吉，因辐射去世。" },
            { text: "官方隐瞒真相，污名化幸存者。" },
            { text: "物理事实，不会被行政声明终止。", emphasis: true }
          ],
          hold: 2200
        }
      ];
    }

    return [
      {
        title: "2. 奋笔疾书",
        hideTitle: true,
        className: "truth-reveal--write",
        image: "assets/truth-write-draft.png",
        lines: [
          { text: "你选择相信自己找到的证据。" },
          { text: "整理日记、病历、实验记录……" },
          { text: "在稿纸上写下你调查到的每一个事实。" }
        ],
        hold: 1500
      },
      {
        title: "3. 报道定稿",
        hideTitle: true,
        className: "truth-reveal--report-final",
        image: "assets/truth-report-final.png",
        lines: [
          { text: "你写完了报道，交给排版。" },
          { text: "这是你能做的——把真相交给读者。", emphasis: true }
        ],
        hold: 1500
      },
      {
        title: "历史真相",
        className: "truth-reveal--history-paper",
        image: "assets/truth-history-paper.png",
        lines: [
          { text: "1954年3月1日" },
          { text: "美国在比基尼环礁引爆“布拉沃”氢弹。" },
          { text: "放射性沉降物覆盖1.8万平方公里海域。" },
          { text: "久保山爱吉，因辐射损伤于1954年9月23日去世。" },
          { text: "官方隐瞒真相，污名化幸存者。" },
          { text: "物理事实，不会被行政声明终止。" },
          { text: "铭记历史，才能避免重蹈覆辙。", emphasis: true }
        ],
        hold: 2200
      }
    ];
  }

  async function startTruthRevealFlow() {
    if (truthRevealStarted) return;
    truthRevealStarted = true;
    truthRevealDone = false;

    var finalReport = document.getElementById("final-report");
    var flow = document.getElementById("truth-reveal-flow");
    finalReport.classList.add("truth-fade-out");
    await delay(420);
    finalReport.classList.add("hidden");
    finalReport.classList.remove("truth-fade-out");
    document.getElementById("truth-screen").classList.add("hidden");
    document.getElementById("final-conclusion").classList.add("hidden");
    flow.classList.remove("hidden");

    var scenes = getTruthRevealScenes();
    for (var i = 0; i < scenes.length; i++) {
      truthRevealStep = i + 1;
      await renderTruthRevealScene(scenes[i]);
    }

    truthRevealDone = true;
    flow.classList.add("hidden");
    showFinalConclusion();
  }

  async function renderTruthRevealScene(scene) {
    var flow = document.getElementById("truth-reveal-flow");
    var bg = document.getElementById("truth-reveal-bg");
    var title = document.getElementById("truth-reveal-title");
    var body = document.getElementById("truth-reveal-body");

    flow.className = "truth-reveal-flow truth-reveal-enter " + scene.className;
    bg.style.backgroundImage = scene.image ? 'url("' + scene.image + '")' : "none";
    title.textContent = scene.title;
    title.classList.toggle("hidden", !!scene.hideTitle);
    body.innerHTML = "";
    body.classList.toggle("path-transition-center", !!scene.centerTransition);

    await delay(120);
    for (var i = 0; i < scene.lines.length; i++) {
      var line = document.createElement("p");
      if (scene.lines[i].emphasis) line.classList.add("truth-reveal-emphasis");
      if (scene.lines[i].role) line.classList.add("truth-reveal-" + scene.lines[i].role);
      if (scene.centerTransition && scene.lines[i].role === "bottom") {
        line.classList.add("path-transition-content", "path-transition-text");
      }
      body.appendChild(line);
      await delay(140);
      line.classList.add("visible");
      if (scene.lines[i].typewriter) {
        await typeOfficeText(line, scene.lines[i].text, 70);
      } else {
        line.textContent = scene.lines[i].text;
      }
      await delay(scene.lines[i].role === "dots" ? 420 : 360);
    }

    await delay(scene.hold || 1600);
    if (scene.clickToContinue) {
      truthOfficialKillTruthShown = true;
      await waitForTruthRevealClick(flow);
      truthOfficialKillTruthClicked = true;
    }
    flow.classList.add("truth-reveal-exit");
    await delay(420);
    flow.classList.remove("truth-reveal-exit");
  }

  function waitForTruthRevealClick(flow) {
    return new Promise(function (resolve) {
      function onClick() {
        flow.removeEventListener("click", onClick);
        resolve();
      }
      flow.addEventListener("click", onClick);
    });
  }

  async function showHistoryTruth() {
    historyTruthViewed = true;
    document.getElementById("final-report").classList.add("hidden");
    document.getElementById("truth-screen").classList.remove("hidden");
    var lines = [
      "1954年3月1日",
      "美国在比基尼环礁引爆“布拉沃”氢弹。",
      "实际当量：1500万吨TNT（设计值的2.5倍）。",
      "放射性沉降物覆盖1.8万平方公里海域。",
      "1954年3月31日",
      "同一天，两份文件。",
      "AEC内部GAC绝密会议记录：“日本渔民情况危急，面临死亡风险。”",
      "AEC主席斯特劳斯白宫记者会：“放射性沉降物远低于危害阈值。”",
      "日本科学家的独立调查",
      "木村健二郎教授从灰烬中分离出铀-237。",
      "铀-237只能由快中子轰击铀-238产生。",
      "证明氢弹使用了天然铀外壳，污染来自核裂变。",
      "禁区争议",
      "官方划定的禁区为450海里。“第五福龙丸”位于禁区外。",
      "事后测量证明：禁区外同样严重污染。美国随后扩大禁区。",
      "污名化与真相",
      "斯特劳斯私下称这艘船为“红色间谍船”。",
      "但船员日记显示：他们家境贫寒，出海只为谋生。",
      "久保山出发前，妻子借钱为他买橡胶靴。",
      "久保山爱吉之死",
      "1954年9月23日，久保山爱吉去世。",
      "死因：辐射诱发的肝功能衰竭。",
      "临终遗言：“我的身体像被电流烧灼，身下压着高压电线。”"
    ];
    var target = document.getElementById("truth-lines");
    target.textContent = "";
    for (var i = 0; i < lines.length; i++) {
      var line = document.createElement("p");
      line.textContent = lines[i];
      target.appendChild(line);
      await delay(130);
      line.classList.add("visible");
    }
    document.getElementById("truth-stamp").classList.remove("hidden");
    document.getElementById("truth-cards").classList.remove("hidden");
  }

  function showFinalConclusion() {
    document.getElementById("truth-screen").classList.add("hidden");
    document.getElementById("truth-reveal-flow").classList.add("hidden");
    document.getElementById("final-conclusion").classList.remove("hidden");
    document.getElementById("conclusion-text").textContent = getFinalConclusionText();
  }

  function closeFinalConclusion() {
    window.close();
    setTimeout(function () {
      if (window.closed) return;
      var wrap = document.querySelector("#final-conclusion .conclusion-wrap");
      var message = document.getElementById("conclusion-end-message");
      if (wrap) wrap.classList.add("hidden");
      if (message) message.classList.remove("hidden");
    }, 180);
  }

  function enterShareStep() {
    var path = selectedReportPath || "incomplete";
    completedPaths = getCompletedPaths();
    if (completedPaths.indexOf(path) === -1) {
      completedPaths.push(path);
      localStorage.setItem("nfd_completed_paths", JSON.stringify(completedPaths));
    }

    document.getElementById("step-seven-placeholder").classList.add("hidden");
    document.getElementById("step-eight-placeholder").classList.remove("hidden");
    document.getElementById("share-preview").classList.add("hidden");
    document.getElementById("archive-room-placeholder").classList.add("hidden");
    document.getElementById("open-archive-room").classList.toggle("hidden", !hasCompletedAllPaths());
  }

  function getCompletedPaths() {
    try {
      var saved = JSON.parse(localStorage.getItem("nfd_completed_paths") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function hasCompletedAllPaths() {
    var paths = getCompletedPaths();
    return paths.indexOf("official") !== -1 &&
      paths.indexOf("incomplete") !== -1 &&
      paths.indexOf("independent") !== -1;
  }

  function getInvestigationMinutes() {
    var minutes = Math.max(1, Math.round((Date.now() - gameStartTime) / 60000));
    return isFinite(minutes) ? minutes : 8;
  }

  function getShareContent() {
    var path = selectedReportPath || "incomplete";
    var pairCount = recordsRoomState.matchedPairCount || 0;
    var footnoteCount = recordsRoomState.footnoteCount || 0;
    var minutes = getInvestigationMinutes();
    var content = {
      title: "我没有找到全部证据，\n但历史真相比我找到的更沉重。",
      subtitle: "那些我无法补全的碎片，\n已经有人替我们记录下来了。",
      quote: "“我会死吗？”\n医生答不出。\n他的白细胞还在降。",
      stats: "证据核对：" + pairCount + "/4组 | 原始档案：" + footnoteCount + "/6份",
      note: "你的调查留下了缺口，但真相不会因此消失。",
      cta: "你愿意帮我补全剩下的碎片吗？\n转发，让更多人加入调查。"
    };

    if (path === "independent") {
      content.title = "我用调查材料，\n重构了一条被遮蔽的事实链。";
      content.subtitle = "1954年，一艘渔船上的23个渔民，\n用他们的身体，揭露了比爆炸更持久的真相。";
      content.quote = "“他的身体像被电流烧灼，\n身下一定压着一根高压电线。”\n——久保山爱吉，临终前";
      content.stats = "证据核对：" + pairCount + "/4组 | 原始档案：" + footnoteCount + "/6份\n调查时长：约" + minutes + "分钟";
      content.note = "";
      content.cta = "真相不会被行政声明终止。\n转发，让更多人看见。";
    } else if (path === "official") {
      content.title = "我选择了相信官方。\n但历史真相告诉我，我错了。";
      content.subtitle = "有些谎言，不需要编造，\n只需要隐瞒就够了。";
      content.quote = "“他们不想让你知道的事，\n都在这艘船上。”\n——匿名信";
      content.stats = "证据核对：" + pairCount + "/4组 | 原始档案：" + footnoteCount + "/6份";
      content.note = "即使你选择相信，事实也不会改变。";
      content.cta = "不要让别人替你判断。\n转发，自己去查。";
    }

    return content;
  }

  function generateShareCard() {
    shareImageCanvas = document.getElementById("share-card-canvas");
    var ctx = shareImageCanvas.getContext("2d");
    var content = getShareContent();
    var w = shareImageCanvas.width;
    var h = shareImageCanvas.height;

    ctx.fillStyle = "#ead9b5";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,60,30,0.05)";
    for (var i = 0; i < 900; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.strokeStyle = "#7f221c";
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.fillStyle = "#26211b";
    ctx.textAlign = "center";
    ctx.font = "bold 54px SimHei, Microsoft YaHei, sans-serif";
    ctx.fillText("《核沉降物的侦探》", w / 2, 120);
    ctx.font = "32px Courier New, monospace";
    ctx.fillText("一份独立调查报告", w / 2, 172);
    ctx.strokeStyle = "#8a2a24";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(160, 205);
    ctx.lineTo(w - 160, 205);
    ctx.stroke();

    drawCanvasText(ctx, content.title, 90, 300, w - 180, 58, "#7b241f", "bold 58px SimHei, Microsoft YaHei, sans-serif");
    drawCanvasText(ctx, content.subtitle, 90, 455, w - 180, 36, "#2f2921", "36px SimSun, serif");

    ctx.fillStyle = "rgba(127,34,28,0.08)";
    ctx.fillRect(88, 630, w - 176, 250);
    drawCanvasText(ctx, content.quote, 120, 695, w - 240, 38, "#332820", "38px SimSun, serif");

    drawCanvasText(ctx, content.stats, 90, 970, w - 180, 32, "#30271f", "bold 32px Courier New, monospace");
    if (content.note) {
      drawCanvasText(ctx, content.note, 90, 1065, w - 180, 32, "#6b4b34", "32px SimSun, serif");
    }
    drawCanvasText(ctx, content.cta, 90, 1135, w - 180, 36, "#7b241f", "bold 36px SimHei, sans-serif");

    ctx.fillStyle = "#2b241c";
    ctx.font = "28px Courier New, monospace";
    ctx.textAlign = "left";
    ctx.fillText("扫码体验《核沉降物的侦探》", 86, 1300);
    ctx.fillText("自己揭开1954年那段被遮蔽的真相", 86, 1340);
    ctx.fillText("#核沉降物的侦探", 86, 1380);

    drawQrPlaceholder(ctx, 800, 1240, 150);

    ctx.save();
    ctx.translate(760, 1110);
    ctx.rotate(-0.14);
    ctx.strokeStyle = "#92231d";
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, 230, 88);
    ctx.fillStyle = "#92231d";
    ctx.font = "bold 34px Courier New, monospace";
    ctx.fillText("已存档·1954年", 16, 56);
    ctx.restore();

    document.getElementById("share-preview").classList.remove("hidden");
    document.getElementById("share-signature").textContent =
      (selectedReportPath === "independent") ? "调查记者签名：匿名调查记者" : "";
    shareCardGenerated = true;
    canvasToBlob(shareImageCanvas).then(function (blob) {
      lastShareCardBlob = blob;
    });
  }

  function drawCanvasText(ctx, text, x, y, maxWidth, lineHeight, color, font) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "left";
    var lines = String(text).split("\n");
    var currentY = y;
    for (var i = 0; i < lines.length; i++) {
      var words = lines[i].split("");
      var line = "";
      for (var n = 0; n < words.length; n++) {
        var test = line + words[n];
        if (ctx.measureText(test).width > maxWidth && line !== "") {
          ctx.fillText(line, x, currentY);
          line = words[n];
          currentY += lineHeight;
        } else {
          line = test;
        }
      }
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }
  }

  function drawQrPlaceholder(ctx, x, y, size) {
    ctx.fillStyle = "#f7edd6";
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = "#272119";
    for (var r = 0; r < 9; r++) {
      for (var c = 0; c < 9; c++) {
        if ((r * c + r + c) % 3 !== 0) {
          ctx.fillRect(x + 10 + c * 14, y + 10 + r * 14, 10, 10);
        }
      }
    }
    ctx.fillStyle = "#7b241f";
    ctx.font = "20px SimHei, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("扫码体验", x + size / 2, y + size / 2 + 8);
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        resolve(blob);
      }, "image/png");
    });
  }

  async function saveShareCard() {
    if (!shareCardGenerated) generateShareCard();
    var blob = lastShareCardBlob || await canvasToBlob(shareImageCanvas);
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "nuclear-fallout-detective-report.png";
    a.click();
    URL.revokeObjectURL(url);
    showShareToast("分享卡片已生成，请在下载文件中查看。");
  }

  async function shareToFriend() {
    if (!shareCardGenerated) generateShareCard();
    var pairCount = recordsRoomState.matchedPairCount || 0;
    var footnoteCount = recordsRoomState.footnoteCount || 0;
    var text = "我完成了《核沉降物的侦探》调查。\n证据核对：" + pairCount + "/4组，原始档案：" + footnoteCount + "/6份。\n物理事实不会被行政声明终止。";
    try {
      var blob = lastShareCardBlob || await canvasToBlob(shareImageCanvas);
      var file = new File([blob], "nuclear-fallout-detective-report.png", { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: "核沉降物的侦探", text: text, files: [file] });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: "核沉降物的侦探", text: text, url: location.href });
        return;
      }
    } catch (e) {}

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text + "\n" + location.href);
      showShareToast("分享文案已复制，可以粘贴给朋友。");
    } else {
      showShareToast("请手动复制分享文案：" + text);
    }
  }

  function showShareToast(message) {
    document.getElementById("share-toast").textContent = message;
    setTimeout(function () {
      document.getElementById("share-toast").textContent = "";
    }, 3200);
  }

  function restartInvestigation() {
    sessionStorage.removeItem("nfd_selected_report_path_v2");
    sessionStorage.removeItem("nfd_game_start_time");
    sessionStorage.removeItem("nfd_footnote_count");
    sessionStorage.removeItem("nfd_matched_pair_count");
    sessionStorage.removeItem("nfd_pairing_error_count");
    window.location.href = "index.html";
  }

  function showOfficePlaceholder(id) {
    document.getElementById("office-scene").classList.add("hidden");
    document.getElementById("step-six-placeholder").classList.add("hidden");
    document.getElementById("step-seven-placeholder").classList.add("hidden");
    document.getElementById(id).classList.remove("hidden");
  }

  // --- 实验室事件委托 ---
  document.addEventListener("click", function(event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.dataset.action;
    console.log("[nav-lab] data-action:", action);

    switch (action) {
      // Lab evidence
      case "collect-ash":
        console.log("→ collect-ash");
        collectEvidence("ash");
        break;
      case "collect-note":
        console.log("→ collect-note");
        collectEvidence("note");
        break;
      case "show-official":
        console.log("→ show-official");
        officialPanel.classList.remove("hidden");
        break;
      case "lab-evidence-to-card":
        console.log("→ lab-evidence-to-card");
        showLabArchiveCard();
        break;
      case "store-lab-archive":
        console.log("→ store-lab-archive");
        storeLabArchive();
        break;
      case "show-lab-archive":
        console.log("→ show-lab-archive");
        openLabArchiveCollection();
        break;

      // Scene transitions
      case "go-pairing":
        console.log("→ go-pairing");
        labScene.classList.add("fade-out");
        bottomAction.classList.add("hidden");
        readingPanel.classList.add("hidden");
        setTimeout(function () {
          pairingScreen.classList.remove("hidden");
        }, 420);
        break;
      case "go-office":
        console.log("→ go-office: enterOfficeScene");
        goOfficeFromLab();
        break;
      case "go-records-room":
        console.log("→ go-records-room: enterRecordsRoom");
        enterRecordsRoom();
        break;
      case "go-report":
        console.log("→ go-report: publishFromRecordsRoom");
        publishFromRecordsRoom();
        break;
      case "go-final-report":
        console.log("→ go-final-report: enterFinalReportStep");
        sessionStorage.setItem("nfd_selected_report_path_v2", selectedReportPath);
        enterFinalReportStep();
        break;
      case "go-history":
        console.log("→ go-history: startTruthRevealFlow");
        startTruthRevealFlow();
        break;
      case "go-conclusion":
        console.log("→ go-conclusion: showFinalConclusion");
        showFinalConclusion();
        break;
      case "go-share":
        console.log("→ go-share: enterShareStep");
        enterShareStep();
        break;
      case "return-records":
        console.log("→ return-records");
        document.getElementById("step-seven-placeholder").classList.add("hidden");
        document.getElementById("step-eight-placeholder").classList.add("hidden");
        document.getElementById("step-six-placeholder").classList.remove("hidden");
        document.getElementById("records-worktable").classList.remove("collapsed");
        document.getElementById("records-publish-anytime").classList.remove("hidden");
        break;
      case "check-again":
        console.log("→ check-again");
        document.getElementById("records-draft").classList.add("hidden");
        document.getElementById("records-worktable").classList.remove("collapsed");
        document.getElementById("records-publish-anytime").classList.remove("hidden");
        break;
      case "select-report":
        console.log("→ select-report:", target.dataset.path);
        chooseReportPath(target);
        break;
      case "open-footnote":
        console.log("→ open-footnote:", target.dataset.footnote);
        openFootnote(target.dataset.footnote);
        break;

      // Share page actions
      case "generate-share":
        console.log("→ generate-share");
        generateShareCard();
        break;
      case "save-share":
        console.log("→ save-share");
        saveShareCard();
        break;
      case "share-friend":
        console.log("→ share-friend");
        shareToFriend();
        break;
      case "close-share":
        console.log("→ close-share");
        document.getElementById("share-preview").classList.add("hidden");
        break;
      case "restart":
        console.log("→ restart");
        document.getElementById("restart-confirm").classList.remove("hidden");
        break;
      case "restart-confirm":
        console.log("→ restart-confirm");
        restartInvestigation();
        break;
      case "restart-cancel":
        console.log("→ restart-cancel");
        document.getElementById("restart-confirm").classList.add("hidden");
        break;
      case "open-archive":
        console.log("→ open-archive");
        document.getElementById("archive-room-placeholder").classList.remove("hidden");
        break;
      case "back-to-share":
        console.log("→ back-to-share");
        document.getElementById("archive-room-placeholder").classList.add("hidden");
        break;

      default:
        break;
    }
  });
})();
