import Link from "next/link";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--nomad-cream)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1
          style={{
            fontSize: "72px",
            color: "var(--nomad-burgundy)",
            margin: "0 0 16px",
          }}
        >
          404
        </h1>
        <h2
          style={{
            fontSize: "24px",
            color: "var(--nomad-text)",
            margin: "0 0 8px",
          }}
        >
          Calendario non trovato
        </h2>
        <p
          style={{
            color: "var(--nomad-text)",
            opacity: 0.7,
            margin: "0 0 24px",
          }}
        >
          Lo slug inserito non corrisponde a nessun calendario esistente.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "12px 24px",
            backgroundColor: "var(--nomad-burgundy)",
            color: "white",
            textDecoration: "none",
            borderRadius: "6px",
            fontWeight: 600,
          }}
        >
          Crea un nuovo calendario
        </Link>
      </div>
    </div>
  );
}
