const {
  useEffect,
  useMemo,
  useRef,
  useState
} = React;

// ---------- utils ----------
function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add("is-visible")), {
      threshold: 0.12
    });
    els.forEach(el => io.observe(el));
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
    window.addEventListener("scroll", onScroll, {
      passive: true
    });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return p;
}

// Mouse glow + global CSS vars
function useMouseGlow() {
  useEffect(() => {
    const onMove = e => {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", onMove, {
      passive: true
    });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
}

// Card tilt effect (smooth + light)
function useTilt(ref, strength = 10) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onMove = e => {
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
function Media({
  src,
  alt
}) {
  const isVideo = /\.(mp4|webm|ogg)$/i.test(src);
  if (isVideo) {
    return /*#__PURE__*/React.createElement("video", {
      className: "media",
      src: src,
      autoPlay: true,
      muted: true,
      loop: true,
      playsInline: true,
      preload: "metadata",
      "aria-label": alt
    });
  }
  return /*#__PURE__*/React.createElement("img", {
    className: "media",
    src: src,
    alt: alt,
    loading: "lazy"
  });
}

// ---------- icons (inline svgs) ----------
function Icon({
  name
}) {
  switch (name) {
    case "react":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 10.2a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 0 0 0-3.6Zm8.4 1.8c0-1.3-1.7-2.4-4.1-3\r c.6-2.3.4-4.3-.8-5c-1.1-.7-2.9.1-4.7 1.8c-1.8-1.7-3.6-2.5-4.7-1.8\r c-1.2.7-1.4 2.7-.8 5C3.2 9.6 1.5 10.7 1.5 12s1.7 2.4 4.1 3\r c-.6 2.3-.4 4.3.8 5c1.1.7 2.9-.1 4.7-1.8c1.8 1.7 3.6 2.5 4.7 1.8\r c1.2-.7 1.4-2.7.8-5c2.4-.6 4.1-1.7 4.1-3Zm-8.4-5.1c1.3 1.3 2.5 2.9 3.3 4.6\r c-1.1.3-2.2.5-3.3.5s-2.2-.2-3.3-.5c.8-1.7 2-3.3 3.3-4.6ZM6.2 6.2\r c.5-.3 1.8.3 3 1.4c-1 1.1-2 2.3-2.7 3.6c-1.6-.5-2.7-1.1-2.7-1.6\r c0-1.4.4-3 .4-3.4Zm-1.4 5.8c0-.5 1.1-1.1 2.7-1.6c.3 1 .5 2.1.5 3.6\r c0 1.4-.2 2.6-.5 3.6c-1.6-.5-2.7-1.1-2.7-1.6Zm1.4 5.8c0-.4.2-1.9.2-3.4\r c.7 1.3 1.7 2.5 2.7 3.6c-1.2 1.1-2.5 1.7-3 1.4c-.1-.1-.1-.9.1-1.6ZM12 17.1\r c-1.3-1.3-2.5-2.9-3.3-4.6c1.1-.3 2.2-.5 3.3-.5s2.2.2 3.3.5\r c-.8 1.7-2 3.3-3.3 4.6Zm5.8.7c-.5.3-1.8-.3-3-1.4c1-1.1 2-2.3 2.7-3.6\r c1.6.5 2.7 1.1 2.7 1.6c0 1.4-.4 3-.4 3.4Zm-1-6.6c-.3-1-.5-2.1-.5-3.6\r c0-1.4.2-2.6.5-3.6c1.6.5 2.7 1.1 2.7 1.6s-1.1 1.1-2.7 1.6Zm1.2-5.9\r c.1-.6-.1-1.3-.1-1.5c.1-.1.3-.2.5-.2c.5 0 1.2.6 1.9 1.4\r c-.1.4-.2 2-.2 3.4c-.7-1.3-1.7-2.5-2.7-3.6c.3-.3.5-.5.6-.7Z"
      }));
    case "node":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 2.1 20.6 7v10L12 21.9 3.4 17V7L12 2.1Zm0 2.3L5.6 7.3v9.4L12 19.6l6.4-2.9V7.3L12 4.4Zm-2.4 4.7h3.2\r c2.2 0 3.8 1.5 3.8 3.6s-1.6 3.6-3.8 3.6H9.6v-1.8h3.2c1.1 0 2-.7 2-1.8\r s-.9-1.8-2-1.8H9.6V9.1Z"
      }));
    case "postgres":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 2.8c4.4 0 8 3.5 8 7.9v2.1c0 2-1.2 3.7-3 4.5c-.1 2.7-2.3 4.4-5 4.4\r c-2.8 0-4.9-1.7-5-4.4c-1.8-.8-3-2.5-3-4.5v-2.1c0-4.4 3.6-7.9 8-7.9Zm0 2.1\r c-3.2 0-5.9 2.6-5.9 5.8v2.1c0 1.2.6 2.2 1.6 2.8c.4-2.1 2.2-3.7 4.3-3.7\r c2.1 0 3.9 1.6 4.3 3.7c1-.6 1.6-1.6 1.6-2.8v-2.1c0-3.2-2.6-5.8-5.9-5.8Zm0 9.1\r c-1.7 0-3 1.4-3 3.1c0 1.7 1.3 3.4 3 3.4c1.7 0 3-1.7 3-3.4c0-1.7-1.3-3.1-3-3.1Z"
      }));
    case "prisma":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M6.2 20.8c-.9.3-1.7-.5-1.4-1.4L10.4 3.9c.3-.9 1.6-1 2-.1l6.8 14.9\r c.3.7-.1 1.5-.9 1.7L6.2 20.8Zm2.6-2.8l7.3-1.9L12 7.2L8.8 18Z"
      }));
    case "docker":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M9 7h2v2H9V7Zm3 0h2v2h-2V7Zm3 0h2v2h-2V7ZM6 10h2v2H6v-2Zm3 0h2v2H9v-2\r Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2Zm-2.3 8.6C9.9 19.6 6 17\r 6 13.5V13h14.7c.6 0 1.2-.1 1.8-.3c.4 1.4-.3 3-1.7 3.5c-.3.1-.6.2-.9.2\r c-.4 1.1-1.2 1.9-2.2 2.2Z"
      }));
    case "aws":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M7.2 16.2c-.7 0-1.2-.5-1.2-1.2c0-.5.3-.9.7-1.1c.2-2.9 2.6-5.2 5.6-5.2\r c2.8 0 5.1 2 5.6 4.7c1 .3 1.8 1.3 1.8 2.5c0 1.4-1.1 2.6-2.6 2.6H9\r c-1 0-1.8-.8-1.8-1.8v-.5Zm5-9.6c-2.2 0-4.2 1-5.6 2.6c.6-.2 1.2-.2 1.8-.2\r c.4-1.8 2-3.2 3.8-3.2c1.9 0 3.5 1.4 3.9 3.2c.6 0 1.2.1 1.8.2c-1.4-1.6-3.4-2.6-5.7-2.6Z"
      }));
    case "ecs":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M4 7.5 12 3l8 4.5V16.5L12 21l-8-4.5V7.5Zm2 .9v6l6 3.4v-6L6 8.4Zm14 0-6 3.4v6l6-3.4v-6ZM12 5.3\r 7.6 7.8 12 10.3l4.4-2.5L12 5.3Z"
      }));
    case "rds":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 3c4.4 0 8 1.8 8 4v10c0 2.2-3.6 4-8 4s-8-1.8-8-4V7c0-2.2 3.6-4 8-4Zm0 2\r c-3.7 0-6 .7-6 2s2.3 2 6 2s6-.7 6-2s-2.3-2-6-2Zm0 6c-3 0-5.3-.6-6-1.5V12\r c.7.9 3 1.5 6 1.5s5.3-.6 6-1.5v2.5c-.7.9-3 1.5-6 1.5Zm0 6c-3 0-5.3-.6-6-1.5\r V18c.7.9 3 1.5 6 1.5s5.3-.6 6-1.5v-2.5c-.7.9-3 1.5-6 1.5Z"
      }));
    case "redis":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 2.7 4 6.3v11.4l8 3.6l8-3.6V6.3l-8-3.6Zm0 2.1 5.7 2.6L12 10L6.3\r 7.4L12 4.8Zm-6 4.7L12 12.1l6-2.6v6.9l-6 2.7l-6-2.7V9.5Zm4.4 1.2h3.2v1.8h-3.2\r v-1.8Zm0 3.1h3.2v1.8h-3.2v-1.8Z"
      }));
    case "typescript":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M4 5h8v2H9v12H7V7H4V5Z"
      }), /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M13 5h7v2h-5v3h5v2h-5v3h5v2h-7v-5h5V10h-5V5Z"
      }));
    case "rails":
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 2.6l6.9 4.2 2 4.9-8.9 9.7L3.1 11.7l2-4.9L12 2.6Zm0 2.2L6.6 7.9 5.1 11.3 12 19l6.9-7.7-1.5-3.4L12 4.8Z"
      }), /*#__PURE__*/React.createElement("path", {
        d: "M6.6 7.9h10.8M5.1 11.3h13.8M12 4.8l3.4 6.5L12 19l-3.4-7.7L12 4.8Z",
        stroke: "currentColor",
        strokeWidth: "1.2",
        fill: "none",
        strokeLinejoin: "round",
        strokeLinecap: "round",
        opacity: "0.9"
      }));
    default:
      return /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        className: "stackIcon",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        fill: "currentColor",
        d: "M12 2l9 5v10l-9 5-9-5V7l9-5Zm0 2.2L5 7v10l7 3.8 7-3.8V7l-7-2.8Z"
      }));
  }
}

// ---------- components ----------
function FeatureCard({
  f
}) {
  const ref = useRef(null);
  useTilt(ref, 12);
  return /*#__PURE__*/React.createElement("article", {
    ref: ref,
    className: cx("featureCard", f.tone, "tiltCard"),
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "featureText"
  }, /*#__PURE__*/React.createElement("div", {
    className: "featureTopRow"
  }, /*#__PURE__*/React.createElement("div", {
    className: cx("badge", f.badgeTone)
  }, f.badge), /*#__PURE__*/React.createElement("div", {
    className: "featurePulse",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "featureTitle"
  }, f.title), /*#__PURE__*/React.createElement("p", {
    className: "featureDesc"
  }, f.desc), /*#__PURE__*/React.createElement("ul", {
    className: "featureList"
  }, f.bullets.map(b => /*#__PURE__*/React.createElement("li", {
    key: b
  }, b))), /*#__PURE__*/React.createElement("div", {
    className: "featureMiniCtas"
  }, /*#__PURE__*/React.createElement("button", {
    className: "miniBtn",
    onClick: () => scrollToId("infra")
  }, "See architecture"), /*#__PURE__*/React.createElement("button", {
    className: "miniBtn ghost",
    onClick: () => scrollToId("stack")
  }, "Stack"))), /*#__PURE__*/React.createElement("div", {
    className: "featureMedia"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mediaFrame"
  }, /*#__PURE__*/React.createElement("div", {
    className: "scanlines",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement(Media, {
    src: f.media,
    alt: `${f.title} demo`
  }), /*#__PURE__*/React.createElement("div", {
    className: "mediaGlow",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "mediaHint"
  }, "Quick feature demo")));
}
function App() {
  useScrollReveal();
  useMouseGlow();
  const progress = useScrollProgress();
  const DRAWIO_EMBED_URL = ""; // optional
  const INFRA_IMAGE_SRC = "./media/POSAI-Infras.drawio.svg";
  const FEATURES = useMemo(() => [{
    badge: "SERVING",
    badgeTone: "bA",
    title: "Shopify POS Extension",
    desc: "A POS UI Extension, where cashiers see AI-powered upsell recommendations with just one click.",
    bullets: ["Built with Polaris UI Components", "Add item to the cart with just one button", "Send analytics to analytics servie"],
    media: "./media/POS-Recommend2.gif",
    tone: "toneA"
  }, {
    badge: "SERVING",
    badgeTone: "bA",
    title: "Admin Analytics Dashboard",
    desc: "Details in depth analytics dashboard for shop owners to track app's upsell performance and outcomes.",
    bullets: ["Built with Polaris UI Components", "Charts and graphs", "Real-time analytics"],
    media: "./media/POS-analytics.gif",
    tone: "toneA"
  }, {
    badge: "SERVING",
    badgeTone: "bA",
    title: "Checkout Session UI Extension",
    desc: "A small UI Extension for Shopify Checkout, where customers see AI-powered upsell recommendations during checkout.",
    bullets: ["Automatically fetch recommended products", "Single click add to cart"],
    media: "./media/POS-checkout.gif",
    tone: "toneA"
  }, {
    badge: "SERVING",
    badgeTone: "bA",
    title: "Store product page - Frequently Bought Together section",
    desc: "A section on the product page, where customers see AI-powered upsell recommendations based on the product they are viewing.",
    bullets: ["Automatically fetch recommended products", "Single click add to cart"],
    media: "./media/POS-frequently.gif",
    tone: "toneA"
  }, {
    badge: "TRAINING",
    badgeTone: "bB",
    title: "Offline Training + Auto Metric Selection",
    desc: "Build item–item signals from historical orders and auto-select the best metric via offline evaluation.",
    bullets: ["Basket construction from orders", "Co-occurrence + similarity scoring", "Offline eval for metric choice"],
    media: "./media/POS-code.gif",
    tone: "toneB"
  }, {
    badge: "INGESTION",
    badgeTone: "bC",
    title: "Shopify Ingestion Pipeline",
    desc: "Ingest products + orders, normalize variants, and keep data fresh for re-training and serving.",
    bullets: ["Shopify Admin API ingestion", "Idempotent ETL (safe re-runs)", "Prisma + Postgres storage"],
    media: "./media/POS-code.gif",
    tone: "toneC"
  }], []);
  const STACK = useMemo(() => [{
    name: "TypeScript",
    icon: "typescript",
    note: "Recommender Backend Language",
    glow: "g1"
  }, {
    name: "Node.js",
    icon: "node",
    note: "Backend runtime",
    glow: "g2"
  }, {
    name: "Ruby on Rails",
    icon: "rails",
    note: "Analytics Service Framework",
    glow: "g3"
  }, {
    name: "React",
    icon: "react",
    note: "Landing + demos",
    glow: "g4"
  }, {
    name: "PostgreSQL",
    icon: "postgres",
    note: "Core store",
    glow: "g5"
  }, {
    name: "Prisma",
    icon: "prisma",
    note: "ORM + migrations",
    glow: "g6"
  }, {
    name: "Docker",
    icon: "docker",
    note: "Containerization",
    glow: "g7"
  }, {
    name: "AWS",
    icon: "aws",
    note: "Cloud hosting",
    glow: "g8"
  }, {
    name: "ECS/Fargate",
    icon: "ecs",
    note: "Orchestration",
    glow: "g9"
  }, {
    name: "RDS",
    icon: "rds",
    note: "Managed DB",
    glow: "g1"
  }, {
    name: "Redis",
    icon: "redis",
    note: "Cache",
    glow: "g2"
  }], []);
  return /*#__PURE__*/React.createElement("div", {
    className: "page"
  }, /*#__PURE__*/React.createElement("div", {
    className: "progressBar",
    style: {
      transform: `scaleX(${progress})`
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "cursorGlow",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "bg",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("div", {
    className: "aurora a1"
  }), /*#__PURE__*/React.createElement("div", {
    className: "aurora a2"
  }), /*#__PURE__*/React.createElement("div", {
    className: "aurora a3"
  }), /*#__PURE__*/React.createElement("div", {
    className: "particles"
  }), /*#__PURE__*/React.createElement("div", {
    className: "noise"
  }), /*#__PURE__*/React.createElement("div", {
    className: "gridOverlay"
  }), /*#__PURE__*/React.createElement("div", {
    className: "vignette"
  })), /*#__PURE__*/React.createElement("header", {
    className: "nav"
  }, /*#__PURE__*/React.createElement("div", {
    className: "navInner"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand",
    onClick: () => scrollToId("top"),
    role: "button",
    tabIndex: 0
  }, /*#__PURE__*/React.createElement("span", {
    className: "brandMark"
  }, /*#__PURE__*/React.createElement("span", {
    className: "brandPulse"
  }), "◆"), /*#__PURE__*/React.createElement("span", {
    className: "brandName"
  }, "POSAI"), /*#__PURE__*/React.createElement("span", {
    className: "brandTag"
  }, "AI Upsell Recommender")), /*#__PURE__*/React.createElement("nav", {
    className: "navLinks",
    "aria-label": "Primary"
  }, /*#__PURE__*/React.createElement("button", {
    className: "navLink",
    onClick: () => scrollToId("features")
  }, "Features"), /*#__PURE__*/React.createElement("button", {
    className: "navLink",
    onClick: () => scrollToId("stack")
  }, "Tech Stack"), /*#__PURE__*/React.createElement("button", {
    className: "navLink",
    onClick: () => scrollToId("infra")
  }, "Infrastructure")), /*#__PURE__*/React.createElement("div", {
    className: "navCtas"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btnGhost",
    onClick: () => scrollToId("infra")
  }, "View Architecture"), /*#__PURE__*/React.createElement("button", {
    className: "btn btnPrimary",
    onClick: () => scrollToId("features")
  }, "See Features")))), /*#__PURE__*/React.createElement("main", {
    id: "top",
    className: "container"
  }, /*#__PURE__*/React.createElement("section", {
    className: "hero",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "heroLeft"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pill"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), /*#__PURE__*/React.createElement("span", null, "In-store upsells, powered by item–item learning"), /*#__PURE__*/React.createElement("span", {
    className: "pillSpark",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("h1", {
    className: "heroTitle"
  }, "Make POS upsells feel", " ", /*#__PURE__*/React.createElement("span", {
    className: "gradText"
  }, "instant"), ",", " ", /*#__PURE__*/React.createElement("span", {
    className: "gradText2"
  }, "smart"), ", and", " ", /*#__PURE__*/React.createElement("span", {
    className: "gradText3"
  }, "dangerously relevant"), "."), /*#__PURE__*/React.createElement("p", {
    className: "heroSub"
  }, "POSAI ingests Shopify orders, learns item–item relationships, auto-tunes scoring, and serves top-K upsells with a clean API and deployable infrastructure."), /*#__PURE__*/React.createElement("div", {
    className: "heroCtas"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btnPrimary",
    onClick: () => scrollToId("features")
  }, "Explore Features"), /*#__PURE__*/React.createElement("button", {
    className: "btn btnGhost",
    onClick: () => scrollToId("stack")
  }, "Tech Stack")), /*#__PURE__*/React.createElement("div", {
    className: "heroStats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "statCard s1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "statTop"
  }, "API Latency"), /*#__PURE__*/React.createElement("div", {
    className: "statMain"
  }, "< 200ms*"), /*#__PURE__*/React.createElement("div", {
    className: "statBottom"
  }, "Fast response time")), /*#__PURE__*/React.createElement("div", {
    className: "statCard s2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "statTop"
  }, "Model"), /*#__PURE__*/React.createElement("div", {
    className: "statMain"
  }, "Item–item CF"), /*#__PURE__*/React.createElement("div", {
    className: "statBottom"
  }, "Co-occurrence + similarity")), /*#__PURE__*/React.createElement("div", {
    className: "statCard s3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "statTop"
  }, "Deploy"), /*#__PURE__*/React.createElement("div", {
    className: "statMain"
  }, "Containers on AWS"), /*#__PURE__*/React.createElement("div", {
    className: "statBottom"
  }, "Distributed Architecture")))), /*#__PURE__*/React.createElement("div", {
    className: "heroRight",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("div", {
    className: "heroOrbital"
  }, /*#__PURE__*/React.createElement("span", {
    className: "orb o1"
  }), /*#__PURE__*/React.createElement("span", {
    className: "orb o2"
  }), /*#__PURE__*/React.createElement("span", {
    className: "orb o3"
  }), /*#__PURE__*/React.createElement("span", {
    className: "orb o4"
  })), /*#__PURE__*/React.createElement("div", {
    className: "heroCard tiltCard",
    style: {
      "--rx": "0deg",
      "--ry": "0deg"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "heroCardHeader"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip chipA"
  }, "POST"), /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "/api/recommendations")), /*#__PURE__*/React.createElement("div", {
    className: "codeBlock"
  }, /*#__PURE__*/React.createElement("pre", {
    className: "mono"
  }, `{
  "cartVariantIds": [
    "46812313026714",
    "46812313059482"
  ]
}`)), /*#__PURE__*/React.createElement("div", {
    className: "heroCardFooter"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip chipB"
  }, "200 OK"), /*#__PURE__*/React.createElement("span", {
    className: "mono dim"
  }, "topK=6 · metric=auto")), /*#__PURE__*/React.createElement("div", {
    className: "cardShine",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "cardBorder",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "glowRing"
  }))), /*#__PURE__*/React.createElement("section", {
    id: "features",
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sectionHead",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "kicker"
  }, "Developer: Jack Do ", /*#__PURE__*/React.createElement("a", {
    className: "navIconLink",
    href: "https://github.com/JackDOx/POSAI-backend-recommender",
    target: "_blank",
    rel: "noreferrer",
    "aria-label": "Open GitHub repo",
    title: "GitHub"
  }, /*#__PURE__*/React.createElement("img", {
    className: "navIcon",
    src: "./icons/github-logo.png",
    alt: "GitHub"
  }))), /*#__PURE__*/React.createElement("h2", {
    className: "sectionTitle"
  }, "Features"), /*#__PURE__*/React.createElement("p", {
    className: "sectionSub"
  }, "Shopify's built in Recommender System (Search and Discovery app) only provides basic product recommendations and a lot of recommendations don't even seem relevant at all."), /*#__PURE__*/React.createElement("p", {
    className: "sectionSub"
  }, "POSAI goes beyond that with AI-powered item–item learning and smart upsell placement at ", /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "MULTIPLE"), " customer touchpoints: in-store POS, checkout, and product pages.")), /*#__PURE__*/React.createElement("div", {
    className: "featureGrid"
  }, FEATURES.map(f => /*#__PURE__*/React.createElement(FeatureCard, {
    key: f.title,
    f: f
  })))), /*#__PURE__*/React.createElement("section", {
    id: "stack",
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sectionHead",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "kicker"
  }, "How it’s built"), /*#__PURE__*/React.createElement("h2", {
    className: "sectionTitle"
  }, "Tech Stack"), /*#__PURE__*/React.createElement("p", {
    className: "sectionSub"
  }, "Real tools, not buzzwords. Production-minded, demo-friendly.")), /*#__PURE__*/React.createElement("div", {
    className: "stackGrid",
    "data-reveal": true
  }, STACK.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.name,
    className: cx("stackCard", "tiltCard"),
    style: {
      "--rx": "0deg",
      "--ry": "0deg"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: cx("stackIconWrap", s.glow)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: s.icon
  }), /*#__PURE__*/React.createElement("div", {
    className: "stackIconGlow",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "stackMeta"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stackName"
  }, s.name), /*#__PURE__*/React.createElement("div", {
    className: "stackNote"
  }, s.note)), /*#__PURE__*/React.createElement("div", {
    className: "stackSpark",
    "aria-hidden": "true"
  }))))), /*#__PURE__*/React.createElement("section", {
    id: "infra",
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sectionHead",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "kicker"
  }, "How it runs"), /*#__PURE__*/React.createElement("h2", {
    className: "sectionTitle"
  }, "Infrastructure"), /*#__PURE__*/React.createElement("p", {
    className: "sectionSub"
  }, "All the services are hosted on AWS cloud in a distributed architecture.")), /*#__PURE__*/React.createElement("div", {
    className: "infraGrid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "infraText",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "callout neon"
  }, /*#__PURE__*/React.createElement("div", {
    className: "calloutTitle"
  }, "Diagram checklist"), /*#__PURE__*/React.createElement("ul", {
    className: "calloutList"
  }, /*#__PURE__*/React.createElement("li", null, "Shopify Admin API → ingestion → Postgres"), /*#__PURE__*/React.createElement("li", null, "Training job → similarity table/artifacts"), /*#__PURE__*/React.createElement("li", null, "Serving API → /recommendations"), /*#__PURE__*/React.createElement("li", null, "Logs + evaluation events"))), /*#__PURE__*/React.createElement("div", {
    className: "callout subtle"
  }, /*#__PURE__*/React.createElement("div", {
    className: "calloutTitle"
  }, "Pro tip"), /*#__PURE__*/React.createElement("p", {
    className: "calloutP"
  }, "Export Draw.io as ", /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "SVG"), ". It stays crisp and looks premium on dark backgrounds.")), /*#__PURE__*/React.createElement("button", {
    className: "btn btnGhost",
    onClick: () => window.open(INFRA_IMAGE_SRC, "_blank")
  }, "Open diagram")), /*#__PURE__*/React.createElement("div", {
    className: "infraDiagram",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "diagramFrame"
  }, /*#__PURE__*/React.createElement("div", {
    className: "diagramOverlays",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("div", {
    className: "diagramScan"
  }), /*#__PURE__*/React.createElement("div", {
    className: "diagramGlow"
  })), DRAWIO_EMBED_URL ? /*#__PURE__*/React.createElement("iframe", {
    className: "diagramIframe",
    src: DRAWIO_EMBED_URL,
    title: "POSAI Infra (Draw.io)",
    loading: "lazy"
  }) : /*#__PURE__*/React.createElement("img", {
    className: "diagramImg",
    src: INFRA_IMAGE_SRC,
    alt: "POSAI infrastructure diagram",
    loading: "lazy"
  })), /*#__PURE__*/React.createElement("div", {
    className: "diagramHint"
  }, "Source: ", /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, DRAWIO_EMBED_URL ? "Draw.io embed" : INFRA_IMAGE_SRC))))), /*#__PURE__*/React.createElement("footer", {
    className: "footer",
    "data-reveal": true
  }, /*#__PURE__*/React.createElement("div", {
    className: "footerInner"
  }, /*#__PURE__*/React.createElement("div", {
    className: "footerLeft"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand small"
  }, /*#__PURE__*/React.createElement("span", {
    className: "brandMark"
  }, "◆"), /*#__PURE__*/React.createElement("span", {
    className: "brandName"
  }, "POSAI")), /*#__PURE__*/React.createElement("div", {
    className: "footerText"
  }, "This is the project ", /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "demo"), " landing page. Real project can be installed via Shopify App Store.")), /*#__PURE__*/React.createElement("button", {
    className: "btn btnPrimary",
    onClick: () => scrollToId("top")
  }, "Back to top")))));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
