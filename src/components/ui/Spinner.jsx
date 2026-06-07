export default function Spinner({ size = 24, center = false }) {
  const s = (
    <span
      style={{
        display: "inline-block", width: size, height: size,
        border: "2.5px solid #e2e8f0", borderTopColor: "#0ea5e9",
        borderRadius: "50%", animation: "spin .7s linear infinite",
      }}
    />
  );
  if (center) return <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>{s}</div>;
  return s;
}
