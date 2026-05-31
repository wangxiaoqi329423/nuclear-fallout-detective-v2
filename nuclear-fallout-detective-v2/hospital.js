/* ============================================
   核沉降物的侦探 — 调查场景：东京大学医院
   ============================================ */

// --- DOM 引用 ---
var chartContainer  = document.getElementById("chart-container");
var chartModal      = document.getElementById("chart-modal");
var chartModalText  = document.getElementById("chart-modal-text");
var chartCloseBtn   = document.getElementById("chart-close");
var comparisonPanel = document.getElementById("comparison-panel");
var btnOfficial     = document.getElementById("btn-official");
var officialPanel   = document.getElementById("official-panel");
var officialClose   = document.getElementById("official-close");
var archiveOverlay  = document.getElementById("archive-overlay");
var btnNext         = document.getElementById("btn-next");
var evidenceCount   = document.getElementById("evidence-count");
var tooltip         = document.getElementById("tooltip");
var subtitleEl      = document.getElementById("hospital-subtitle");

// --- 工具函数 ---

function delay(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function typeText(el, text, speed) {
  speed = speed || 60;
  el.textContent = "";
  el.classList.add("typing");

  return new Promise(function (resolve) {
    var i = 0;
    var timer = setInterval(function () {
      el.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        el.classList.remove("typing");
        resolve();
      }
    }, speed);
  });
}

function typeTextAppend(el, text, speed) {
  speed = speed || 60;
  el.classList.add("typing");

  return new Promise(function (resolve) {
    var i = 0;
    var timer = setInterval(function () {
      el.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        el.classList.remove("typing");
        resolve();
      }
    }, speed);
  });
}

function appendLine(el, text) {
  if (el.textContent.length > 0 && !el.textContent.endsWith("\n")) {
    el.textContent += "\n";
  }
  el.textContent += text;
}

// --- 病历段落定义 ---

var chartSections = [
  // 标题
  {
    lines: ["东京大学医院联合诊疗记录"],
    speed: 50,
    pause: 800
  },
  // 患者信息
  {
    lines: [
      "",
      "患者：久保山爱吉",
      "年龄：39岁",
      "职业：第五福龙丸无线电报务员",
      "入院：1954年3月17日",
      "主治医生：熊取敏郎"
    ],
    speed: 45,
    pause: 1000
  },
  // 症状记录
  {
    lines: [
      "",
      "—— 症状记录 ——"
    ],
    speed: 50,
    pause: 600
  },
  {
    lines: [
      "全身倦怠",
      "脱发",
      "皮肤色素沉着",
      "恶心",
      "食欲不振",
      "头痛"
    ],
    speed: 55,
    pause: 1000
  },
  // 医生观察
  {
    lines: [
      "—— 医生观察 ——"
    ],
    speed: 50,
    pause: 600
  },
  {
    lines: [
      "面部与颈部皮肤呈铅灰色。",
      "患者女儿曾说：",
      "\"爸爸看起来像黑人一样黑。\"",
      "双耳及手指出现水疱与溃烂。",
      "头发轻触即可脱落。",
      "眼部持续充血。"
    ],
    speed: 50,
    pause: 1000
  },
  // 放射线评估
  {
    lines: [
      "—— 放射线评估 ——"
    ],
    speed: 50,
    pause: 600
  },
  {
    lines: [
      "体表残留放射性：9 mR/h",
      "累计全身剂量：250-330 rad",
      "参考致死阈值：400-500 rad",
      "",
      "检测到内部放射性污染。"
    ],
    speed: 50,
    pause: 1000
  },
  // 医生结论（高亮段）
  {
    lines: [
      "—— 医生结论 ——"
    ],
    speed: 50,
    pause: 500
  },
  {
    lines: [
      "\"官方说危险轻微。",
      "但我们看到的是现实。\""
    ],
    speed: 65,
    pause: 1200
  }
];

// --- 开场字幕 ---

async function playSubtitle() {
  await delay(300);
  subtitleEl.classList.add("typing");
  await typeText(subtitleEl, "Tokyo University Hospital · Late March 1954", 55);
  await delay(1500);
  subtitleEl.classList.remove("typing");
  subtitleEl.style.opacity = "0";
  await delay(800);
  subtitleEl.style.display = "none";
}

// --- 病历阅读序列 ---

async function playChart() {
  chartModal.classList.remove("hidden");
  chartCloseBtn.classList.add("hidden");
  comparisonPanel.classList.add("hidden");
  chartModalText.textContent = "";
  chartModalText.classList.remove("verdict");

  await delay(500);

  // 逐段打字
  for (var s = 0; s < chartSections.length; s++) {
    var section = chartSections[s];
    for (var l = 0; l < section.lines.length; l++) {
      if (l > 0 || (s > 0 && chartModalText.textContent.length > 0)) {
        chartModalText.textContent += "\n";
      }
      await typeTextAppend(chartModalText, section.lines[l], section.speed);
    }
    await delay(section.pause);
  }

  // 医生结论高亮
  chartModalText.classList.add("verdict");

  await delay(800);

  // 自动弹出对比面板
  comparisonPanel.classList.remove("hidden");

  // 显示关闭按钮
  chartCloseBtn.classList.remove("hidden");
}

// --- 病历关闭 → 证据收集完成 ---

function onChartClose() {
  chartModal.classList.add("hidden");

  // 更新证据计数
  evidenceCount.textContent = "1";
  evidenceCount.classList.add("complete");

  // 弹出档案卡
  setTimeout(function () {
    archiveOverlay.classList.remove("hidden");
  }, 500);
}

// --- 官方说法面板 ---

function openOfficialPanel() {
  officialPanel.classList.remove("hidden");
}

function closeOfficialPanel() {
  officialPanel.classList.add("hidden");
}

// --- 可选物品交互 ---

var roomObjects = document.querySelectorAll(".room-object");

function showTooltip(e, text) {
  tooltip.textContent = text;
  tooltip.classList.add("visible");

  var room = document.getElementById("room-scene");
  var roomRect = room.getBoundingClientRect();
  var x = e.clientX - roomRect.left + 16;
  var y = e.clientY - roomRect.top - 40;

  if (x + 200 > roomRect.width)  x = roomRect.width - 210;
  if (y < 10) y = 10;

  tooltip.style.left = x + "px";
  tooltip.style.top  = y + "px";
}

function hideTooltip() {
  tooltip.classList.remove("visible");
}

// --- 事件绑定 ---

chartContainer.addEventListener("click", function () {
  playChart();
});

chartCloseBtn.addEventListener("click", function () {
  onChartClose();
});

btnOfficial.addEventListener("click", function () {
  openOfficialPanel();
});

officialClose.addEventListener("click", function () {
  closeOfficialPanel();
});

document.querySelector(".official-panel-overlay").addEventListener("click", function () {
  closeOfficialPanel();
});

btnNext.addEventListener("click", function () {
  window.location.href = "lab.html";
});

// 可选物品 tooltip
for (var k = 0; k < roomObjects.length; k++) {
  (function (obj) {
    obj.addEventListener("click", function (e) {
      e.stopPropagation();
      var label = obj.getAttribute("data-label");
      showTooltip(e, label);

      clearTimeout(obj._tooltipTimer);
      obj._tooltipTimer = setTimeout(function () {
        hideTooltip();
      }, 3000);
    });
  })(roomObjects[k]);
}

// 点击空白隐藏 tooltip
document.getElementById("room-scene").addEventListener("click", function (e) {
  if (!e.target.closest(".room-object")) {
    hideTooltip();
  }
});

// --- 入口 ---
(async function init() {
  await playSubtitle();
  // 字幕淡出后，病历夹已在场景中可点击
})();
