import { addDoc, getDocs, deleteDoc, updateDoc, collection, doc } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


import { db } from "./firebase.js";
import { getAuth, onAuthStateChanged, signOut }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


/* ================= AUTH ================= */
const auth = getAuth();
let currentUserId = null;

const userEmailSpan = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");

onAuthStateChanged(auth, user => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    currentUserId = user.uid;
    if (userEmailSpan) userEmailSpan.innerText = user.email;
    fetchTransactions();
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "index.html";
  });
}

/* ================= DOM ================= */
const balance = document.getElementById("balance");
const income = document.getElementById("income");
const expense = document.getElementById("expense");
const savings = document.getElementById("savings");
const list = document.getElementById("list");
const emptyMsg = document.getElementById("emptyMsg");

const form = document.getElementById("form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const dateInput = document.getElementById("date");

const currentDateBtn = document.getElementById("currentDate");
const dateDropdown = document.getElementById("dateDropdown");
const goalName = document.getElementById("goalName");
const goalTarget = document.getElementById("goalTarget");
const goalsList = document.getElementById("goalsList");
const goalForm = document.getElementById("goalForm");
const addGoalBtn = document.getElementById("addGoalBtn");



if (goalForm) {
  goalForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!goalName.value || !goalTarget.value) return;

    await addDoc(
      collection(db, "users", currentUserId, "goals"),
      {
        name: goalName.value,
        target: Number(goalTarget.value),
        createdAt: new Date().toISOString(),
        completed: false
      }
    );

    goalForm.reset();
    goalForm.hidden = true;
    fetchGoals();
  });
}

if (goalsList) {
  goalsList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const id = btn.dataset.id;
    if (!id) return;

    if (btn.classList.contains("mark-done")) {
      await updateDoc(
        doc(db, "users", currentUserId, "goals", id),
        { completed: true }
      );
    }

    if (btn.classList.contains("delete-goal")) {
      await deleteDoc(
        doc(db, "users", currentUserId, "goals", id)
      );
    }

    fetchGoals();
  });
}
/* ===== MENU CALCULATOR FIX ===== */
const menuCalcInput = document.getElementById("menuCalcInput");
const menuCalcBtn = document.getElementById("menuCalcBtn");
const menuCalcResult = document.getElementById("menuCalcResult");
const menuUseResult = document.getElementById("menuUseResult");

if (menuCalcBtn) {
  menuCalcBtn.addEventListener("click", () => {
    try {
      menuCalcResult.innerText = eval(menuCalcInput.value);
    } catch {
      menuCalcResult.innerText = "Invalid expression";
    }
  });
}

if (menuUseResult) {
  menuUseResult.addEventListener("click", () => {
    if (!menuCalcResult.innerText) return;

    // fill amount
    amount.value = menuCalcResult.innerText;

    // switch to dashboard view
    document.querySelectorAll(".view-section").forEach(v => v.hidden = true);
    document.getElementById("view-dashboard").hidden = false;
    document.getElementById("view-dashboard").style.display = "grid";
  });
}

  


/* ================= PROFILE DROPDOWN ================= */
const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");

if (profileBtn && profileMenu) {
  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle("show");
  });

  document.addEventListener("click", () => {
    profileMenu.classList.remove("show");
  });
}
/* ================= SETTINGS DRAWER ================= */
const settingsBtn = document.getElementById("settingsBtn");
const settingsDrawer = document.getElementById("settingsDrawer");
const closeSettings = document.getElementById("closeSettings");

if (settingsBtn && settingsDrawer) {
  settingsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    settingsDrawer.classList.toggle("active");
  });
}

if (closeSettings) {
  closeSettings.addEventListener("click", () => {
    settingsDrawer.classList.remove("active");
  });
}

// close when clicking outside
document.addEventListener("click", () => {
  settingsDrawer.classList.remove("active");
});
/* ================= THEME (LIGHT / DARK) ================= */
const darkToggle = document.getElementById("darkToggle");

// load saved theme
const savedTheme = localStorage.getItem("theme") || "dark";

if (savedTheme === "light") {
  document.body.classList.add("light");
  darkToggle.checked = true;
} else {
  document.body.classList.remove("light");
  darkToggle.checked = false;
}

// toggle
darkToggle.addEventListener("change", () => {
  if (darkToggle.checked) {
    document.body.classList.add("light");
    localStorage.setItem("theme", "light");
  } else {
    document.body.classList.remove("light");
    localStorage.setItem("theme", "dark");
  }
});

/* ================= HEADER INTERACTIONS ================= */

// ---- TODAY DATE TEXT ----
const today = new Date();
currentDateBtn.innerText =
  today.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short"
  }) + " ▾";


/* ================= FILTER STATE ================= */
let selectedMonth = new Date().getMonth();
let dateFilterType = "month"; // today | yesterday | month

/* ================= DATE DROPDOWN ================= */
currentDateBtn.addEventListener("click", () => {
  dateDropdown.classList.toggle("show");
});

dateDropdown.querySelectorAll("div").forEach(item => {
  item.addEventListener("click", () => {
    dateFilterType = item.dataset.type;
    currentDateBtn.innerText = item.innerText + " ▾";
    dateDropdown.classList.remove("show");
    updateUI();
  });
});

/* ================= MONTH FILTER ================= */
document.querySelectorAll(".sidebar li").forEach((li, index) => {
  li.addEventListener("click", () => {
    document.querySelectorAll(".sidebar li")
      .forEach(m => m.classList.remove("active"));

    li.classList.add("active");
    selectedMonth = index;
    updateUI();
  });
});

/* ================= DATA ================= */
let transactions = [];
let chart;

/* ================= FIRESTORE ================= */
async function addTransactionToDB(data) {
  await addDoc(
    collection(db, "users", currentUserId, "transactions"),
    data
  );
}

async function fetchTransactions() {
  const snap = await getDocs(
    collection(db, "users", currentUserId, "transactions")
  );

  transactions = snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));

  updateUI();
  fetchGoals();
  renderGallery();
  generateInsights();


}

async function deleteTransaction(id) {
  await deleteDoc(doc(db, "users", currentUserId, "transactions", id));
  fetchTransactions();
}

async function editTransaction(id, updates) {
  await updateDoc(
    doc(db, "users", currentUserId, "transactions", id),
    updates
  );
  fetchTransactions();
}

/* ================= UI ================= */
function updateUI() {
  const today = new Date();

  const filtered = transactions.filter(t => {
    const d = new Date(t.date);

    if (dateFilterType === "today")
      return d.toDateString() === today.toDateString();

    if (dateFilterType === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      return d.toDateString() === y.toDateString();
    }

    return d.getMonth() === selectedMonth;
  });

  list.innerHTML = "";
  emptyMsg.style.display = filtered.length ? "none" : "block";
  emptyMsg.innerText = "No transactions for this period 🌱";

  const amounts = filtered.map(t => t.amount);
  const inc = amounts.filter(a => a > 0).reduce((a,b)=>a+b,0);
  const exp = amounts.filter(a => a < 0).reduce((a,b)=>a+b,0);
  const total = inc + exp;

  const symbol = localStorage.getItem("currency") || "₹";

  balance.innerText = `${symbol}${total}`;
  income.innerText = `${symbol}${inc}`;
  expense.innerText = `${symbol}${Math.abs(exp)}`;
  savings.innerText = `${symbol}${total}`;

  // Group by day
  const grouped = {};
  filtered.forEach(t => {
    const key = new Date(t.date).toDateString();
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  Object.keys(grouped).forEach(day => {
    const header = document.createElement("li");
    header.className = "day-header";
    header.innerText = day;
    list.appendChild(header);

    grouped[day].forEach(t => {
      const li = document.createElement("li");
      const sign = t.amount < 0 ? "-" : "+";

      li.innerHTML = `<div class="txn-row">
        <span>${t.title}</span>
        
          <span class="${t.amount<0?'minus':'plus'}">
            ${sign}${symbol}${Math.abs(t.amount)}
            ${t.billImage ? `<button class="view-bill" data-img="${t.billImage}">🧾</button>` : ""}

          </span>
          <button class="edit" data-id="${t.id}">✏️</button>
          <button class="delete" data-id="${t.id}">🗑️</button>
        </div>
      `;
      let currentBalance = total;

      list.appendChild(li);
    });
  });
  



  updateChart(filtered);
}

/* ================= LIST ACTIONS ================= */
list.addEventListener("click", async e => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("delete")) {
    if (confirm("Delete transaction?")) await deleteTransaction(id);
  }

  if (e.target.classList.contains("edit")) {
    const t = transactions.find(x => x.id === id);
    const title = prompt("Edit description", t.title);
    const amt = Number(prompt("Edit amount", t.amount));
    if (title && amt) await editTransaction(id, { title, amount: amt });
  }
});

/* ================= FORM ================= */
form.addEventListener("submit", async e => {
  e.preventDefault();

  let billImage = "";

  const billInput = document.getElementById("billImage");

  if (billInput && billInput.files.length > 0) {
    billImage = await readImageAsBase64(billInput.files[0]);
  }

  await addTransactionToDB({
    title: text.value,
    amount: Number(amount.value),
    category: category.value,
    date: dateInput.value,
    billImage // ← stored in Firestore
  });

  form.reset();
  fetchTransactions();
});


/* ================= CHART ================= */
function updateChart(dataSet) {
  const totals = {};

  dataSet.forEach(t => {
    if (t.amount < 0)
      totals[t.category] = (totals[t.category]||0)+Math.abs(t.amount);
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (!labels.length) return;

  const ctx = document.getElementById("expenseChart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "doughnut",
    data: { labels, datasets:[{ data }] },
    options: { responsive:true, cutout:"60%" }
  });
}
/* ================= CALCULATOR ================= */
const calcBtn = document.getElementById("calcBtn");
const calculator = document.getElementById("calculator");
const calcDisplay = document.getElementById("calcDisplay");
const useCalcResult = document.getElementById("useCalcResult");

calcBtn.addEventListener("click", () => {
  calculator.style.display =
    calculator.style.display === "block" ? "none" : "block";
});

calculator.addEventListener("click", e => {
  if (e.target.tagName !== "BUTTON") return;

  const value = e.target.innerText;

  if (value === "=") {
    try {
      calcDisplay.value = eval(calcDisplay.value);
    } catch {
      calcDisplay.value = "";
    }
  } else {
    calcDisplay.value += value;
  }
});

useCalcResult.addEventListener("click", () => {
  amount.value = calcDisplay.value;
  calculator.style.display = "none";
});
/* ================= MENU DROPDOWN LOGIC ================= */
const menuBtn = document.getElementById("menuBtn");
const menuList = document.getElementById("menuList");

const views = {
  dashboard: document.getElementById("dashboardView"),
  goals: document.getElementById("goalsView"),
  gallery: document.getElementById("galleryView"),
  insights: document.getElementById("insightsView")
};

// toggle menu
menuBtn.addEventListener("click", e => {
  e.stopPropagation();
  menuList.classList.toggle("show");
});

// close on outside click
document.addEventListener("click", () => {
  menuList.classList.remove("show");
});

// handle menu click
menuList.querySelectorAll("div").forEach(item => {
  item.addEventListener("click", () => {
    const view = item.dataset.view;

    document.querySelectorAll(".view-section").forEach(v => v.hidden = true);

    if (view === "dashboard") {
      document.getElementById("view-dashboard").hidden = false;
    } else {
      document.getElementById(`view-${view}`).hidden = false;
    }

    if (view === "insights") generateInsights();

    menuList.classList.remove("show");
  });
});

function readImageAsBase64(file) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
list.addEventListener("click", e => {
  if (e.target.classList.contains("view-bill")) {
    const imgSrc = e.target.dataset.img;

    const win = window.open();
    win.document.write(`
      <html>
        <head>
          <title>Bill Image</title>
          <style>
            body {
              margin: 0;
              background: #0f172a;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
            }
            img {
              max-width: 100%;
              max-height: 100%;
              border-radius: 12px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.4);
            }
          </style>
        </head>
        <body>
          <img src="${imgSrc}" />
        </body>
      </html>
    `);
  }
});

function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  grid.innerHTML = "";

  transactions.forEach(t => {
    if (t.billImage) {
      grid.innerHTML += `
        <img src="${t.billImage}"
             style="width:150px;border-radius:8px;margin:10px">
      `;
    }
  });

  if (!grid.innerHTML) {
    grid.innerHTML = "<p>No bills uploaded yet</p>";
  }
}

document.querySelectorAll("#menuList div").forEach(item => {
  item.addEventListener("click", () => {
    const view = item.dataset.view;

    // hide all non-dashboard views
    document.querySelectorAll(".view-section").forEach(v => {
      v.hidden = true;
    });

    // dashboard
    if (view === "dashboard") {
      document.getElementById("view-dashboard").style.display = "grid";
    } else {
      document.getElementById("view-dashboard").style.display = "none";
      document.getElementById(`view-${view}`).hidden = false;
    }
if (view === "insights") {
  generateInsights();
}

    menuList.classList.remove("show");
  });
});
function generateInsights() {
  const insightsList = document.getElementById("insightsList");
  if (!insightsList) return;

  insightsList.innerHTML = "";

  if (transactions.length === 0) {
    insightsList.innerHTML = `<li>📭 No transactions yet. Start adding expenses to see insights.</li>`;
    return;
  }

  const now = new Date();
  const currentMonth = now.getMonth();
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;

  const currentTx = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && t.amount < 0;
  });

  const prevTx = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === prevMonth && t.amount < 0;
  });

  const sum = arr => arr.reduce((a, b) => a + Math.abs(b.amount), 0);

  const currentTotal = sum(currentTx);
  const prevTotal = sum(prevTx);

  // ---- BASIC CURRENT MONTH INSIGHTS (ALWAYS SHOWN) ----
  insightsList.innerHTML += `<li>💸 You have spent ₹${currentTotal} so far this month</li>`;
  insightsList.innerHTML += `<li>🧾 Total transactions this month: ${currentTx.length}</li>`;

  if (currentTx.length > 0) {
    const avg = Math.round(currentTotal / currentTx.length);
    insightsList.innerHTML += `<li>📊 Average spend per transaction: ₹${avg}</li>`;
  }

  // ---- TOP CATEGORY ----
  const categoryMap = {};
  currentTx.forEach(t => {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + Math.abs(t.amount);
  });

  let topCategory = null;
  let maxSpend = 0;

  Object.keys(categoryMap).forEach(cat => {
    if (categoryMap[cat] > maxSpend) {
      maxSpend = categoryMap[cat];
      topCategory = cat;
    }
  });

  if (topCategory) {
    insightsList.innerHTML += `<li>🏆 Highest spending category: ${topCategory} (₹${maxSpend})</li>`;
  }

  // ---- MONTH-TO-MONTH COMPARISON (ONLY IF DATA EXISTS) ----
  if (prevTx.length > 0) {
    const diff = currentTotal - prevTotal;

    if (diff > 0) {
      insightsList.innerHTML += `<li>📈 You spent ₹${diff} more than last month</li>`;
    } else if (diff < 0) {
      insightsList.innerHTML += `<li>📉 You spent ₹${Math.abs(diff)} less than last month</li>`;
    } else {
      insightsList.innerHTML += `<li>➖ Your spending is the same as last month</li>`;
    }
  } else {
    insightsList.innerHTML += `<li>🆕 This is your first month of tracked expenses</li>`;
  }
}


async function fetchGoals() {
  goalsList.innerHTML = "";
  const snap = await getDocs(
    collection(db, "users", currentUserId, "goals")
  );

  snap.forEach(doc => {
    const g = doc.data();
    const saved = Number(balance.innerText.replace(/[^\d]/g, "")) || 0;

    const percent = Math.min(Math.round((saved / g.target) * 100), 100);

    goalsList.innerHTML += `
  <div class="goal-card">
    <h3>${g.name}</h3>
    <p>₹${saved} / ₹${g.target}</p>

    <div class="progress-bar">
      <div class="progress-fill" style="width:${percent}%"></div>
    </div>

    <span>${percent}% saved</span>

    ${g.completed 
      ? "<span class='done'>Completed ✅</span>"
      : `<button class="mark-done" data-id="${doc.id}">Mark Done</button>`
    }

    <button class="delete-goal" data-id="${doc.id}">🗑️</button>
  </div>
`;

  });
}
document.addEventListener("DOMContentLoaded", () => {
  const addGoalBtn = document.getElementById("addGoalBtn");
  const goalForm = document.getElementById("goalForm");

  if (!addGoalBtn || !goalForm) return;

  addGoalBtn.addEventListener("click", () => {
    goalForm.hidden = !goalForm.hidden;
  });
});


