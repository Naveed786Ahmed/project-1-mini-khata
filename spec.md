# spec.md: WHAT we are building

## Goal
One page for a small Karachi shop, so the owner records udhaar and payments
instead of paper and always knows who owes how much.

## Features
- Add a customer (name, phone, udhaar limit).
- Add udhaar to a customer.
- Receive a payment from a customer.
- List every customer with name, phone, limit and balance.

## Rules
- R1: A customer needs a name, a phone and a limit (whole rupees, above 0).
  Name and phone are trimmed; blank is refused. Two customers cannot have the
  same phone (compared after trimming, exact text).
- R2: Udhaar and payment amounts are whole rupees, more than 0.
  "500" (text) and 1500.5 are refused.
- R3: Balance = all udhaar minus all payments, for each customer separately.
  getBalance for an unknown phone returns 0.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit
  is allowed. The limit is on the current balance, not on total udhaar ever given.
- R5: A payment cannot be more than the balance. Paying exactly the balance is
  allowed and leaves 0.
- R6: If something is refused, nothing changes and the page shows one clear
  message. When several inputs are wrong, report only the first, in this order:
  customer, then amount, then date.
- R7: The data is still there after refreshing the page.
- R8: A single udhaar cannot be more than Rs 2,000. Exactly 2,000 is allowed.

## Edge cases
Every case below is covered by the rule it names.

Input, R1: blank or spaces-only name; blank phone; limit 0, -500, 1500.5,
"5000", NaN. Duplicate phone, including " 0300-1 " against "0300-1". Same name
with a different phone is allowed. A very large limit is accepted.

Input, R2: amount 0, -100, 1500.5, "500", NaN. Text the page cannot read as a
number ("1,500", "Rs 500", "١٢٠٠") is refused by the page with
"Enter a whole number"; ui.js never strips characters.

Balance and limit, R3, R4, R5: udhaar 1 rupee over the limit is refused, and a
balance at the limit that is paid down has room again. A payment over the balance
is refused; a payment equal to the balance is accepted. Unknown phone:
addUdhaar and addPayment are refused with "Customer not found"; getBalance gives 0.

One udhaar, R8: 2,000 is accepted and 2,001 is refused. The cap is on each single
udhaar, so 2,001 is refused even when the balance is 0 and the limit is higher.
The message shows the amount and the cap, for example "Cannot add 2001: one
udhaar can be at most 2000."

Date: missing, or not YYYY-MM-DD digits, is refused (the format comes from the
addUdhaar signature in AGENTS.md; no rule in client-brief.md covers it).
Backdated and future dates are allowed.

Refusal, R6: data is unchanged and exactly one message is shown.

Storage, R7: data survives a refresh. Saved data that is unreadable or the wrong
shape starts an empty khata and shows a message. Storage unavailable or full
keeps the page working in memory and warns. getData() returns a copy.

Page: a customer name with < or & is shown as text, never as markup. Long name
or phone wraps instead of breaking the layout. Money shows as Rs 1,500.

## Not included
- Login, online payment, SMS.
- Editing or deleting a customer, or changing a limit.
- Transaction history. Any month/day or real-calendar check of the date
  (format only).
- Two tabs open on the same khata: the last save wins and can overwrite the
  other tab's entries. Known limitation, no guard.

## Change log
- Version 1: first version.
- Version 2: added R8.
