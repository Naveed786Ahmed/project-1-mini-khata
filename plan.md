# plan.md: HOW we will build it

## Files
- index.html: the page. Customer form, udhaar form, payment form, message area,
  customer list. All CSS in one <style> block. No new files.
- ui.js: reads the fields, converts text to a number, calls logic.js, draws the
  list and messages, saves and loads localStorage key "miniKhata". Catches
  storage errors and bad saved data. Never decides a rule.
- logic.js: the rules only. No DOM, no localStorage, no formatting.
- tests.html, tests.js, test-tool.js: untouched.
- spec.md, plan.md, tasks.md, AGENTS.md, client-brief.md: documents.

## Data
One object, saved as JSON under the key "miniKhata":

```
{ "version": 1,
  "customers": [ { "name": "Ahmed", "phone": "0300-1", "limit": 5000,
                   "entries": [ { "type": "udhaar", "amount": 1500,
                                  "date": "2026-12-01" } ] } ] }
```

- Balance is never stored; it is summed from entries, so it cannot drift.
- The date is stored but not shown in version 1. It is kept for R8 later.
- Anything else in storage (not JSON, array instead of object, customers
  missing, limit not a number) counts as corrupted: empty khata and a message.

## Functions
- createKhata(savedData): holds the customers. Copies savedData in, never keeps
  the caller's object. Throws an Error when savedData has the wrong shape (not
  an object, customers not an array, a customer without a string name or phone,
  a limit that is not a whole number above 0, entries not an array, an entry
  with an unknown type, a non-whole amount, or a date not matching YYYY-MM-DD
  digits). Missing or undefined savedData gives an empty khata.
- addCustomer({ name, phone, limit }): R1, R6. Trim name and phone, then check
  name, phone, duplicate phone, limit, in that order.
- addUdhaar(phone, amount, date): R2, R3, R4, R6, R8. Checks in order: customer
  exists, amount is a whole number above 0, date matches YYYY-MM-DD digits, one
  udhaar is at most MAX_UDHAAR, then the limit. No month or day range check
  (decision).
- MAX_UDHAAR: one named constant, `const MAX_UDHAAR = 5000;`, used by the R8
  check and its message. Exactly 5,000 is allowed. Refused with "Cannot add
  5001: one udhaar can be at most 5000." so the message shows the amount and
  the cap.
- addPayment(phone, amount, date): R2, R3, R5, R6. Same order, limit check
  replaced by balance check.
- getBalance(phone): R3. Sums udhaar minus payments. Unknown phone gives 0.
- getData(): R7. Returns a deep copy ready for JSON.stringify.
- All three add functions return { ok: true } or { ok: false, error: "..." }.
  Each one checks every input first and changes data last, so a refused call
  changes nothing. Error messages are short, plain English, and include the
  numbers involved, such as the limit and the balance.
- ui.js: calls createKhata(savedData) inside try/catch; on a thrown Error it
  starts an empty khata and shows "Saved data was unreadable. Starting empty."
  Also catches storage read/write errors. Dropdown of existing customers for
  udhaar and payment. Empty or unreadable amount box gives "Enter a whole
  number" before logic.js is called. One shared message area, red for refusal,
  green for success, cleared on the next action. Form cleared after success.
  Customer text escaped before it is put on the page. Save after every accepted
  change.

## How we will test
- Open tests.html: T1 to T8 must all be green. Nothing else is added to tests.js.
- Manual page checks from the spec's edge cases, one by one.
- Refresh the page and confirm the same customers and balances come back.
- Paste "1,500" into an amount box: message "Enter a whole number", no change.
