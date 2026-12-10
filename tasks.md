# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R3, R6): createKhata, addCustomer, getBalance.
      Check: T3 green. Blank name, blank phone and limit "5000" are refused with
      a message. getBalance("nobody") is 0.

- [x] Task 2 (R2, R3, R6): addUdhaar, summing the balance.
      Check: T1 and T4 green. A date of "12-01-2026" or "" is refused; a
      backdated date is accepted.

- [x] Task 3 (R4, R6): the limit check in addUdhaar.
      Check: T5 and T6 green only. Udhaar 1 rupee over the limit is refused, the
      balance is unchanged, and the error message states the limit and the
      current balance.

- [x] Task 4 (R2, R3, R5, R6): addPayment.
      Check: T2, T7 and T8 green, so 8 of 8 in tests.html. A payment equal to
      the balance is accepted and leaves 0. Any payment when the balance is 0
      is refused. After a payment brings the balance down, new udhaar has room
      again up to the limit. Unknown phone gives "Customer not found".

- [x] Task 5 (R7, R6): getData returns a copy; createKhata(savedData) restores it.
      Check, in the browser console on tests.html:
        const k = createKhata(); k.addCustomer({name:"Ahmed", phone:"0300-1", limit:5000});
        k.addUdhaar("0300-1", 1500, "2026-12-01");
        const saved = k.getData(); const k2 = createKhata(saved);
        k2.getBalance("0300-1")                       // 1500
        k2.addCustomer({name:"Sara", phone:"0300-2", limit:1000});
        k.getBalance("0300-2")                        // 0, so getData was a copy
        createKhata({ customers: "nope" })            // throws an Error

- [x] Task 6 (R1, R6 page): index.html with the <style> block, the add-customer
      form, the shared message area, the customer list, the part of ui.js that
      adds a customer and draws the list, and the text-to-number conversion for
      the limit box in ui.js, written as one helper that Task 7 reuses.
      Check: a new customer appears in the list with name, phone, limit and
      balance as Rs 1,500. A name with <script> in it shows as text and long
      text wraps. Adding the same phone twice gives a red message. A limit typed
      as 5000 is accepted; a limit of "abc" or empty gives "Enter a whole number".

- [x] Task 7 (R2, R4, R5, R6 page): the udhaar and payment forms with dropdowns
      of existing customers, reusing the Task 6 conversion helper for the amount
      boxes.
      Check: "1,500" gives "Enter a whole number" and nothing changes. Udhaar
      over the limit gives a red message stating the limit and the balance.
      An accepted udhaar or payment shows a green message and updates the list.

- [x] Task 8 (R7): save and load localStorage under the key "miniKhata",
      corrupted data, and storage failure in ui.js.
      Check: refresh keeps the same customers and balances. Bad saved data gives
      an empty list and a message, no crash. tests.html shows 8 of 8, and
      logic.js has no document or localStorage reference.

- [ ] Task 9 (R8): the 2,000 cap on one udhaar in addUdhaar, through the
      MAX_UDHAAR constant.
      Check: udhaar 2,000 is accepted; 2,001 is refused with "Cannot add 2001:
      one udhaar can be at most 2000." and the balance stays the same, even when
      the limit is higher. A bad date with 2,001 reports the date first. T1 to
      T8 stay green.
