# AAT-2 evidence

Material behind Sections 5–7 of the AAT-2 report. Nothing here is used by the application.

| File | What it is |
| --- | --- |
| `ai-draft-shortener.js` | The AI assistant's first draft, saved exactly as received |
| `probe.cjs` | Script that calls the draft with awkward inputs to expose its defects |
| `probe-output.txt` | Captured output of `node probe.cjs` (Figure 6.1 in the report) |
| `test-output.txt` | Captured output of `npm test` in `server/` (Figure 8.7) |

Reproduce:

```bash
cd aat2-evidence && node probe.cjs     # shows the five defects
cd ../server && npm test               # shows all twenty tests passing
```
