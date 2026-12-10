// ui.js: the page. Reads the boxes, calls logic.js, draws the list and the one
// shared message, and keeps the khata in localStorage. It never decides a rule,
// and it never sends text to logic.js.

const STORAGE_KEY = "miniKhata";

// R7: load the saved khata. Bad saved data and unavailable storage must not
// break the page; each one starts an empty khata and shows one message.
let khata;
let startMessage = "";
let savedText = null;
let readFailed = false;
try {
  savedText = localStorage.getItem(STORAGE_KEY);
} catch (error) {
  readFailed = true;
}
if (readFailed) {
  khata = createKhata();
  startMessage = "Storage is not available. The page still works, but nothing will be saved.";
} else if (savedText !== null) {
  try {
    khata = createKhata(JSON.parse(savedText));
  } catch (error) {
    khata = createKhata();
    startMessage = "Saved data was unreadable. Starting empty.";
  }
} else {
  khata = createKhata();
}

const customerForm = document.getElementById("customer-form");
const nameBox = document.getElementById("customer-name");
const phoneBox = document.getElementById("customer-phone");
const limitBox = document.getElementById("customer-limit");
const messageBox = document.getElementById("message");
const customerList = document.getElementById("customer-list");

const udhaarForm = document.getElementById("udhaar-form");
const udhaarCustomer = document.getElementById("udhaar-customer");
const udhaarAmount = document.getElementById("udhaar-amount");
const udhaarDate = document.getElementById("udhaar-date");

const paymentForm = document.getElementById("payment-form");
const paymentCustomer = document.getElementById("payment-customer");
const paymentAmount = document.getElementById("payment-amount");
const paymentDate = document.getElementById("payment-date");

// Reads a box as a whole number. "1,500", "Rs 500", "500" and "1500.5" give
// null, so the page shows "Enter a whole number" and logic.js is not called.
// Task 7 reuses this for the udhaar and payment amount boxes.
function readWholeNumber(text) {
  const clean = String(text).trim();
  if (!/^\d+$/.test(clean)) return null;
  return Number(clean);
}

// Money shows as Rs 1,500. Formatting is the page's job, not logic.js's.
function moneyText(amount) {
  return "Rs " + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// One shared message area: cleared on the next action, red for refusal, green
// for success.
function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

function showMessage(text, kind) {
  messageBox.textContent = text;
  messageBox.className = "message show " + kind;
}

// R7: save after every accepted change. Returns false when storage refuses.
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    return true;
  } catch (error) {
    return false;
  }
}

// The change is already in the list, so the warning still says it happened.
function saveThenSay(savedText, failedText) {
  if (saveData()) {
    showMessage(savedText, "ok");
  } else {
    showMessage(failedText, "error");
  }
}

// Puts customer text on the page as text, never as markup.
function addCell(row, text, className) {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) cell.className = className;
  row.appendChild(cell);
}

// R1, R3 page: name, phone, limit and balance for every customer.
function drawCustomers() {
  customerList.textContent = "";
  const data = khata.getData();
  for (let i = 0; i < data.customers.length; i++) {
    const customer = data.customers[i];
    const row = document.createElement("tr");
    addCell(row, customer.name);
    addCell(row, customer.phone);
    addCell(row, moneyText(customer.limit), "money");
    addCell(row, moneyText(khata.getBalance(customer.phone)), "money");
    customerList.appendChild(row);
  }
}

// Fills both dropdowns with the customers that exist right now. The phone is
// the value, so ui.js sends logic.js only the phone it was given.
function drawCustomerOptions() {
  const data = khata.getData();
  const dropdowns = [udhaarCustomer, paymentCustomer];
  for (let d = 0; d < dropdowns.length; d++) {
    const dropdown = dropdowns[d];
    dropdown.textContent = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = data.customers.length === 0 ? "No customers yet" : "Choose a customer";
    dropdown.appendChild(first);
    for (let i = 0; i < data.customers.length; i++) {
      const customer = data.customers[i];
      const option = document.createElement("option");
      option.value = customer.phone;
      option.textContent = customer.name + " (" + customer.phone + ")";
      dropdown.appendChild(option);
    }
  }
}

function drawPage() {
  drawCustomers();
  drawCustomerOptions();
}

// R1, R6 page: read the limit box first, then let logic.js decide the rest.
customerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  const limit = readWholeNumber(limitBox.value);
  if (limit === null) {
    showMessage("Enter a whole number", "error");
    return;
  }

  const result = khata.addCustomer({ name: nameBox.value, phone: phoneBox.value, limit: limit });
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  customerForm.reset();
  drawPage();
  saveThenSay(
    "Customer added.",
    "Customer added, but it could not be saved. A refresh will lose it."
  );
});

// R2, R4, R6 page: the dropdown first (the page owns it), then the amount box,
// then logic.js checks the rest, including the limit.
udhaarForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  if (udhaarCustomer.value === "") {
    showMessage("Choose a customer.", "error");
    return;
  }
  const amount = readWholeNumber(udhaarAmount.value);
  if (amount === null) {
    showMessage("Enter a whole number", "error");
    return;
  }

  const result = khata.addUdhaar(udhaarCustomer.value, amount, udhaarDate.value);
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  udhaarForm.reset();
  drawPage();
  saveThenSay(
    "Udhaar added.",
    "Udhaar added, but it could not be saved. A refresh will lose it."
  );
});

// R2, R5, R6 page: same order, with logic.js checking the balance.
paymentForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  if (paymentCustomer.value === "") {
    showMessage("Choose a customer.", "error");
    return;
  }
  const amount = readWholeNumber(paymentAmount.value);
  if (amount === null) {
    showMessage("Enter a whole number", "error");
    return;
  }

  const result = khata.addPayment(paymentCustomer.value, amount, paymentDate.value);
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  paymentForm.reset();
  drawPage();
  saveThenSay(
    "Payment received.",
    "Payment received, but it could not be saved. A refresh will lose it."
  );
});

drawPage();
if (startMessage !== "") showMessage(startMessage, "error");
