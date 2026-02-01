import { collection, addDoc, getDocs }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "./firebase.js";

/* ---------------- DOM ELEMENTS ---------------- */
const balance = document.getElementById('balance');
const income = document.getElementById('income');
const expense = document.getElementById('expense');
const savings = document.getElementById('savings');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const dateInput = document.getElementById('date');
const emptyMsg = document.getElementById('emptyMsg');

let transactions = [];
let chart;

/* ---------------- SAVE TO FIREBASE ---------------- */
async function addTransactionToDB(title, amount, category, date) {
  await addDoc(collection(db, "transactions"), {
    title,
    amount,
    category,
    date
  });
}

/* ---------------- FETCH FROM FIREBASE ---------------- */
async function fetchTransactions() {
  const querySnapshot = await getDocs(collection(db, "transactions"));
  transactions = [];

  querySnapshot.forEach(doc => {
    transactions.push(doc.data());
  });

  updateUI();
}

/* ---------------- UPDATE UI ---------------- */
function updateUI() {
  list.innerHTML = '';

  // Empty state
  emptyMsg.style.display = transactions.length === 0 ? "block" : "none";

  // ---- CALCULATIONS FIRST (VERY IMPORTANT) ----
  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((a, b) => a + b, 0);
  const inc = amounts.filter(a => a > 0).reduce((a, b) => a + b, 0);
  const exp = amounts.filter(a => a < 0).reduce((a, b) => a + b, 0);

  // ---- UPDATE NUMBERS ----
  balance.innerText = `₹${total}`;
  income.innerText = `₹${inc}`;
  expense.innerText = `₹${Math.abs(exp)}`;
  savings.innerText = `₹${total}`;

  // ---- HISTORY (LAST 5) ----
  transactions.slice(-5).reverse().forEach(t => {
    const sign = t.amount < 0 ? '-' : '+';
    const li = document.createElement('li');
    li.innerHTML = `
      ${t.title}
      <span>${sign}₹${Math.abs(t.amount)}</span>
    `;
    list.appendChild(li);
  });

  // ---- EXPENSE WARNING (SAFE POSITION) ----
  if (inc > 0 && Math.abs(exp) > inc * 0.7) {
    alert("Warning: You have spent more than 70% of your income!");
  }

  // ---- UPDATE CHART ONCE ----
  updateChart();
}

/* ---------------- FORM SUBMIT ---------------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = text.value.trim();
  const amt = Number(amount.value);
  const cat = category.value;
  const date = dateInput.value;

  if (!title || !amt || !date) return;

  await addTransactionToDB(title, amt, cat, date);

  form.reset();
  fetchTransactions();
});

/* ---------------- CHART ---------------- */
function updateChart() {
  const categoryTotals = {};

  transactions.forEach(t => {
    if (t.amount < 0) {
      categoryTotals[t.category] =
        (categoryTotals[t.category] || 0) + Math.abs(t.amount);
    }
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (labels.length === 0) return; // no expenses yet

  const ctx = document.getElementById('expenseChart').getContext('2d');

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
  type: 'doughnut',   // better than pie
  data: {
    labels,
    datasets: [{
      data,
      backgroundColor: [
        '#2563eb', // blue
        '#ef4444', // red
        '#22c55e', // green
        '#f59e0b'  // orange
      ],
      borderWidth: 2
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: true,   //  THIS FIXES OVAL ISSUE
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#111',          //  DARK text
          font: {
            size: 16,             //  BIGGER text
            weight: 'bold'
          },
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const value = context.raw;
            const total = data.reduce((a, b) => a + b, 0);
            const percent = ((value / total) * 100).toFixed(1);
            return `${context.label}: ₹${value} (${percent}%)`;
          }
        }
      }
    },
    cutout: '55%'   // makes doughnut clean
  }
});}


/* ---------------- INITIAL LOAD ---------------- */
fetchTransactions();
