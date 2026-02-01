# 💰 Personal Finance Tracker

A simple and intuitive **Personal Finance Tracker web application** to help users manage income, expenses, savings goals, bills, and spending insights — all in one place.

## ✨ Features

* 🔐 **Firebase Authentication** (Login / Logout)
* 💸 **Add Income & Expenses**
* 📊 **Dashboard Overview**

  * Total Balance
  * Income, Expense, Savings
* 🧾 **Bills Upload & Gallery**
* 🎯 **Savings Goals**

  * Add / Delete goals
  * Progress bar with percentage saved
  * Mark goals as completed
* 📈 **Spending Insights**

  * Monthly spending summary
  * Category-wise insights
  * Comparison with previous month
* 🧮 **Calculator**

  * Accessible from menu
  * “Use Result” fills transaction amount automatically
* 🌙 **Light / Dark Mode**
* 📅 **Date & Month Filters**

---

## 🛠️ Tech Stack

* **Frontend:**

  * HTML
  * CSS
  * JavaScript (Vanilla)

* **Backend / Database:**

  * Firebase Authentication
  * Firebase Cloud Firestore

---

## 📂 Project Structure

```
personal-finance-tracker/
│
├── index.html          # Login page
├── dashboard.html      # Main application
├── style.css           # Styling
├── dashboard.js        # App logic
├── firebase.js         # Firebase configuration
├── assets/             # Icons / images (optional)
└── README.md
```

---

## 🚀 How to Run Locally

1. Clone the repository

   ```bash
   git clone https://github.com/your-username/personal-finance-tracker.git
   ```

2. Open the project folder

   ```bash
   cd personal-finance-tracker
   ```

3. Open `index.html` using **Live Server** or any local server
   (Firebase requires running on a local server)

---

## 🔑 Firebase Setup

1. Create a project in **Firebase Console**
2. Enable:

   * Authentication → Email/Password
   * Cloud Firestore
3. Copy Firebase config into `firebase.js`
4. Firestore structure:

   ```
   users/{userId}
     ├── transactions/
     └── goals/
   ```

---

## 📌 Future Improvements

* 📊 Export reports (PDF / Excel)
* 🔔 Budget alerts
* 📱 Mobile responsiveness
* 📆 Monthly goal tracking
* 🏦 Bank API integration

---

## 👩‍💻 Author

**Sanjana S**
MCA Student
Passionate about building practical web applications ✨

---

## ⭐ If you like this project

Give it a **star** ⭐ on GitHub!
