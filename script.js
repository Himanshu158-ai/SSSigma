const canvas = document.querySelector(".canvas");

const rectBtn = document.getElementById("rectBtn");
const textBtn = document.getElementById("textBtn");
const circlBtn = document.getElementById("CircleBtn");
const deleteBtn = document.getElementById("Delete");

const inputs = document.querySelectorAll(".sidebar.right input");
const widthInput = inputs[0];
const heightInput = inputs[1];
const bgInput = inputs[2];
const textInput = inputs[3];
const clippath = inputs[4];

let data = [];


let selected = null;
let selectedDiv = null;

// Create
function createElement(type) {
  let zCounter = 1;

  data.forEach(el => {
    if (el.zIndex && el.zIndex >= zCounter) {
      zCounter = Number(el.zIndex) + 1;
    }
  });


  let id = data.length > 0
    ? Number(data[data.length - 1].id) + 1
    : 0;


  console.log(id, zCounter);
  const el = document.createElement("div");
  el.className = "element";
  el.dataset.type = type;
  el.style.left = "60px";
  el.style.top = "60px";
  el.style.position = "absolute";
  el.style.zIndex = zCounter++;
  el.id = id++;
  if (type === "text") {
    el.style.width = "120px";
    el.style.height = "30px";
    el.textContent = "Text";
    el.style.background = "transparent";
    el.style.color = "#000";
  } else if (type === "circle") {
    el.style.background = "#a839f8";
    el.style.width = "120px";
    el.style.height = "120px";
    el.style.borderRadius = "50%";
  } else {
    el.style.background = "#3b82f6";
    el.style.width = "120px";
    el.style.height = "80px";
  }

  data.push({
    text: el.textContent,
    class: el.className,
    id: el.id,
    zIndex: el.style.zIndex,
    left: el.style.left,
    top: el.style.top,
    width: el.style.width,
    height: el.style.height,
    background: el.style.background,
    clipPath: el.style.clipPath,
    borderRadius: el.style.borderRadius,
    rotation: 0
  })

  canvas.appendChild(el);
  select(el);
  enableDrag(el);
}

//Delete
function deleteElement(divv) {
  if (!divv) return;
  let index = data.findIndex(item => item.id === divv.id);
  data.splice(index, 1);

  localStorage.setItem("figmaElements", JSON.stringify(data));
  divv.remove();
}


//On Load
function loadFromLocal() {
  const dets = JSON.parse(localStorage.getItem("figmaElements"));
  if (!dets) return;
  console.log(dets);
  data = dets;

  data.forEach(item => {
    const box = document.createElement("div");

    box.id = item.id;
    box.style.zIndex = item.zIndex;
    box.className = item.class;
    box.style.position = "absolute";
    box.style.width = item.width;
    box.style.height = item.height;
    box.style.background = item.background;
    box.style.left = item.left;
    box.style.top = item.top;
    box.style.clipPath = item.clipPath;
    box.style.borderRadius = item.borderRadius;
    box.textContent = item.text;
    box.style.transform = `rotate(${item.rotation || 0}deg)`;

    canvas.appendChild(box);
    select(box);
    enableDrag(box);
    console.log("complete");
  });
}
window.onload = loadFromLocal;


//Selection
function select(el) {
  clearSelection();
  selected = el;
  el.classList.add("selected");
  selectedDiv = el;
  addRotateHandle(el);
  updatePanel();
}

//Clerselection
function clearSelection() {
  if (!selected) return;
  selected.classList.remove("selected");
  selected = null;
  removeRotateHandle();
}


canvas.addEventListener("mousedown", (e) => {
  if (e.target === canvas) clearSelection();
});

//Drag
function enableDrag(el) {
  el.addEventListener("mousedown", (e) => {
    select(el);

    let startX = e.clientX - el.offsetLeft;
    let startY = e.clientY - el.offsetTop;

    function move(ev) {
      let x = ev.clientX - startX;
      let y = ev.clientY - startY;

      x = Math.max(0, Math.min(x, canvas.clientWidth - el.offsetWidth));
      y = Math.max(0, Math.min(y, canvas.clientHeight - el.offsetHeight));

      el.style.left = x + "px";
      el.style.top = y + "px";

      // ✅ Find correct data object
      const obj = data.find(item => String(item.id) === String(el.id));
      if (!obj) return;

      obj.left = x + "px";
      obj.top = y + "px";
    }

    function stop() {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", stop);
    }

    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", stop);
  });
}

// Rotate
function addRotateHandle(el) {
  if (!selected) return;

  removeRotateHandle();

  const handle = document.createElement("div");
  handle.className = "rotate-handle";
  el.appendChild(handle);

  handle.addEventListener("mousedown", (e) => {
    e.stopPropagation();

    function rotate(ev) {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = ev.clientX - centerX;
      const dy = ev.clientY - centerY;

      let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;

      el.style.transform = `rotate(${angle}deg)`;

      const obj = data.find(item => item.id == el.id);
      if (obj) obj.rotation = angle;
    }

    function stop() {
      document.removeEventListener("mousemove", rotate);
      document.removeEventListener("mouseup", stop);
    }

    document.addEventListener("mousemove", rotate);
    document.addEventListener("mouseup", stop);
  });
}

function removeRotateHandle() {
  document.querySelectorAll(".rotate-handle").forEach(h => h.remove());
}



//Properties
function updatePanel() {
  if (!selected) return;

  widthInput.value = selected.offsetWidth;
  heightInput.value = selected.offsetHeight;

  let bg = getComputedStyle(selected).backgroundColor;
  bgInput.value = bg.includes("rgba") ? "#ffffff" : rgbToHex(bg);
  textInput.value = selected.textContent || "";
  clippath.value = selected.textContent || "";
}

//Update
function updateData(key, value) {
  console.log("Selected ID:", selected.id);
  console.log("Data IDs:", data.map(d => d.id));

  const obj = data.find(item => item.id == selected.id);
  console.log("Found Obj:", obj);

  obj[key] = value;
}

widthInput.oninput = () => {
  if (!selected) return;

  selected.style.width = widthInput.value + "px";
  updateData("width", widthInput.value + "px");
}
heightInput.oninput = () => {
  if (!selected) return;

  selected.style.height = heightInput.value + "px";
  updateData("height", heightInput.value + "px");
}
bgInput.oninput = () => {
  if (!selected) return;

  selected.style.background = bgInput.value;
  updateData("background", bgInput.value);
}
textInput.oninput = () => {
    if (!selected) return;

  selected.textContent = textInput.value;
  updateData("text", textInput.value);
}
clippath.oninput = () => {
  if (!selected) return;

  selected.style.clipPath = clippath.value;
  updateData("clipPath", clippath.value);
}

//Save
function saveToLocal() {
  localStorage.setItem("figmaElements", JSON.stringify(data));
  console.log("done");
}

document.querySelector(".export").addEventListener('click', () => {
  saveToLocal();
})

// Buttons
rectBtn.onclick = () => createElement("rect");
textBtn.onclick = () => createElement("text");
circlBtn.onclick = () => createElement("circle");
deleteBtn.onclick = () => deleteElement(selectedDiv);

//Color convert
function rgbToHex(color) {
  if (color.includes("rgba") && color.endsWith(", 0)")) {
    return "#000000"; // fallback for transparent
  }

  let rgb = color.match(/\d+/g);
  return "#" + rgb.slice(0, 3).map(x =>
    parseInt(x).toString(16).padStart(2, "0")
  ).join("");
}

//Zindex
const bringFrontBtn = document.getElementById("bringFront");
const sendBackBtn = document.getElementById("sendBack");

bringFrontBtn.onclick = () => {
  if (!selected) return;

  const maxZ = getMaxZ() + 1;
  selected.style.zIndex = maxZ;

  updateData("zIndex", maxZ);
};

sendBackBtn.onclick = () => {
  if (!selected) return;

  const minZ = getMinZ() - 1;
  selected.style.zIndex = minZ;

  updateData("zIndex", minZ);
};


function getMaxZ() {
  return Math.max(
    ...[...document.querySelectorAll(".element")].map(
      el => +el.style.zIndex || 0
    )
  );
}

function getMinZ() {
  return Math.min(
    ...[...document.querySelectorAll(".element")].map(
      el => +el.style.zIndex || 0
    )
  );
}
