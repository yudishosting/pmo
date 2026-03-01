import Link from "next/link";

export default function HomePage() {
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
      <style>{`
        .orb { position:absolute;border-radius:50%;filter:blur(100px);pointer-events:none; }
        .o1 { width:400px;height:400px;background:rgba(167,139,250,.14);top:-100px;left:-100px;animation:of 12s ease-in-out infinite alternate; }
        .o2 { width:300px;height:300px;background:rgba(56,189,248,.11);bottom:0;right:-80px;animation:of 10s ease-in-out infinite alternate-reverse; }
        .o3 { width:200px;height:200px;background:rgba(251,113,133,.1);top:40%;left:40%;animation:of 8s ease-in-out infinite alternate; }
        @keyframes of { from{transform:translate(0,0) scale(1)} to{transform:translate(25px,25px) scale(1.12)} }
        .cta { display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#a78bfa,#38bdf8);color:white;text-decoration:none;border-radius:14px;padding:14px 28px;font-size:16px;font-weight:700;font-family:var(--font-sora);transition:all .2s; }
        .cta:hover { transform:translateY(-3px);box-shadow:0 20px 50px rgba(167,139,250,.35); }
        .cta-ghost { display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#f4f4f8;text-decoration:none;border-radius:14px;padding:14px 28px;font-size:16px;font-weight:600;font-family:var(--font-sora);transition:all .2s; }
        .cta-ghost:hover { background:rgba(255,255,255,.1);transform:translateY(-2px); }
        .feat { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:18px;padding:24px;text-align:left;transition:all .3s; }
        .feat:hover { border-color:rgba(167,139,250,.3);transform:translateY(-4px); }
      `}</style>

      <div className="orb o1" />
      <div className="orb o2" />
      <div className="orb o3" />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 600 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔗</div>
        <h1 style={{ fontFamily: "var(--font-sora)", fontSize: "clamp(36px,10vw,68px)", fontWeight: 700, letterSpacing: -2, lineHeight: 1, marginBottom: 16 }}>
          Satu link,{" "}
          <span style={{ background: "linear-gradient(135deg,#a78bfa,#38bdf8,#fb7185)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>semua kamu</span>
        </h1>
        <p style={{ fontSize: 17, color: "rgba(244,244,248,.55)", lineHeight: 1.7, marginBottom: 36, maxWidth: 420, margin: "0 auto 36px" }}>
          Buat halaman bio link personal yang keren, lengkap dengan analytics. Perfect buat bio IG & WA.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 60 }}>
          <Link href="/auth/login" className="cta">Mulai Gratis →</Link>
          <Link href="/demo" className="cta-ghost">Lihat Demo</Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, textAlign: "left" }}>
          {[
            { icon: "🎨", title: "Custom design", desc: "Pilih warna accent sesuka hati" },
            { icon: "📊", title: "Analytics", desc: "Lihat berapa yang kunjungi halamanmu" },
            { icon: "🔗", title: "Multi link", desc: "Tambah semua sosmed & kontak" },
            { icon: "⚡", title: "Super cepat", desc: "Deploy di Vercel, load kilat" },
          ].map(f => (
            <div key={f.title} className="feat">
              <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontFamily: "var(--font-sora)", fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 12, color: "rgba(244,244,248,.4)", lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
