"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const login = async (provider: string) => {
    setLoading(provider);
    await signIn(provider, { callbackUrl: "/dashboard" });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", overflow: "hidden" }}>
      <style>{`
        .orb { position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none; }
        .o1 { width:350px;height:350px;background:rgba(167,139,250,.15);top:-80px;left:-80px;animation:of 10s ease-in-out infinite alternate; }
        .o2 { width:250px;height:250px;background:rgba(56,189,248,.12);bottom:0;right:-60px;animation:of 8s ease-in-out infinite alternate-reverse; }
        @keyframes of { from{transform:translate(0,0)} to{transform:translate(20px,20px)} }
        .btn { display:flex;align-items:center;justify-content:center;gap:12px;width:100%;padding:14px 20px;border-radius:14px;font-size:15px;font-weight:600;font-family:var(--font-sora);cursor:pointer;transition:all .2s;border:none; }
        .btn-google { background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#f4f4f8; }
        .btn-github { background:#f4f4f8;color:#06060a; }
        .btn:hover { transform:translateY(-2px); }
        .btn:disabled { opacity:.5;cursor:not-allowed;transform:none; }
      `}</style>

      <div className="orb o1" />
      <div className="orb o2" />

      <div style={{ width: "100%", maxWidth: 360, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔗</div>
          <h1 style={{ fontFamily: "var(--font-sora)", fontSize: 28, fontWeight: 700, letterSpacing: -1, marginBottom: 8 }}>
            Masuk ke <span style={{ background: "linear-gradient(135deg,#a78bfa,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>BioLink</span>
          </h1>
          <p style={{ fontSize: 14, color: "rgba(244,244,248,.45)" }}>Buat halaman bio link personal kamu</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button className="btn btn-google" onClick={() => login("google")} disabled={loading !== null}>
            <span style={{ fontSize: 20 }}>🌐</span>
            {loading === "google" ? "Loading..." : "Lanjut dengan Google"}
          </button>

          <button className="btn btn-github" onClick={() => login("github")} disabled={loading !== null}>
            <span style={{ fontSize: 18 }}>⚡</span>
            {loading === "github" ? "Loading..." : "Lanjut dengan GitHub"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "rgba(244,244,248,.25)", marginTop: 24 }}>
          Dengan masuk, kamu setuju dengan Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}
