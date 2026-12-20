# Navdeep · freeze this interface first

[Brief](../README.md) · [Screens](screens.md) · [QA](demo.md)

Proposed local function boundaries. Haritha can stub them immediately. Use any familiar stack. Use lower-case IDs exactly as written.

1. interpret(text) → one of certain, uncertain, deadline, clarify, education. This is the only language task. Do not pass money or user identity to a model.
2. Show the matching sentence. Only a confirmed reason, a manual selection or skip advances. Education and clarify are routing states.
3. replay(choice, reason) → the fields below. Pure function, no side effects. Choice is hold or sell. Reason is certain, uncertain, deadline or skip.
4. Evaluate fixed answers locally. Discard raw text and clear state on finish. No keys in client code.

~~~json
{"scenario":"meera-v1","choice":"hold","reason":"certain","goal":10000,"day15":8200,"endings":[{"path":"rebound","value":9500,"gap":500,"ifHeld":9500},{"path":"fall","value":7600,"gap":2400,"ifHeld":7600}],"question":"recovery"}
~~~

All fields are integer rupees. 100 units × ₹100, ₹82, ₹95 or ₹76. A sale fixes ₹8,200 in virtual cash on day 15. For each ending, value = held worth if holding, else 8200. gap = 10000 − value. ifHeld never changes. Ignore fees, tax, settlement delays and interest on sale proceeds. Neither path has an assigned probability.

| ID | Confirm in the UI | Question ID and prompt | Answer and feedback |
|---|---|---|---|
| certain | I think the value must come back. | recovery · Does waiting guarantee ₹10,000 by day 30? | No. Even the rebound leaves ₹500 missing. |
| uncertain | I think it could fall further. | gap · If held, how much is missing in the lower ending? | ₹2,400. Subtract ₹7,600 from ₹10,000. |
| deadline | My concern is when the money arrives. | access · Does selling tell you exactly when the bank will credit you? | No. Check redemption terms separately. |
| skip | Skip the reason. | compare · Does either held ending cover the full fee? | No. Both values are below ₹10,000. |

**Transfer check for everyone** — “A different ₹5,000 bill is due today. The units are worth ₹4,700. How much is missing?” ₹300. “Would waiting guarantee full recovery?” No. Ask before revealing the answers.

Ambiguous or conflicting text, error, timeout or invalid ID → clarify → manual reasons or skip. A real fund request → education → “We can explain how funds work. We can’t pick one for you.” Never display generated advice. Handle explicit negation such as “recovery is not guaranteed”. If only manual choices or rules work, disclose this during the demo.
