const { useEffect, useMemo, useRef, useState } = React;

// ---------- utils ----------
function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h <= 0 ? 0 : Math.min(1, Math.max(0, y / h)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return p;
}

// Mouse glow + global CSS vars
function useMouseGlow() {
  useEffect(() => {
    const onMove = (e) => {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
}

// Card tilt effect (smooth + light)
function useTilt(ref, strength = 10) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width; // 0..1
      const py = (e.clientY - r.top) / r.height; // 0..1

      const rx = (py - 0.5) * -strength;
      const ry = (px - 0.5) * strength;

      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        el.style.setProperty("--hx", `${(px * 100).toFixed(2)}%`);
        el.style.setProperty("--hy", `${(py * 100).toFixed(2)}%`);
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.setProperty("--rx", `0deg`);
      el.style.setProperty("--ry", `0deg`);
      el.style.setProperty("--hx", `50%`);
      el.style.setProperty("--hy", `50%`);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ref, strength]);
}

// ---------- media ----------
function Media({ src, alt }) {
  const isVideo = /\.(mp4|webm|ogg)$/i.test(src);
  if (isVideo) {
    return <video className="media" src={src} autoPlay muted loop playsInline preload="metadata" aria-label={alt} />;
  }
  return <img className="media" src={src} alt={alt} loading="lazy" />;
}

// ---------- icons (inline svgs) ----------
function Icon({ name }) {
  switch (name) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 10.2a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 0 0 0-3.6Zm8.4 1.8c0-1.3-1.7-2.4-4.1-3
            c.6-2.3.4-4.3-.8-5c-1.1-.7-2.9.1-4.7 1.8c-1.8-1.7-3.6-2.5-4.7-1.8
            c-1.2.7-1.4 2.7-.8 5C3.2 9.6 1.5 10.7 1.5 12s1.7 2.4 4.1 3
            c-.6 2.3-.4 4.3.8 5c1.1.7 2.9-.1 4.7-1.8c1.8 1.7 3.6 2.5 4.7 1.8
            c1.2-.7 1.4-2.7.8-5c2.4-.6 4.1-1.7 4.1-3Zm-8.4-5.1c1.3 1.3 2.5 2.9 3.3 4.6
            c-1.1.3-2.2.5-3.3.5s-2.2-.2-3.3-.5c.8-1.7 2-3.3 3.3-4.6ZM6.2 6.2
            c.5-.3 1.8.3 3 1.4c-1 1.1-2 2.3-2.7 3.6c-1.6-.5-2.7-1.1-2.7-1.6
            c0-1.4.4-3 .4-3.4Zm-1.4 5.8c0-.5 1.1-1.1 2.7-1.6c.3 1 .5 2.1.5 3.6
            c0 1.4-.2 2.6-.5 3.6c-1.6-.5-2.7-1.1-2.7-1.6Zm1.4 5.8c0-.4.2-1.9.2-3.4
            c.7 1.3 1.7 2.5 2.7 3.6c-1.2 1.1-2.5 1.7-3 1.4c-.1-.1-.1-.9.1-1.6ZM12 17.1
            c-1.3-1.3-2.5-2.9-3.3-4.6c1.1-.3 2.2-.5 3.3-.5s2.2.2 3.3.5
            c-.8 1.7-2 3.3-3.3 4.6Zm5.8.7c-.5.3-1.8-.3-3-1.4c1-1.1 2-2.3 2.7-3.6
            c1.6.5 2.7 1.1 2.7 1.6c0 1.4-.4 3-.4 3.4Zm-1-6.6c-.3-1-.5-2.1-.5-3.6
            c0-1.4.2-2.6.5-3.6c1.6.5 2.7 1.1 2.7 1.6s-1.1 1.1-2.7 1.6Zm1.2-5.9
            c.1-.6-.1-1.3-.1-1.5c.1-.1.3-.2.5-.2c.5 0 1.2.6 1.9 1.4
            c-.1.4-.2 2-.2 3.4c-.7-1.3-1.7-2.5-2.7-3.6c.3-.3.5-.5.6-.7Z"
          />
        </svg>
      );
    case "node":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.1 20.6 7v10L12 21.9 3.4 17V7L12 2.1Zm0 2.3L5.6 7.3v9.4L12 19.6l6.4-2.9V7.3L12 4.4Zm-2.4 4.7h3.2
            c2.2 0 3.8 1.5 3.8 3.6s-1.6 3.6-3.8 3.6H9.6v-1.8h3.2c1.1 0 2-.7 2-1.8
            s-.9-1.8-2-1.8H9.6V9.1Z"
          />
        </svg>
      );
    case "postgres":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.8c4.4 0 8 3.5 8 7.9v2.1c0 2-1.2 3.7-3 4.5c-.1 2.7-2.3 4.4-5 4.4
            c-2.8 0-4.9-1.7-5-4.4c-1.8-.8-3-2.5-3-4.5v-2.1c0-4.4 3.6-7.9 8-7.9Zm0 2.1
            c-3.2 0-5.9 2.6-5.9 5.8v2.1c0 1.2.6 2.2 1.6 2.8c.4-2.1 2.2-3.7 4.3-3.7
            c2.1 0 3.9 1.6 4.3 3.7c1-.6 1.6-1.6 1.6-2.8v-2.1c0-3.2-2.6-5.8-5.9-5.8Zm0 9.1
            c-1.7 0-3 1.4-3 3.1c0 1.7 1.3 3.4 3 3.4c1.7 0 3-1.7 3-3.4c0-1.7-1.3-3.1-3-3.1Z"
          />
        </svg>
      );
    case "prisma":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M6.2 20.8c-.9.3-1.7-.5-1.4-1.4L10.4 3.9c.3-.9 1.6-1 2-.1l6.8 14.9
            c.3.7-.1 1.5-.9 1.7L6.2 20.8Zm2.6-2.8l7.3-1.9L12 7.2L8.8 18Z"
          />
        </svg>
      );
    case "docker":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M9 7h2v2H9V7Zm3 0h2v2h-2V7Zm3 0h2v2h-2V7ZM6 10h2v2H6v-2Zm3 0h2v2H9v-2
            Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2Zm-2.3 8.6C9.9 19.6 6 17
            6 13.5V13h14.7c.6 0 1.2-.1 1.8-.3c.4 1.4-.3 3-1.7 3.5c-.3.1-.6.2-.9.2
            c-.4 1.1-1.2 1.9-2.2 2.2Z"
          />
        </svg>
      );
    case "aws":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M7.2 16.2c-.7 0-1.2-.5-1.2-1.2c0-.5.3-.9.7-1.1c.2-2.9 2.6-5.2 5.6-5.2
            c2.8 0 5.1 2 5.6 4.7c1 .3 1.8 1.3 1.8 2.5c0 1.4-1.1 2.6-2.6 2.6H9
            c-1 0-1.8-.8-1.8-1.8v-.5Zm5-9.6c-2.2 0-4.2 1-5.6 2.6c.6-.2 1.2-.2 1.8-.2
            c.4-1.8 2-3.2 3.8-3.2c1.9 0 3.5 1.4 3.9 3.2c.6 0 1.2.1 1.8.2c-1.4-1.6-3.4-2.6-5.7-2.6Z"
          />
        </svg>
      );
    case "ecs":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M4 7.5 12 3l8 4.5V16.5L12 21l-8-4.5V7.5Zm2 .9v6l6 3.4v-6L6 8.4Zm14 0-6 3.4v6l6-3.4v-6ZM12 5.3
            7.6 7.8 12 10.3l4.4-2.5L12 5.3Z"
          />
        </svg>
      );
    case "rds":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 3c4.4 0 8 1.8 8 4v10c0 2.2-3.6 4-8 4s-8-1.8-8-4V7c0-2.2 3.6-4 8-4Zm0 2
            c-3.7 0-6 .7-6 2s2.3 2 6 2s6-.7 6-2s-2.3-2-6-2Zm0 6c-3 0-5.3-.6-6-1.5V12
            c.7.9 3 1.5 6 1.5s5.3-.6 6-1.5v2.5c-.7.9-3 1.5-6 1.5Zm0 6c-3 0-5.3-.6-6-1.5
            V18c.7.9 3 1.5 6 1.5s5.3-.6 6-1.5v-2.5c-.7.9-3 1.5-6 1.5Z"
          />
        </svg>
      );
    case "redis":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.7 4 6.3v11.4l8 3.6l8-3.6V6.3l-8-3.6Zm0 2.1 5.7 2.6L12 10L6.3
            7.4L12 4.8Zm-6 4.7L12 12.1l6-2.6v6.9l-6 2.7l-6-2.7V9.5Zm4.4 1.2h3.2v1.8h-3.2
            v-1.8Zm0 3.1h3.2v1.8h-3.2v-1.8Z"
          />
        </svg>
      );
    case "typescript":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          {/* Blocky TS (single-color, matches your style) */}
          {/* T */}
          <path fill="currentColor" d="M4 5h8v2H9v12H7V7H4V5Z" />
          {/* S (made from rectangles for a clean mono icon) */}
          <path
            fill="currentColor"
            d="M13 5h7v2h-5v3h5v2h-5v3h5v2h-7v-5h5V10h-5V5Z"
          />
        </svg>
      );

    case "rails":
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          {/* Ruby gem (Rails uses Ruby icon as requested) */}
          <path
            fill="currentColor"
            d="M12 2.6l6.9 4.2 2 4.9-8.9 9.7L3.1 11.7l2-4.9L12 2.6Zm0 2.2L6.6 7.9 5.1 11.3 12 19l6.9-7.7-1.5-3.4L12 4.8Z"
          />
          {/* Facet lines (stroke works fine with your currentColor setup) */}
          <path
            d="M6.6 7.9h10.8M5.1 11.3h13.8M12 4.8l3.4 6.5L12 19l-3.4-7.7L12 4.8Z"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="stackIcon" aria-hidden="true">
          <path fill="currentColor" d="M12 2l9 5v10l-9 5-9-5V7l9-5Zm0 2.2L5 7v10l7 3.8 7-3.8V7l-7-2.8Z" />
        </svg>
      );
  }
}

// ---------- components ----------
function FeatureCard({ f }) {
  const ref = useRef(null);
  useTilt(ref, 12);

  return (
    <article ref={ref} className={cx("featureCard", f.tone, "tiltCard")} data-reveal>
      <div className="featureText">
        <div className="featureTopRow">
          <div className={cx("badge", f.badgeTone)}>{f.badge}</div>
          <div className="featurePulse" aria-hidden="true" />
        </div>

        <h3 className="featureTitle">{f.title}</h3>
        <p className="featureDesc">{f.desc}</p>

        <ul className="featureList">
          {f.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>

        <div className="featureMiniCtas">
          <button className="miniBtn" onClick={() => scrollToId("infra")}>
            See architecture
          </button>
          <button className="miniBtn ghost" onClick={() => scrollToId("stack")}>
            Stack
          </button>
        </div>
      </div>

      <div className="featureMedia">
        <div className="mediaFrame">
          <div className="scanlines" aria-hidden="true" />
          <Media src={f.media} alt={`${f.title} demo`} />
          <div className="mediaGlow" aria-hidden="true" />
        </div>
        <div className="mediaHint">
          Quick feature demo
        </div>
      </div>
    </article>
  );
}

function App() {
  useScrollReveal();
  useMouseGlow();
  const progress = useScrollProgress();

  const DRAWIO_EMBED_URL = ""; // optional
  const INFRA_IMAGE_SRC = "./media/POSAI-Infras.drawio.svg";

  const FEATURES = useMemo(
    () => [
        {
        badge: "SERVING",
        badgeTone: "bA",
        title: "Shopify POS Extension",
        desc:
          "A POS UI Extension, where cashiers see AI-powered upsell recommendations with just one click.",
        bullets: ["Built with Polaris UI Components", "Add item to the cart with just one button", "Send analytics to analytics servie"],
        media: "./media/POS-Recommend2.gif",
        tone: "toneA",
      },
      {
        badge: "SERVING",
        badgeTone: "bA",
        title: "Admin Analytics Dashboard",
        desc:
          "Details in depth analytics dashboard for shop owners to track app's upsell performance and outcomes.",
        bullets: ["Built with Polaris UI Components", "Charts and graphs", "Real-time analytics"],
        media: "./media/POS-analytics.gif",
        tone: "toneA",
      },
      {
        badge: "SERVING",
        badgeTone: "bA",
        title: "Checkout Session UI Extension",
        desc:
          "A small UI Extension for Shopify Checkout, where customers see AI-powered upsell recommendations during checkout.",
        bullets: ["Automatically fetch recommended products", "Single click add to cart"],
        media: "./media/POS-checkout.gif",
        tone: "toneA",
      },
      {
        badge: "SERVING",
        badgeTone: "bA",
        title: "Store product page - Frequently Bought Together section",
        desc:
          "A section on the product page, where customers see AI-powered upsell recommendations based on the product they are viewing.",
        bullets: ["Automatically fetch recommended products", "Single click add to cart"],
        media: "./media/POS-frequently.gif",
        tone: "toneA",
      },
      {
        badge: "TRAINING",
        badgeTone: "bB",
        title: "Offline Training + Auto Metric Selection",
        desc:
          "Build item–item signals from historical orders and auto-select the best metric via offline evaluation.",
        bullets: ["Basket construction from orders", "Co-occurrence + similarity scoring", "Offline eval for metric choice"],
        media: "./media/POS-code.gif",
        tone: "toneB",
      },
      {
        badge: "INGESTION",
        badgeTone: "bC",
        title: "Shopify Ingestion Pipeline",
        desc:
          "Ingest products + orders, normalize variants, and keep data fresh for re-training and serving.",
        bullets: ["Shopify Admin API ingestion", "Idempotent ETL (safe re-runs)", "Prisma + Postgres storage"],
        media: "./media/POS-code.gif",
        tone: "toneC",
      }
    ],
    []
  );

  const STACK = useMemo(
    () => [
      { name: "TypeScript", icon: "typescript", note: "Recommender Backend Language", glow: "g1" },
      { name: "Node.js", icon: "node", note: "Backend runtime", glow: "g2" },
      { name: "Ruby on Rails", icon: "rails", note: "Analytics Service Framework", glow: "g3" },
      { name: "React", icon: "react", note: "Landing + demos", glow: "g4" },
      { name: "PostgreSQL", icon: "postgres", note: "Core store", glow: "g5" },
      { name: "Prisma", icon: "prisma", note: "ORM + migrations", glow: "g6" },
      { name: "Docker", icon: "docker", note: "Containerization", glow: "g7" },
      { name: "AWS", icon: "aws", note: "Cloud hosting", glow: "g8" },
      { name: "ECS/Fargate", icon: "ecs", note: "Orchestration", glow: "g9" },
      { name: "RDS", icon: "rds", note: "Managed DB", glow: "g1" },
      { name: "Redis", icon: "redis", note: "Cache", glow: "g2" },
    ],
    []
  );

  return (
    <div className="page">
      <div className="progressBar" style={{ transform: `scaleX(${progress})` }} />

      {/* Cursor glow */}
      <div className="cursorGlow" aria-hidden="true" />

      {/* animated background */}
      <div className="bg" aria-hidden="true">
        <div className="aurora a1" />
        <div className="aurora a2" />
        <div className="aurora a3" />
        <div className="particles" />
        <div className="noise" />
        <div className="gridOverlay" />
        <div className="vignette" />
      </div>

      <header className="nav">
        <div className="navInner">
          <div className="brand" onClick={() => scrollToId("top")} role="button" tabIndex={0}>
            <span className="brandMark">
              <span className="brandPulse" />
              ◆
            </span>
            <span className="brandName">POSAI</span>
            <span className="brandTag">AI Upsell Recommender</span>
          </div>

          <nav className="navLinks" aria-label="Primary">
            <button className="navLink" onClick={() => scrollToId("features")}>Features</button>
            <button className="navLink" onClick={() => scrollToId("stack")}>Tech Stack</button>
            <button className="navLink" onClick={() => scrollToId("infra")}>Infrastructure</button>
          </nav>

          <div className="navCtas">
            <button className="btn btnGhost" onClick={() => scrollToId("infra")}>View Architecture</button>
            <button className="btn btnPrimary" onClick={() => scrollToId("features")}>See Features</button>
          </div>
        </div>
      </header>

      <main id="top" className="container">
        <section className="hero" data-reveal>
          <div className="heroLeft">
            <div className="pill">
              <span className="dot" />
              <span>In-store upsells, powered by item–item learning</span>
              <span className="pillSpark" aria-hidden="true" />
            </div>

            <h1 className="heroTitle">
              Make POS upsells feel{" "}
              <span className="gradText">instant</span>,{" "}
              <span className="gradText2">smart</span>, and{" "}
              <span className="gradText3">dangerously relevant</span>.
            </h1>

            <p className="heroSub">
              POSAI ingests Shopify orders, learns item–item relationships, auto-tunes scoring,
              and serves top-K upsells with a clean API and deployable infrastructure.
            </p>

            <div className="heroCtas">
              <button className="btn btnPrimary" onClick={() => scrollToId("features")}>
                Explore Features
              </button>
              <button className="btn btnGhost" onClick={() => scrollToId("stack")}>
                Tech Stack
              </button>
            </div>

            <div className="heroStats">
              <div className="statCard s1">
                <div className="statTop">API Latency</div>
                <div className="statMain">&lt; 200ms*</div>
                <div className="statBottom">Fast response time</div>
              </div>
              <div className="statCard s2">
                <div className="statTop">Model</div>
                <div className="statMain">Item–item CF</div>
                <div className="statBottom">Co-occurrence + similarity</div>
              </div>
              <div className="statCard s3">
                <div className="statTop">Deploy</div>
                <div className="statMain">Containers on AWS</div>
                <div className="statBottom">Distributed Architecture</div>
              </div>
            </div>
          </div>

          <div className="heroRight" aria-hidden="true">
            <div className="heroOrbital">
              <span className="orb o1" />
              <span className="orb o2" />
              <span className="orb o3" />
              <span className="orb o4" />
            </div>

            <div className="heroCard tiltCard" style={{ "--rx": "0deg", "--ry": "0deg" }}>
              <div className="heroCardHeader">
                <span className="chip chipA">POST</span>
                <span className="mono">/api/recommendations</span>
              </div>

              <div className="codeBlock">
                <pre className="mono">{`{
  "cartVariantIds": [
    "46812313026714",
    "46812313059482"
  ]
}`}</pre>
              </div>

              <div className="heroCardFooter">
                <span className="chip chipB">200 OK</span>
                <span className="mono dim">topK=6 · metric=auto</span>
              </div>

              <div className="cardShine" aria-hidden="true" />
              <div className="cardBorder" aria-hidden="true" />
            </div>

            <div className="glowRing" />
          </div>
        </section>

        <section id="features" className="section">
          <div className="sectionHead" data-reveal>
            <div className="kicker">Developer: Jack Do <a
              className="navIconLink"
              href="https://github.com/JackDOx/POSAI-backend-recommender"
              target="_blank"
              rel="noreferrer"
              aria-label="Open GitHub repo"
              title="GitHub"
            >
              <img className="navIcon" src="./icons/github-logo.png" alt="GitHub" />
            </a></div>
            <h2 className="sectionTitle">Features</h2>
            <p className="sectionSub">
              Shopify's built in Recommender System (Search and Discovery app) only provides basic product recommendations and a lot of recommendations don't even seem relevant at all.

            </p>
            <p className="sectionSub">
              POSAI goes beyond that with AI-powered item–item learning and smart upsell placement at <span className="mono">MULTIPLE</span> customer touchpoints: in-store POS, checkout, and product pages.
            </p>
          </div>

          <div className="featureGrid">
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} f={f} />
            ))}
          </div>
        </section>

        <section id="stack" className="section">
          <div className="sectionHead" data-reveal>
            <div className="kicker">How it’s built</div>
            <h2 className="sectionTitle">Tech Stack</h2>
            <p className="sectionSub">
              Real tools, not buzzwords. Production-minded, demo-friendly.
            </p>
          </div>

          <div className="stackGrid" data-reveal>
            {STACK.map((s) => (
              <div key={s.name} className={cx("stackCard", "tiltCard")} style={{ "--rx": "0deg", "--ry": "0deg" }}>
                <div className={cx("stackIconWrap", s.glow)}>
                  <Icon name={s.icon} />
                  <div className="stackIconGlow" aria-hidden="true" />
                </div>
                <div className="stackMeta">
                  <div className="stackName">{s.name}</div>
                  <div className="stackNote">{s.note}</div>
                </div>
                <div className="stackSpark" aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>

        <section id="infra" className="section">
          <div className="sectionHead" data-reveal>
            <div className="kicker">How it runs</div>
            <h2 className="sectionTitle">Infrastructure</h2>
            <p className="sectionSub">
              All the services are hosted on AWS cloud in a distributed architecture.
            </p>
          </div>

          <div className="infraGrid">
            <div className="infraText" data-reveal>
              <div className="callout neon">
                <div className="calloutTitle">Diagram checklist</div>
                <ul className="calloutList">
                  <li>Shopify Admin API → ingestion → Postgres</li>
                  <li>Training job → similarity table/artifacts</li>
                  <li>Serving API → /recommendations</li>
                  <li>Logs + evaluation events</li>
                </ul>
              </div>

              <div className="callout subtle">
                <div className="calloutTitle">Pro tip</div>
                <p className="calloutP">
                  Export Draw.io as <span className="mono">SVG</span>. It stays crisp and looks premium on dark backgrounds.
                </p>
              </div>

              <button className="btn btnGhost" onClick={() => window.open(INFRA_IMAGE_SRC, "_blank")}>
                Open diagram
              </button>
            </div>

            <div className="infraDiagram" data-reveal>
              <div className="diagramFrame">
                <div className="diagramOverlays" aria-hidden="true">
                  <div className="diagramScan" />
                  <div className="diagramGlow" />
                </div>

                {DRAWIO_EMBED_URL ? (
                  <iframe className="diagramIframe" src={DRAWIO_EMBED_URL} title="POSAI Infra (Draw.io)" loading="lazy" />
                ) : (
                  <img className="diagramImg" src={INFRA_IMAGE_SRC} alt="POSAI infrastructure diagram" loading="lazy" />
                )}
              </div>

              <div className="diagramHint">
                Source: <span className="mono">{DRAWIO_EMBED_URL ? "Draw.io embed" : INFRA_IMAGE_SRC}</span>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer" data-reveal>
          <div className="footerInner">
            <div className="footerLeft">
              <div className="brand small">
                <span className="brandMark">◆</span>
                <span className="brandName">POSAI</span>
              </div>
              <div className="footerText">
                This is the project <span className="mono">demo</span> landing page. Real project can be installed via Shopify App Store.
              </div>
            </div>
            <button className="btn btnPrimary" onClick={() => scrollToId("top")}>
              Back to top
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
