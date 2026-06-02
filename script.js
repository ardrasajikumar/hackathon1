const tooltip = document.createElement("div");
tooltip.id = "imgTooltip";

const tooltipImg = document.createElement("img");

tooltip.appendChild(tooltipImg);
document.body.appendChild(tooltip);
console.log("SCRIPT LOADED");
let hiddenNodes = [];

let revealIndex = 0;

let scale = 1;

let offsetX = 0;

let offsetY = 0;

const viewport =
  document.getElementById("viewport");

const container =
  document.getElementById("mapContainer");

const connectionLayer =
  document.getElementById("connectionLayer");

/* =========================
   🌐 PAN + ZOOM
========================= */

let isPanning = false;

let startX, startY;

viewport.addEventListener(
  "mousedown",
  (e) => {

    isPanning = true;

    startX = e.clientX - offsetX;

    startY = e.clientY - offsetY;
  }
);

document.addEventListener(
  "mousemove",
  (e) => {

    if (!isPanning) return;

    offsetX =
      e.clientX - startX;

    offsetY =
      e.clientY - startY;

    updateTransform();
  }
);

document.addEventListener(
  "mouseup",
  () => {

    isPanning = false;
  }
);

viewport.addEventListener(
  "wheel",
  (e) => {

    e.preventDefault();

    scale +=
      e.deltaY < 0
      ? 0.1
      : -0.1;

    scale =
      Math.min(
        Math.max(0.5, scale),
        2
      );

    updateTransform();
  }
);

function updateTransform() {

  const transform =
    `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;

  container.style.transform =
    transform;

  connectionLayer.style.transform =
    transform;
}

/* =========================
   🧠 GROUPING
========================= */

function groupConcepts(items) {

  const groups = {
    Nature: [],
    Space: [],
    Science: [],
    Technology: [],
    Other: []
  };

  items.forEach(item => {

    const lower =
      item.toLowerCase();

    if (
      lower.includes("sun") ||
      lower.includes("water") ||
      lower.includes("tree") ||
      lower.includes("plant")
    ) {

      groups.Nature.push(item);

    } else if (

      lower.includes("earth") ||
      lower.includes("mars") ||
      lower.includes("moon")
    ) {

      groups.Space.push(item);

    } else if (

      lower.includes("atom") ||
      lower.includes("energy")
    ) {

      groups.Science.push(item);

    } else if (

      lower.includes("computer") ||
      lower.includes("ai")
    ) {

      groups.Technology.push(item);

    } else {

      groups.Other.push(item);
    }
  });

  return groups;
}

/* =========================
   ⚡ CONNECTION
========================= */

function drawConnection(
  x1,
  y1,
  x2,
  y2
) {

  const line =
    document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    );

  const controlX =
    (x1 + x2) / 2;

  const controlY =
    (y1 + y2) / 2 - 80;

  const pathData = `
    M ${x1} ${y1}
    Q ${controlX} ${controlY}
    ${x2} ${y2}
  `;

  line.setAttribute("d", pathData);

  line.setAttribute(
    "class",
    "connection-line"
  );

  connectionLayer.appendChild(line);
}

/* =========================
   🚀 GENERATE MAP
========================= */
console.log("FUNCTION READY");

function convertToVisual() {
  console.log("BUTTON CLICKED");

  container.innerHTML = "";

  connectionLayer.innerHTML = "";

  const text =
    document.getElementById("inputText").value;

  if (!text.trim()) {

    alert("Enter some ideas");

    return;
  }

  const items =
    text
      .split(/[.,\n]/)
      .map(s => s.trim())
      .filter(Boolean);

  const groups =
    groupConcepts(items);

  const groupNames =
    Object.keys(groups);

  const centerX =
  viewport.clientWidth / 2;

const centerY =
  viewport.clientHeight / 2;

  const mainNode =
  document.createElement("div");

mainNode.className =
  "center-node";

mainNode.innerText =
  "🧠 MAIN TOPIC";

mainNode.style.left =
  centerX + "px";

mainNode.style.top =
  centerY + "px";

container.appendChild(mainNode);

  const columns = 2;

  const spacingX = 700;

  const spacingY = 500;

  let visibleGroups = 0;

  for (
    let g = 0;
    g < groupNames.length;
    g++
  ) {

    const groupName =
      groupNames[g];

    const concepts =
      groups[groupName];

    if (concepts.length === 0)
      continue;

    const row =
      Math.floor(
        visibleGroups / columns
      );

    const col =
      visibleGroups % columns;

    const groupX =
  centerX +
  (col - 0.5) * 500;

const groupY =
  centerY +
  (row - 0.5) * 350;

    visibleGroups++;

    /* 🌟 GROUP NODE */

    const groupNode =
      document.createElement("div");

    groupNode.className =
      "group-node";

    groupNode.innerText =
      groupName;

    groupNode.style.left =
      groupX + "px";

    groupNode.style.top =
      groupY + "px";

    container.appendChild(groupNode);
    drawConnection(
  centerX,
  centerY,
  groupX,
  groupY
);

    /* 🌿 CONCEPTS */

    const radius = 180;

    for (
      let i = 0;
      i < concepts.length;
      i++
    ) {

      const angle =
        (i / concepts.length)
        * 2
        * Math.PI;

      const x =
        groupX +
        radius *
        Math.cos(angle);

      const y =
        groupY +
        radius *
        Math.sin(angle);

      const node =
        document.createElement("div");

      node.className = "node";

/* 🌟 ADD IMAGE PATH */
node.innerText = "📌 " + concepts[i];

getWikiImage(concepts[i]).then(img => {
  if (img) {
    node.setAttribute("data-img", img);
  }
});
      node.style.left =
        x + "px";

      node.style.top =
        y + "px";

      container.appendChild(node);

      drawConnection(
        groupX,
        groupY,
        x,
        y
      );
    }
  }

  updateTransform();
}

/* =========================
   🧠 STUDY MODE
========================= */

function startStudyMode() {

  hiddenNodes =
    Array.from(
      document.querySelectorAll(".node")
    );

  revealIndex = 0;

  hiddenNodes.forEach(node => {

    node.style.opacity = "0";
  });
}

function revealNextNode() {

  if (
    revealIndex >= hiddenNodes.length
  ) return;

  hiddenNodes[revealIndex]
    .style.opacity = "1";

  revealIndex++;
}

function revealAllNodes() {

  hiddenNodes.forEach(node => {

    node.style.opacity = "1";
  });
}
document.addEventListener("mouseover", (e) => {
  if (!e.target.classList.contains("node")) return;

  const img = e.target.getAttribute("data-img");

  if (!img) return;

  tooltipImg.src = img;
  tooltip.style.display = "block";
});

document.addEventListener("mousemove", (e) => {
  tooltip.style.left = e.pageX + 15 + "px";
  tooltip.style.top = e.pageY + 15 + "px";
});

document.addEventListener("mouseout", (e) => {
  if (!e.target.classList.contains("node")) return;

  tooltip.style.display = "none";
});
async function getWikiImage(title) {
  try {
    const url =
      `https://en.wikipedia.org/api/rest_v1/page/summary/` +
      encodeURIComponent(title);

    const res = await fetch(url);
    const data = await res.json();

    return data.thumbnail?.source || null;

  } catch (err) {
    console.log("Wiki fetch error:", err);
    return null;
  }
}