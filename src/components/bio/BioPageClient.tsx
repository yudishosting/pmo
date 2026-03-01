"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Link { id: string; title: string; url: string; icon?: string | null; }
interface Tag { id: string; label: string; emoji?: string | null; }
interface Profile {
  username: string;
  displayName: string;
  bio?: string | null;
  avatar?: string | null;
  location?: string | null;
  accentColor: string;
  verified: boolean;
}

interface Props {
  profile: Profile;
  links: Link[];
  tags: Tag[];
  totalViews: number;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function BioPageClient({ profile, links, tags, totalViews }: Props) {
  const accent = profile.accentColor ?? "#a78bfa";

  // Track page view
  useEffect(() => {
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: profile.username }),
    }).catch(() => {});
  }, [profile.username]);

  // Scroll reveal
  useEffect(() => {
    const els = document.querySelectorAll(".sr");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("sr-visible"); }),
      { threshold: 0.15 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  async function handleLinkClick(linkId: string, url: string) {
    fetch("/api/analytics/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId }),
    }).catch(() => {});
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <style>{`
        :root { --accent: ${accent}; }

        body { cursor: none; }

        #dot { width:10px;height:10px;background:#fff;border-radius:50%;position:fixed;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference;transition:width .3s,height .3s; }
        #ring { width:38px;height:38px;border:1.5px solid rgba(255,255,255,.35);border-radius:50%;position:fixed;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .3s,height .3s; }

        .orb { position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none; }
        .orb1 { width:380px;height:380px;background:color-mix(in srgb, var(--accent) 20%, transparent);top:-100px;left:-80px;animation:of 12s ease-in-out infinite alternate; }
        .orb2 { width:280px;height:280px;background:rgba(56,189,248,.13);bottom:0;right:-60px;animation:of 10s ease-in-out infinite alternate-reverse; }
        @keyframes of { from{transform:translate(0,0) scale(1)} to{transform:translate(25px,30px) scale(1.12)} }

        .glow-ring { position:absolute;inset:-14px;border-radius:50%;background:conic-gradient(from 0deg, var(--accent), #38bdf8, #fb7185, var(--accent));filter:blur(16px);opacity:.55;animation:spin 6s linear infinite; }
        @keyframes spin { to{transform:rotate(360deg)} }

        .sr { opacity:0;transform:translateY(28px);transition:opacity .65s ease,transform .65s ease; }
        .sr-visible { opacity:1;transform:translateY(0); }

        .link-card { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:18px;display:flex;align-items:center;gap:14px;padding:14px 18px;text-decoration:none;color:#f4f4f8;transition:all .25s ease;position:relative;overflow:hidden;cursor:none; }
        .link-card::before { content:'';position:absolute;inset:0;background:linear-gradient(90deg,color-mix(in srgb, var(--accent) 15%, transparent),transparent);opacity:0;transition:opacity .3s; }
        .link-card:hover::before { opacity:1; }
        .link-card:hover { transform:translateX(6px);border-color:color-mix(in srgb, var(--accent) 40%, transparent); }

        .link-icon { width:42px;height:42px;border-radius:12px;background:rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;position:relative;z-index:1; }
        .link-info { flex:1;position:relative;z-index:1; }
        .link-title { font-family:var(--font-sora),sans-serif;font-size:14px;font-weight:600; }
        .link-arrow { color:rgba(255,255,255,.3);font-size:18px;position:relative;z-index:1;transition:transform .2s,color .2s; }
        .link-card:hover .link-arrow { transform:translateX(4px);color:rgba(255,255,255,.8); }

        .interest-card { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:20px;padding:20px;transition:all .3s ease;position:relative;overflow:hidden; }
        .interest-card:hover { transform:translateY(-4px);border-color:color-mix(in srgb, var(--accent) 35%, transparent);background:rgba(255,255,255,.06); }

        .stat-card { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:16px;text-align:center;transition:transform .3s,border-color .3s; }
        .stat-card:hover { transform:translateY(-4px);border-color:color-mix(in srgb, var(--accent) 35%, transparent); }
        .stat-num { font-family:var(--font-sora),sans-serif;font-size:26px;font-weight:700;background:linear-gradient(135deg,var(--accent),#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text; }

        .nav-dots { position:fixed;right:20px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;z-index:50; }
        .nd { width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.2);cursor:none;transition:all .3s; }
        .nd.active { background:white;transform:scale(1.6); }

        .section-label { font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(244,244,248,.4);margin-bottom:10px;display:flex;align-items:center;gap:10px; }
        .section-label::before { content:'';width:20px;height:1px;background:linear-gradient(90deg,var(--accent),#38bdf8); }
        .section-title { font-family:var(--font-sora),sans-serif;font-size:clamp(26px,6vw,40px);font-weight:700;letter-spacing:-1px;line-height:1.1;margin-bottom:20px; }
        .grad { background:linear-gradient(135deg,var(--accent),#38bdf8,#fb7185);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text; }

        .quote-box { background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:24px;padding:36px 28px;position:relative;overflow:hidden;text-align:center; }
        .quote-box::before { content:'"';position:absolute;top:-10px;left:16px;font-size:160px;font-family:var(--font-sora);background:linear-gradient(135deg,var(--accent),#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;opacity:.1;line-height:1;pointer-events:none; }
        .quote-box::after { content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 110%,color-mix(in srgb, var(--accent) 10%, transparent),transparent 70%);pointer-events:none; }

        .scroll-hint { position:absolute;bottom:32px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;color:rgba(255,255,255,.3);font-size:10px;letter-spacing:3px;text-transform:uppercase;animation:sh 2s ease-in-out infinite; }
        .scroll-line { width:1px;height:36px;background:linear-gradient(to bottom,transparent,rgba(255,255,255,.3)); }
        @keyframes sh { 0%,100%{opacity:.4;transform:translateX(-50%) translateY(0)} 50%{opacity:1;transform:translateX(-50%) translateY(6px)} }
      `}</style>

      {/* Custom cursor */}
      <div id="dot" />
      <div id="ring" />

      {/* Nav dots */}
      <nav className="nav-dots" id="navDots">
        {["hero","about","vibes","quote-s","connect"].map((s, i) => (
          <div key={s} className={`nd ${i === 0 ? "active" : ""}`} data-section={s}
            onClick={() => document.getElementById(s)?.scrollIntoView({ behavior: "smooth" })} />
        ))}
      </nav>

      {/* ── HERO ── */}
      <section id="hero" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div className="orb orb1" />
        <div className="orb orb2" />

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} style={{ position: "relative", marginBottom: 24 }}>
          <div className="glow-ring" />
          <div style={{ width: 108, height: 108, borderRadius: "50%", background: "rgba(255,255,255,.05)", border: "2px solid rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, position: "relative", zIndex: 1, overflow: "hidden" }}>
            {profile.avatar ? <img src={profile.avatar} alt={profile.displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "🙂"}
          </div>
          {profile.verified && (
            <div style={{ position: "absolute", bottom: 4, right: 4, width: 24, height: 24, background: `linear-gradient(135deg, ${accent}, #38bdf8)`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, zIndex: 2, border: "2px solid #06060a" }}>✦</div>
          )}
        </motion.div>

        <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1}
          style={{ fontFamily: "var(--font-sora)", fontSize: "clamp(40px, 12vw, 72px)", fontWeight: 700, letterSpacing: -2, background: `linear-gradient(135deg, ${accent}, #38bdf8, #fb7185)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", lineHeight: 1, marginBottom: 8 }}>
          {profile.displayName}
        </motion.h1>

        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={2}
          style={{ fontSize: 13, color: "rgba(244,244,248,.4)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
          @{profile.username}{profile.location && ` · ${profile.location}`}
        </motion.p>

        {profile.bio && (
          <motion.p variants={fadeUp} initial="hidden" animate="show" custom={3}
            style={{ fontSize: 15, color: "rgba(244,244,248,.6)", maxWidth: 300, lineHeight: 1.8, fontStyle: "italic", marginBottom: 20 }}>
            "{profile.bio}"
          </motion.p>
        )}

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4}
          style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 12 }}>
          {tags.map((t) => (
            <span key={t.id} style={{ padding: "6px 14px", borderRadius: 100, fontSize: 12, border: "1px solid rgba(255,255,255,.08)", background: "rgba(255,255,255,.04)", color: "rgba(244,244,248,.6)" }}>
              {t.emoji} {t.label}
            </span>
          ))}
        </motion.div>

        <div className="scroll-hint">
          <div className="scroll-line" />
          <span>scroll</span>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" style={{ maxWidth: 540, margin: "0 auto", padding: "80px 24px" }}>
        <div className="sr">
          <div className="section-label">tentang aku</div>
          <h2 className="section-title">Halo! Aku <span className="grad">{profile.displayName}</span> 👋</h2>
          {profile.bio && <p style={{ fontSize: 16, lineHeight: 1.9, color: "rgba(244,244,248,.65)", marginBottom: 28 }}>{profile.bio}</p>}
        </div>

        <div className="sr" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { num: links.length.toString(), label: "Links" },
            { num: totalViews > 999 ? `${(totalViews/1000).toFixed(1)}k` : totalViews.toString(), label: "Views" },
            { num: "✦", label: profile.verified ? "Verified" : "Active" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-num">{s.num}</div>
              <div style={{ fontSize: 11, color: "rgba(244,244,248,.4)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── LINKS ── */}
      <section id="vibes" style={{ maxWidth: 540, margin: "0 auto", padding: "0 24px 80px" }}>
        <div className="sr">
          <div className="section-label">kontak & sosmed</div>
          <h2 className="section-title">Yuk <span className="grad">Konek</span> 🤝</h2>
        </div>
        <div className="sr" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {links.map((link, i) => (
            <button key={link.id} className="link-card" style={{ width: "100%", transitionDelay: `${i * 0.06}s`, border: "none", textAlign: "left" }}
              onClick={() => handleLinkClick(link.id, link.url)}>
              <div className="link-icon">{link.icon ?? "🔗"}</div>
              <div className="link-info">
                <div className="link-title">{link.title}</div>
              </div>
              <div className="link-arrow">→</div>
            </button>
          ))}
        </div>
      </section>

      {/* ── QUOTE ── */}
      <section id="quote-s" style={{ maxWidth: 540, margin: "0 auto", padding: "0 24px 80px" }}>
        <div className="quote-box sr">
          <div className="quote-box-inner" style={{ position: "relative", zIndex: 1 }}>
            <p style={{ fontFamily: "var(--font-sora)", fontSize: "clamp(17px,4vw,22px)", fontWeight: 600, letterSpacing: -0.5, lineHeight: 1.6, marginBottom: 14 }}>
              "Nggak perlu sempurna, cukup jadi versi terbaik dari diri sendiri — hari ini."
            </p>
            <span style={{ fontSize: 11, color: "rgba(244,244,248,.3)", letterSpacing: 2, textTransform: "uppercase" }}>hidup santai ✦</span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer id="connect" style={{ textAlign: "center", padding: "40px 24px 60px", borderTop: "1px solid rgba(255,255,255,.06)", maxWidth: 540, margin: "0 auto" }}>
        <div style={{ fontFamily: "var(--font-sora)", fontSize: 20, fontWeight: 700, background: `linear-gradient(135deg, ${accent}, #38bdf8)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 6 }}>
          {profile.displayName}
        </div>
        <div style={{ fontSize: 12, color: "rgba(244,244,248,.25)" }}>
          © {new Date().getFullYear()} · Powered by BioLink
        </div>
      </footer>

      <script dangerouslySetInnerHTML={{ __html: `
        // Custom cursor
        const dot = document.getElementById('dot');
        const ring = document.getElementById('ring');
        let mx=0,my=0,rx=0,ry=0;
        document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
        (function tick(){
          rx+=(mx-rx)*.12; ry+=(my-ry)*.12;
          dot.style.left=mx+'px'; dot.style.top=my+'px';
          ring.style.left=rx+'px'; ring.style.top=ry+'px';
          requestAnimationFrame(tick);
        })();

        // Scroll reveal
        const srs = document.querySelectorAll('.sr');
        const obs = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting) e.target.classList.add('sr-visible'); }), {threshold:.15});
        srs.forEach(el => obs.observe(el));

        // Nav dots
        const sections = ['hero','about','vibes','quote-s','connect'];
        const dots = document.querySelectorAll('.nd');
        const sObs = new IntersectionObserver(es => {
          es.forEach(e => {
            if(e.isIntersecting){ const i=sections.indexOf(e.target.id); dots.forEach(d=>d.classList.remove('active')); if(i>=0) dots[i].classList.add('active'); }
          });
        },{threshold:.4});
        sections.forEach(id => { const el=document.getElementById(id); if(el) sObs.observe(el); });
      ` }} />
    </>
  );
}
