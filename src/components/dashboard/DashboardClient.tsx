"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";

interface Link { id: string; title: string; url: string; icon?: string | null; active: boolean; order: number; }
interface Tag { id: string; label: string; emoji?: string | null; }
interface PageView { date: Date | string; count: number; }
interface Profile {
  username: string; displayName: string; bio?: string | null;
  avatar?: string | null; location?: string | null;
  accentColor: string; isPublic: boolean;
}

interface Props {
  session: any;
  profile: Profile | null;
  links: Link[];
  tags: Tag[];
  analytics: PageView[];
  totalViews: number;
}

export function DashboardClient({ session, profile: initialProfile, links: initialLinks, tags: initialTags, analytics, totalViews }: Props) {
  const [tab, setTab] = useState<"profile" | "links" | "analytics">("profile");
  const [profile, setProfile] = useState(initialProfile);
  const [links, setLinks] = useState(initialLinks);
  const [saving, setSaving] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState(initialProfile?.displayName ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [accentColor, setAccentColor] = useState(initialProfile?.accentColor ?? "#a78bfa");

  // Link form
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newIcon, setNewIcon] = useState("🔗");

  const accent = accentColor;
  const profileUrl = profile ? `${window.location.origin}/${profile.username}` : "";

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, bio, location, accentColor }),
      });
      if (!res.ok) throw new Error();
      toast.success("Profil tersimpan!");
    } catch {
      toast.error("Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  }

  async function addLink() {
    if (!newTitle || !newUrl) return toast.error("Isi judul dan URL");
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, url: newUrl, icon: newIcon }),
      });
      const link = await res.json();
      setLinks(prev => [...prev, link]);
      setNewTitle(""); setNewUrl(""); setNewIcon("🔗");
      toast.success("Link ditambahkan!");
    } catch {
      toast.error("Gagal tambah link");
    }
  }

  async function deleteLink(id: string) {
    try {
      await fetch(`/api/links/${id}`, { method: "DELETE" });
      setLinks(prev => prev.filter(l => l.id !== id));
      toast.success("Link dihapus");
    } catch {
      toast.error("Gagal hapus");
    }
  }

  async function toggleLink(id: string, active: boolean) {
    await fetch(`/api/links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active }),
    });
    setLinks(prev => prev.map(l => l.id === id ? { ...l, active } : l));
  }

  const TABS = [
    { key: "profile", label: "Profil", icon: "👤" },
    { key: "links", label: "Links", icon: "🔗" },
    { key: "analytics", label: "Analytics", icon: "📊" },
  ] as const;

  return (
    <div style={{ minHeight: "100vh", background: "#06060a", color: "#f4f4f8" }}>
      <style>{`
        :root { --accent: ${accent}; }
        .inp { width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px 14px;color:#f4f4f8;font-size:14px;font-family:inherit;outline:none;transition:border-color .2s; }
        .inp:focus { border-color:var(--accent); }
        .inp::placeholder { color:rgba(255,255,255,.25); }
        .btn-main { background:linear-gradient(135deg,var(--accent),#38bdf8);color:#fff;border:none;border-radius:12px;padding:12px 22px;font-size:14px;font-weight:600;font-family:var(--font-sora);cursor:pointer;transition:all .2s; }
        .btn-main:hover { transform:translateY(-2px);box-shadow:0 10px 30px rgba(167,139,250,.3); }
        .btn-main:disabled { opacity:.5;cursor:not-allowed;transform:none; }
        .card { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:20px; }
        .link-row { display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px;transition:border-color .2s; }
        .link-row:hover { border-color:rgba(255,255,255,.15); }
        .del-btn { background:rgba(251,113,133,.15);border:1px solid rgba(251,113,133,.2);color:#fb7185;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer;transition:all .2s;flex-shrink:0; }
        .del-btn:hover { background:rgba(251,113,133,.25); }
        .toggle { width:40px;height:22px;border-radius:11px;border:none;cursor:pointer;position:relative;transition:background .2s;flex-shrink:0; }
        .tab-btn { background:none;border:none;color:rgba(244,244,248,.45);font-size:13px;font-weight:600;font-family:var(--font-sora);cursor:pointer;padding:10px 16px;border-radius:10px;transition:all .2s;display:flex;align-items:center;gap:6px; }
        .tab-btn.active { background:rgba(255,255,255,.08);color:#f4f4f8; }
        label { font-size:12px;color:rgba(244,244,248,.4);letter-spacing:1px;text-transform:uppercase;display:block;margin-bottom:6px; }
        .bar { height:6px;border-radius:3px;background:rgba(255,255,255,.06);overflow:hidden; }
        .bar-fill { height:100%;border-radius:3px;background:linear-gradient(90deg,var(--accent),#38bdf8);transition:width .6s ease; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: "1px solid rgba(255,255,255,.07)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 24 }}>🔗</span>
          <span style={{ fontFamily: "var(--font-sora)", fontWeight: 700, fontSize: 18, background: `linear-gradient(135deg, ${accent}, #38bdf8)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>BioLink</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {profile && (
            <a href={`/${profile.username}`} target="_blank" style={{ fontSize: 13, color: "rgba(244,244,248,.5)", textDecoration: "none" }}>
              Lihat halaman →
            </a>
          )}
          <button onClick={() => signOut({ callbackUrl: "/" })} style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", color: "#f4f4f8", borderRadius: 10, padding: "7px 14px", fontSize: 13, cursor: "pointer" }}>
            Keluar
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 720, margin: "0 auto", padding: "28px 24px" }}>
        {/* Greeting */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "var(--font-sora)", fontSize: 26, fontWeight: 700, letterSpacing: -0.5, marginBottom: 4 }}>
            Halo, {session.user.name?.split(" ")[0]} 👋
          </h1>
          {profile && <p style={{ fontSize: 13, color: "rgba(244,244,248,.4)" }}>biolink.app/{profile.username}</p>}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, background: "rgba(255,255,255,.04)", padding: 4, borderRadius: 14, border: "1px solid rgba(255,255,255,.07)" }}>
          {TABS.map(t => (
            <button key={t.key} className={`tab-btn ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)} style={{ flex: 1, justifyContent: "center" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── PROFILE TAB ── */}
        {tab === "profile" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <h2 style={{ fontFamily: "var(--font-sora)", fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Edit Profil</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label>Nama Tampil</label>
                  <input className="inp" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Nama Kamu" />
                </div>
                <div>
                  <label>Bio</label>
                  <textarea className="inp" value={bio} onChange={e => setBio(e.target.value)} placeholder="Cerita singkat tentang kamu..." rows={3} style={{ resize: "none" }} />
                </div>
                <div>
                  <label>Lokasi</label>
                  <input className="inp" value={location} onChange={e => setLocation(e.target.value)} placeholder="Jakarta, Indonesia" />
                </div>
                <div>
                  <label>Warna Accent</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} style={{ width: 44, height: 44, borderRadius: 10, border: "1px solid rgba(255,255,255,.1)", cursor: "pointer", padding: 2, background: "rgba(255,255,255,.05)" }} />
                    {["#a78bfa","#38bdf8","#fb7185","#34d399","#fbbf24","#f97316"].map(c => (
                      <div key={c} onClick={() => setAccentColor(c)} style={{ width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer", border: accentColor === c ? "2px solid white" : "2px solid transparent", transition: "all .2s" }} />
                    ))}
                  </div>
                </div>
                <button className="btn-main" onClick={saveProfile} disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── LINKS TAB ── */}
        {tab === "links" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <h2 style={{ fontFamily: "var(--font-sora)", fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Tambah Link</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <input className="inp" value={newIcon} onChange={e => setNewIcon(e.target.value)} style={{ width: 60, textAlign: "center", fontSize: 20 }} />
                  <input className="inp" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Judul (contoh: Instagram)" style={{ flex: 1 }} />
                </div>
                <input className="inp" value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="https://instagram.com/username" />
                <button className="btn-main" onClick={addLink}>+ Tambah Link</button>
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontFamily: "var(--font-sora)", fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Links ({links.length})</h2>
              {links.length === 0 ? (
                <p style={{ fontSize: 14, color: "rgba(244,244,248,.35)", textAlign: "center", padding: "20px 0" }}>Belum ada link. Tambah dulu!</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {links.map(link => (
                    <div key={link.id} className="link-row">
                      <span style={{ fontSize: 20 }}>{link.icon ?? "🔗"}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{link.title}</div>
                        <div style={{ fontSize: 12, color: "rgba(244,244,248,.35)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.url}</div>
                      </div>
                      <button className="toggle" style={{ background: link.active ? `${accent}` : "rgba(255,255,255,.1)" }} onClick={() => toggleLink(link.id, !link.active)}>
                        <span style={{ position: "absolute", top: 3, left: link.active ? 20 : 3, width: 16, height: 16, borderRadius: "50%", background: "white", transition: "left .2s" }} />
                      </button>
                      <button className="del-btn" onClick={() => deleteLink(link.id)}>Hapus</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {tab === "analytics" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { num: totalViews, label: "Total Views (7 hari)" },
                { num: links.length, label: "Total Links" },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-sora)", fontSize: 36, fontWeight: 700, background: `linear-gradient(135deg, ${accent}, #38bdf8)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{s.num}</div>
                  <div style={{ fontSize: 12, color: "rgba(244,244,248,.35)", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <h2 style={{ fontFamily: "var(--font-sora)", fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Views per Hari</h2>
              {analytics.length === 0 ? (
                <p style={{ fontSize: 14, color: "rgba(244,244,248,.35)", textAlign: "center", padding: "20px 0" }}>Belum ada data. Share halaman biolink kamu!</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {analytics.map((v, i) => {
                    const max = Math.max(...analytics.map(a => a.count));
                    const pct = max > 0 ? (v.count / max) * 100 : 0;
                    const date = new Date(v.date);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 80, fontSize: 12, color: "rgba(244,244,248,.4)", flexShrink: 0 }}>{date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</div>
                        <div className="bar" style={{ flex: 1 }}>
                          <div className="bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <div style={{ width: 30, fontSize: 13, fontWeight: 600, textAlign: "right" }}>{v.count}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
