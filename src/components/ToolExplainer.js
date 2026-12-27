// src/components/ToolExplainer.js
// Plain explainer shown below a calculator. Used on the tool pages to give each one unique, original text.
export default function ToolExplainer({ title, intro, points = [], example, lastChecked }) {
  return (
    <section className="tool-explainer" style={{ maxWidth: 860, margin: "40px auto 0", padding: "0 20px", lineHeight: 1.7, color: "#1b1526" }}>
      <h2 style={{ fontSize: 22, margin: "0 0 10px" }}>{title}</h2>
      <p style={{ margin: "0 0 12px" }}>{intro}</p>
      {points.length > 0 && (
        <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
          {points.map((p) => (
            <li key={p} style={{ marginBottom: 6 }}>{p}</li>
          ))}
        </ul>
      )}
      {example && (
        <p style={{ margin: "0 0 12px", background: "#faf9fd", border: "1px solid #e7e1f3", borderRadius: 10, padding: "10px 14px" }}>
          <strong>Worked example:</strong> {example}
        </p>
      )}
      {lastChecked && <p style={{ margin: 0, fontSize: 13, color: "#4a4258" }}>Rules and rates last checked: {lastChecked}</p>}
    </section>
  );
}
