"use strict";

/* ============================================================
   Personal Expense Tracker (CRUD) — HTML, CSS, JavaScript
   Bonus features: Local Storage, CSV export, category pie
   chart (canvas, no external library), Clear All Expenses.
   ============================================================ */

var CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Others"];
var PAYMENT_METHODS = ["Cash", "bKash", "Nagad", "Card"];
var STORAGE_KEY = "expenseTracker.expenses";
var CHART_COLORS = {
  Food: "#0f766e",
  Transport: "#2563eb",
  Shopping: "#db2777",
  Bills: "#f59e0b",
  Entertainment: "#7c3aed",
  Others: "#64748b"
};

/* ---------- Pure logic (also tested with Node) ---------- */

// Returns an error message string, or "" when the expense is valid.
function validateExpense(data) {
  if (!data || !String(data.title || "").trim()) {
    return "Expense title is required.";
  }
  var amount = Number(data.amount);
  if (data.amount === "" || data.amount === null || data.amount === undefined ||
      isNaN(amount)) {
    return "Amount is required and must be a number.";
  }
  if (amount <= 0) {
    return "Amount must be greater than 0.";
  }
  if (CATEGORIES.indexOf(data.category) === -1) {
    return "Please select a valid category.";
  }
  if (!data.date) {
    return "Expense date is required.";
  }
  if (PAYMENT_METHODS.indexOf(data.payment) === -1) {
    return "Please select a valid payment method.";
  }
  return "";
}

function normalizeExpense(data, id) {
  return {
    id: id,
    title: String(data.title).trim(),
    amount: Math.round(Number(data.amount) * 100) / 100,
    category: data.category,
    date: data.date,
    payment: data.payment
  };
}

// Create: returns a new array with the expense added.
function addExpense(expenses, data, id) {
  return expenses.concat([normalizeExpense(data, id)]);
}

// Update: returns a new array with the matching expense replaced.
function updateExpense(expenses, id, data) {
  return expenses.map(function (expense) {
    return expense.id === id ? normalizeExpense(data, id) : expense;
  });
}

// Delete: returns a new array without the matching expense.
function deleteExpense(expenses, id) {
  return expenses.filter(function (expense) {
    return expense.id !== id;
  });
}

function calculateSummary(expenses) {
  if (!expenses.length) {
    return { total: 0, count: 0, highest: 0, lowest: 0, average: 0 };
  }
  var amounts = expenses.map(function (e) { return Number(e.amount); });
  var total = amounts.reduce(function (sum, a) { return sum + a; }, 0);
  return {
    total: Math.round(total * 100) / 100,
    count: expenses.length,
    highest: Math.max.apply(null, amounts),
    lowest: Math.min.apply(null, amounts),
    average: Math.round((total / expenses.length) * 100) / 100
  };
}

// Totals per category, only for categories that have expenses.
function categoryTotals(expenses) {
  var totals = {};
  expenses.forEach(function (e) {
    totals[e.category] = Math.round(((totals[e.category] || 0) + Number(e.amount)) * 100) / 100;
  });
  return CATEGORIES
    .filter(function (c) { return totals[c] > 0; })
    .map(function (c) { return { category: c, total: totals[c] }; });
}

function escapeCsv(value) {
  var text = String(value === null || value === undefined ? "" : value);
  if (/[",\n]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

function expensesToCsv(expenses) {
  var lines = ["Title,Amount (BDT),Category,Date,Payment Method"];
  expenses.forEach(function (e) {
    lines.push([e.title, Number(e.amount).toFixed(2), e.category, e.date, e.payment]
      .map(escapeCsv).join(","));
  });
  return lines.join("\n");
}

// "2026-07-10" -> "10-Jul-2026" (matches the assignment example)
function formatDate(isoDate) {
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var parts = String(isoDate || "").split("-");
  if (parts.length !== 3) return String(isoDate || "");
  var month = months[Number(parts[1]) - 1];
  if (!month) return String(isoDate);
  return parts[2] + "-" + month + "-" + parts[0];
}

function formatMoney(amount) {
  return "৳" + Number(amount).toFixed(2);
}

/* ---------- Browser app ---------- */

function initApp() {
  var form = document.getElementById("expense-form");
  var titleInput = document.getElementById("title");
  var amountInput = document.getElementById("amount");
  var categoryInput = document.getElementById("category");
  var dateInput = document.getElementById("date");
  var paymentInput = document.getElementById("payment");
  var submitBtn = document.getElementById("submit-btn");
  var resetBtn = document.getElementById("reset-btn");
  var errorBox = document.getElementById("form-error");
  var formHeading = document.getElementById("form-heading");
  var tableBody = document.getElementById("expense-table-body");
  var emptyMessage = document.getElementById("empty-message");
  var exportBtn = document.getElementById("export-btn");
  var clearBtn = document.getElementById("clear-btn");

  var expenses = loadExpenses();
  var editingId = null;

  function loadExpenses() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveExpenses() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (err) {
      /* Local Storage unavailable (e.g. private mode): app still works in memory. */
    }
  }

  function readForm() {
    return {
      title: titleInput.value,
      amount: amountInput.value,
      category: categoryInput.value,
      date: dateInput.value,
      payment: paymentInput.value
    };
  }

  function resetForm() {
    form.reset();
    editingId = null;
    submitBtn.textContent = "Add Expense";
    formHeading.textContent = "Add Expense";
    errorBox.textContent = "";
    titleInput.focus();
  }

  function renderTable() {
    tableBody.innerHTML = "";
    expenses.forEach(function (expense) {
      var row = document.createElement("tr");

      var titleCell = document.createElement("td");
      titleCell.textContent = expense.title;

      var amountCell = document.createElement("td");
      amountCell.textContent = formatMoney(expense.amount);

      var categoryCell = document.createElement("td");
      categoryCell.textContent = expense.category;

      var dateCell = document.createElement("td");
      dateCell.textContent = formatDate(expense.date);

      var paymentCell = document.createElement("td");
      paymentCell.textContent = expense.payment;

      var actionsCell = document.createElement("td");
      actionsCell.className = "actions";

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-edit";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () {
        startEdit(expense.id);
      });

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        removeExpense(expense.id);
      });

      actionsCell.appendChild(editBtn);
      actionsCell.appendChild(deleteBtn);

      row.appendChild(titleCell);
      row.appendChild(amountCell);
      row.appendChild(categoryCell);
      row.appendChild(dateCell);
      row.appendChild(paymentCell);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });

    emptyMessage.style.display = expenses.length ? "none" : "block";
  }

  function renderSummary() {
    var summary = calculateSummary(expenses);
    document.getElementById("summary-total").textContent = formatMoney(summary.total);
    document.getElementById("summary-count").textContent = summary.count;
    document.getElementById("summary-highest").textContent = formatMoney(summary.highest);
    document.getElementById("summary-lowest").textContent = formatMoney(summary.lowest);
    document.getElementById("summary-average").textContent = formatMoney(summary.average);
  }

  function renderChart() {
    var canvas = document.getElementById("category-chart");
    var legend = document.getElementById("chart-legend");
    var chartEmpty = document.getElementById("chart-empty");
    var data = categoryTotals(expenses);
    var ctx = canvas.getContext("2d");
    var size = canvas.width;
    var center = size / 2;
    var radius = center - 10;

    ctx.clearRect(0, 0, size, size);
    legend.innerHTML = "";

    if (!data.length) {
      canvas.style.display = "none";
      chartEmpty.style.display = "block";
      return;
    }
    canvas.style.display = "inline-block";
    chartEmpty.style.display = "none";

    var total = data.reduce(function (sum, d) { return sum + d.total; }, 0);
    var startAngle = -Math.PI / 2;

    data.forEach(function (d) {
      var slice = (d.total / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = CHART_COLORS[d.category] || "#94a3b8";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      startAngle += slice;

      var percent = ((d.total / total) * 100).toFixed(1);
      var item = document.createElement("li");
      var swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = CHART_COLORS[d.category] || "#94a3b8";
      item.appendChild(swatch);
      item.appendChild(document.createTextNode(
        d.category + ": " + formatMoney(d.total) + " (" + percent + "%)"));
      legend.appendChild(item);
    });
  }

  function render() {
    renderTable();
    renderSummary();
    renderChart();
  }

  function startEdit(id) {
    var expense = null;
    expenses.forEach(function (e) {
      if (e.id === id) expense = e;
    });
    if (!expense) return;

    editingId = id;
    titleInput.value = expense.title;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;
    paymentInput.value = expense.payment;
    submitBtn.textContent = "Update Expense";
    formHeading.textContent = "Update Expense";
    errorBox.textContent = "";
    titleInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function removeExpense(id) {
    var expense = null;
    expenses.forEach(function (e) {
      if (e.id === id) expense = e;
    });
    var label = expense ? ' "' + expense.title + '"' : "";
    if (!window.confirm("Are you sure you want to delete this expense" + label + "?")) {
      return;
    }
    expenses = deleteExpense(expenses, id);
    if (editingId === id) resetForm();
    saveExpenses();
    render();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = readForm();
    var error = validateExpense(data);
    if (error) {
      errorBox.textContent = error;
      return;
    }
    errorBox.textContent = "";

    if (editingId === null) {
      expenses = addExpense(expenses, data, Date.now());
    } else {
      expenses = updateExpense(expenses, editingId, data);
    }
    saveExpenses();
    render();
    resetForm();
  });

  resetBtn.addEventListener("click", resetForm);

  exportBtn.addEventListener("click", function () {
    if (!expenses.length) {
      window.alert("There are no expenses to export yet.");
      return;
    }
    var blob = new Blob([expensesToCsv(expenses)], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  clearBtn.addEventListener("click", function () {
    if (!expenses.length) {
      window.alert("There are no expenses to clear.");
      return;
    }
    if (!window.confirm("Are you sure you want to clear ALL expenses? This cannot be undone.")) {
      return;
    }
    expenses = [];
    saveExpenses();
    render();
    resetForm();
  });

  render();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
}

// Export pure functions for Node-based tests; ignored in the browser.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CATEGORIES: CATEGORIES,
    PAYMENT_METHODS: PAYMENT_METHODS,
    validateExpense: validateExpense,
    addExpense: addExpense,
    updateExpense: updateExpense,
    deleteExpense: deleteExpense,
    calculateSummary: calculateSummary,
    categoryTotals: categoryTotals,
    expensesToCsv: expensesToCsv,
    formatDate: formatDate,
    formatMoney: formatMoney
  };
}
