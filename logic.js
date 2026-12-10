// logic.js: the rules only. It must not touch the page or localStorage.

function isWholeNumber(value) {
  return typeof value === "number" && Number.isInteger(value);
}

// How a refused value is shown back to the shopkeeper: text in quotes.
function shown(value) {
  return typeof value === "string" ? '"' + value + '"' : String(value);
}

// R2 date rule: only the YYYY-MM-DD shape, no month or day range check.
function isDateShaped(date) {
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
}

// R8: one udhaar can be at most Rs 5,000. Exactly 5,000 is allowed.
const MAX_UDHAAR = 5000;

function createKhata(savedData) {
  const customers = [];

  // R7: copies an entry in, and refuses an entry with the wrong shape.
  function copyEntry(entry) {
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error("Saved data has a bad entry.");
    }
    if (entry.type !== "udhaar" && entry.type !== "payment") {
      throw new Error("Saved data has an entry with an unknown type.");
    }
    if (!isWholeNumber(entry.amount)) {
      throw new Error("Saved data has an entry with a non-whole amount.");
    }
    if (!isDateShaped(entry.date)) {
      throw new Error("Saved data has an entry with a bad date.");
    }
    return { type: entry.type, amount: entry.amount, date: entry.date };
  }

  // R7: copies a customer in, and refuses a customer with the wrong shape.
  function copyCustomer(saved) {
    if (saved === null || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Saved data has a bad customer.");
    }
    if (typeof saved.name !== "string" || typeof saved.phone !== "string") {
      throw new Error("Saved data has a customer without a name or phone.");
    }
    if (!isWholeNumber(saved.limit) || saved.limit <= 0) {
      throw new Error("Saved data has a customer with a bad limit.");
    }
    if (!Array.isArray(saved.entries)) {
      throw new Error("Saved data has a customer without an entry list.");
    }
    const entries = [];
    for (let i = 0; i < saved.entries.length; i++) {
      entries.push(copyEntry(saved.entries[i]));
    }
    return { name: saved.name, phone: saved.phone, limit: saved.limit, entries: entries };
  }

  // R7: missing or undefined savedData gives an empty khata; anything else
  // must have the right shape, copied in so the caller's object is not kept.
  if (savedData !== undefined) {
    if (savedData === null || typeof savedData !== "object" || Array.isArray(savedData)) {
      throw new Error("Saved data is not a khata.");
    }
    if (!Array.isArray(savedData.customers)) {
      throw new Error("Saved data has no customer list.");
    }
    for (let i = 0; i < savedData.customers.length; i++) {
      customers.push(copyCustomer(savedData.customers[i]));
    }
  }

  function findCustomer(phone) {
    for (let i = 0; i < customers.length; i++) {
      if (customers[i].phone === phone) return customers[i];
    }
    return null;
  }

  // R3: sums one customer's entries.
  function sumEntries(customer) {
    let balance = 0;
    for (let i = 0; i < customer.entries.length; i++) {
      const entry = customer.entries[i];
      if (entry.type === "udhaar") balance += entry.amount;
      else if (entry.type === "payment") balance -= entry.amount;
    }
    return balance;
  }

  // R1, R6: trim name and phone, then check name, phone, duplicate phone, limit.
  function addCustomer(customer) {
    const input = customer || {};
    const name = typeof input.name === "string" ? input.name.trim() : input.name;
    const phone = typeof input.phone === "string" ? input.phone.trim() : input.phone;
    const limit = input.limit;

    if (typeof name !== "string" || name === "") {
      return { ok: false, error: "Enter a customer name." };
    }
    if (typeof phone !== "string" || phone === "") {
      return { ok: false, error: "Enter a phone number." };
    }
    if (findCustomer(phone) !== null) {
      return { ok: false, error: "Phone " + phone + " is already used by another customer." };
    }
    if (!isWholeNumber(limit) || limit <= 0) {
      return { ok: false, error: "Limit must be a whole number above 0, not " + shown(limit) + "." };
    }

    customers.push({ name: name, phone: phone, limit: limit, entries: [] });
    return { ok: true };
  }

  // R2, R3, R4, R6, R8: check the customer, amount and date first, then the
  // 5,000 cap on one udhaar, then the limit. Exactly at the cap and exactly at
  // the limit are allowed; the limit is on the current balance.
  function addUdhaar(phone, amount, date) {
    const customer = findCustomer(phone);
    if (customer === null) {
      return { ok: false, error: "Customer not found" };
    }
    if (!isWholeNumber(amount) || amount <= 0) {
      return { ok: false, error: "Amount must be a whole number above 0, not " + shown(amount) + "." };
    }
    if (!isDateShaped(date)) {
      if (typeof date === "string" && date !== "") {
        return { ok: false, error: 'Date must look like 2026-12-01, not "' + date + '".' };
      }
      return { ok: false, error: "Enter the date as YYYY-MM-DD, like 2026-12-01." };
    }
    if (amount > MAX_UDHAAR) {
      return {
        ok: false,
        error: "Cannot add " + amount + ": one udhaar can be at most " + MAX_UDHAAR + "."
      };
    }
    const balance = sumEntries(customer);
    if (balance + amount > customer.limit) {
      return {
        ok: false,
        error: "Cannot add " + amount + ": balance is " + balance + " and limit is " + customer.limit + "."
      };
    }

    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  // R2, R3, R5, R6: same checks as udhaar, then the payment cannot be more
  // than the balance. Paying exactly the balance is allowed and leaves 0.
  function addPayment(phone, amount, date) {
    const customer = findCustomer(phone);
    if (customer === null) {
      return { ok: false, error: "Customer not found" };
    }
    if (!isWholeNumber(amount) || amount <= 0) {
      return { ok: false, error: "Amount must be a whole number above 0, not " + shown(amount) + "." };
    }
    if (!isDateShaped(date)) {
      if (typeof date === "string" && date !== "") {
        return { ok: false, error: 'Date must look like 2026-12-01, not "' + date + '".' };
      }
      return { ok: false, error: "Enter the date as YYYY-MM-DD, like 2026-12-01." };
    }
    const balance = sumEntries(customer);
    if (amount > balance) {
      return { ok: false, error: "Cannot pay " + amount + ": balance is " + balance + "." };
    }

    customer.entries.push({ type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  // R3: balance is all udhaar minus all payments. Unknown phone gives 0.
  function getBalance(phone) {
    const customer = findCustomer(phone);
    if (customer === null) return 0;
    return sumEntries(customer);
  }

  // R7: returns a deep copy, ready for JSON.stringify; the khata keeps no
  // reference to the returned object.
  function getData() {
    const copy = [];
    for (let i = 0; i < customers.length; i++) {
      copy.push(copyCustomer(customers[i]));
    }
    return { version: 1, customers: copy };
  }

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData
  };
}
