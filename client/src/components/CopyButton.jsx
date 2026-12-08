import { useState } from "react";

export default function CopyButton({ value, label = "Copy" }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard needs a secure context; fall back to a hidden textarea.
      const box = document.createElement("textarea");
      box.value = value;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  }

  return (
    <button className="btn ghost tiny" type="button" onClick={copy}>
      {done ? "Copied" : label}
    </button>
  );
}
