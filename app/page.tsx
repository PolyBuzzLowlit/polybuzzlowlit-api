export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 32, background: "#0b0b0c", color: "#f2f4f8", minHeight: "100vh" }}>
      <h1 style={{ color: "#c6f24a" }}>PolyBuzz: Lowlit API</h1>
      <p>Vercel team: <code>polybuzzlowlit-backend</code></p>
      <ul>
        <li><a href="/api/health" style={{ color: "#c6f24a" }}>/api/health</a></li>
        <li><a href="/api/meta" style={{ color: "#c6f24a" }}>/api/meta</a></li>
        <li><a href="/api/shows?city=Berlin" style={{ color: "#c6f24a" }}>/api/shows?city=Berlin</a></li>
      </ul>
    </main>
  );
}
