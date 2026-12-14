export default function Progress({ step, total }) {
  return (
    <div className="progress" aria-label="progreso">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`dot ${i <= step ? "on" : ""}`} />
      ))}
    </div>
  );
}
