# Personal Expense Tracker (CRUD)

A **Personal Expense Tracker** built with **HTML, CSS, and JavaScript** for
Ostad — Full Stack Web Development with Python, Django, React & AI (Batch 10),
Module 15 Assignment.

The app manages daily expenses with full **CRUD (Create, Read, Update, Delete)**
functionality. No server, framework, or internet connection is needed.

## How to Run

Simply open `index.html` in a web browser (double-click the file).

## Folder Structure

```
expense-tracker/
├── index.html
├── style.css
├── script.js
├── README.md
└── screenshots/
    └── expense-tracker.png
```

## Features

### Expense Form
- Expense Title
- Amount (BDT)
- Category: Food, Transport, Shopping, Bills, Entertainment, Others
- Expense Date
- Payment Method: Cash, bKash, Nagad, Card
- Buttons: **Add Expense**, **Update Expense** (shown while editing), **Reset Form**

### CRUD
- **Create** — add a new expense with validation (all fields required,
  amount must be greater than 0).
- **Read** — all expenses are shown in a table:
  Title | Amount | Category | Date | Payment | Actions.
  Dates are displayed like the assignment example, e.g. `10-Jul-2026`.
- **Update** — clicking **Edit** populates the form with the selected expense;
  clicking **Update Expense** saves the changes.
- **Delete** — deletes an expense after a confirmation dialog and removes it
  from the table immediately.

### Summary Section
- Total Expenses
- Total Number of Transactions
- Highest Expense
- Lowest Expense
- Average Expense

### Bonus Features (all implemented)
- **Local Storage** — expenses persist in the browser across reloads.
- **CSV Export** — "Export CSV" downloads `expenses.csv`.
- **Category Pie Chart** — expenses by category drawn on a `<canvas>`
  with a legend (amount + percentage). No external chart library, so it
  works offline by opening `index.html`.
- **Clear All Expenses** button (with confirmation).

## Validation
- All fields are required; an error message is shown if any field is empty.
- Amount must be a positive number (greater than 0).

## Screenshot

![Expense Tracker](screenshots/expense-tracker.png)

## Notes
- Amounts are shown in Bangladeshi Taka (৳) with two decimal places.
- Expense titles are inserted into the page as text (not HTML), so special
  characters in titles are displayed safely.
