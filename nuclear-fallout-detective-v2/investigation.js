/* ============================================
   核沉降物的侦探 — 调查场景：久保山家
   ============================================ */

// --- DOM 引用 ---
var diaryContainer   = document.getElementById("diary-container");
var diaryModal       = document.getElementById("diary-modal");
var diaryModalText   = document.getElementById("diary-modal-text");
var diaryCloseBtn    = document.getElementById("diary-close");
var btnOfficial      = document.getElementById("btn-official");
var officialPanel    = document.getElementById("official-panel");
var officialClose    = document.getElementById("official-close");
var archiveOverlay   = document.getElementById("archive-overlay");
var btnNext          = document.getElementById("btn-next");
var evidenceCount    = document.getElementById("evidence-count");
var tooltip          = document.getElementById("tooltip");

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

// --- 日记阅读序列 ---

var diaryParagraphs = [
  { text: "【久保山爱吉的日记】", speed: 50 },
  { text: "", speed: 30 },
  { text: "“3月1日，天还没亮。\n西边的天空突然亮起来。\n像日出。\n但那是西边。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“后来下了白色灰烬。\n像雪。\n但很重。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“返港后，\n我的头发开始大把脱落。\n皮肤像被烧过一样。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“我的身体像被电流烧灼。\n身下一定压着一根高压电线。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“医生说我的白细胞在下降。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“我不知道这是什么病。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“但我见过广岛的照片。”", speed: 55 },
  { text: "", speed: 30 },
  { text: "“这是原子病吗？”", speed: 70 },
  { text: "", speed: 30 },
  { text: "——无线电报务员 久保山爱吉", speed: 60 },
  { text: "", speed: 20 },
  { text: "最后写于入院前夜\n1954年3月", speed: 60 }
];

async function playDiary() {
  // 打开日记弹窗
  diaryModal.classList.remove("hidden");
  diaryCloseBtn.classList.add("hidden");
  diaryModalText.textContent = "";

  await delay(500);

  // 逐段打字
  for (var i = 0; i < diaryParagraphs.length; i++) {
    var p = diaryParagraphs[i];
    if (p.text === "") {
      await delay(600);
      continue;
    }
    // 用换行符分段，逐行打字并保留换行
    var lines = p.text.split("\n");
    for (var j = 0; j < lines.length; j++) {
      if (j > 0) {
        diaryModalText.textContent += "\n";
      }
      await typeTextAppend(diaryModalText, lines[j], p.speed);
    }
    await delay(500);
  }

  // 打字完成，显示关闭按钮
  diaryCloseBtn.classList.remove("hidden");
}

/**
 * 追加式打字：不清空已有内容，在末尾追加
 */
function typeTextAppend(el, text, speed) {
  speed = speed || 60;
  el.classList.add("typing");

  var startLen = el.textContent.length;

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

// --- 日记关闭 → 证据收集完成 ---

function onDiaryClose() {
  diaryModal.classList.add("hidden");

  // 更新证据计数
  evidenceCount.textContent = "1";
  evidenceCount.classList.add("complete");

  // 短暂延迟后弹出档案卡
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

  // 定位
  var room = document.getElementById("room-scene");
  var roomRect = room.getBoundingClientRect();
  var x = e.clientX - roomRect.left + 16;
  var y = e.clientY - roomRect.top - 40;

  // 确保不超出边界
  if (x + 200 > roomRect.width)  x = roomRect.width - 210;
  if (y < 10) y = 10;

  tooltip.style.left = x + "px";
  tooltip.style.top  = y + "px";
}

function hideTooltip() {
  tooltip.classList.remove("visible");
}

// --- 事件绑定 ---

diaryContainer.addEventListener("click", function () {
  playDiary();
});

diaryCloseBtn.addEventListener("click", function () {
  onDiaryClose();
});

btnOfficial.addEventListener("click", function () {
  openOfficialPanel();
});

officialClose.addEventListener("click", function () {
  closeOfficialPanel();
});

// 点击遮罩关闭官方面板
document.querySelector(".official-panel-overlay").addEventListener("click", function () {
  closeOfficialPanel();
});

// 下一步按钮
btnNext.addEventListener("click", function () {
  window.location.href = "hospital.html";
});

// 可选物品：显示/隐藏 tooltip
for (var k = 0; k < roomObjects.length; k++) {
  (function (obj) {
    obj.addEventListener("click", function (e) {
      e.stopPropagation();
      var label = obj.getAttribute("data-label");
      showTooltip(e, label);

      // 3秒后自动隐藏
      clearTimeout(obj._tooltipTimer);
      obj._tooltipTimer = setTimeout(function () {
        hideTooltip();
      }, 3000);
    });
  })(roomObjects[k]);
}

// 点击空白区域隐藏 tooltip
document.getElementById("room-scene").addEventListener("click", function (e) {
  if (!e.target.closest(".room-object")) {
    hideTooltip();
  }
});
