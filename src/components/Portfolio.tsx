"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import * as THREE from "three";
import ContactForm from "./ContactForm";
import RibbonCursor from "./RibbonCursor";
import ThemeToggle from "./ThemeToggle";
import { Component as Loader } from "@/components/ui/loader-3";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const CURRENTLY_STATES = [
  "shipping LLM apps",
  "deploying RAG systems",
  "building AI agents",
  "automating workflows",
];

export default function Portfolio() {
  useEffect(() => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // ===== Page loader fade-out =====
    // 3s cube cycle + 2.5s name-rise delay → 4.1s for name to bloom →
    // hold ~0.8s on the name → fade 0.8s.
    (function pageLoader() {
      const loader = document.getElementById("pageLoader");
      if (!loader) return;
      document.body.classList.add("loading");
      const hide = () => {
        const minShow = REDUCED ? 200 : 4900;
        setTimeout(() => {
          loader.classList.add("done");
          document.body.classList.remove("loading");
          setTimeout(() => loader.remove(), 800);
        }, minShow);
      };
      if (document.readyState === "complete") hide();
      else window.addEventListener("load", hide);
    })();

    // ===== Lenis smooth scroll =====
    (function initLenis() {
      if (REDUCED) return;
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      function raf(time: number) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
      window.__lenis = lenis;
    })();

    // Cursor is rendered by <RibbonCursor /> (OGL spring-ribbon ported from
    // github.com/Aditya00-git/portfolio1). No JS hook here.

    // ===== Magnetic buttons =====
    (function magnetic() {
      if (!FINE_POINTER || REDUCED) return;
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
        const strength = 0.3;
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - (r.left + r.width / 2)) * strength;
          const y = (e.clientY - (r.top + r.height / 2)) * strength;
          btn.style.transform = `translate(${x}px, ${y}px)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      });
    })();

    // ===== Hero cursor spotlight =====
    (function heroSpotlight() {
      if (!FINE_POINTER || REDUCED) return;
      const hero = document.getElementById("hero");
      if (!hero) return;
      hero.addEventListener(
        "mousemove",
        (e) => {
          const r = hero.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 100;
          const y = ((e.clientY - r.top) / r.height) * 100;
          hero.style.setProperty("--mx", x + "%");
          hero.style.setProperty("--my", y + "%");
        },
        { passive: true }
      );
    })();

    // ===== Card cursor-follow spotlight =====
    (function cardSpotlight() {
      if (!FINE_POINTER || REDUCED) return;
      document.querySelectorAll<HTMLElement>(".skill-card, .project-card, .note-card").forEach((card) => {
        card.addEventListener(
          "mousemove",
          (e) => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 100;
            const y = ((e.clientY - r.top) / r.height) * 100;
            card.style.setProperty("--mx", x + "%");
            card.style.setProperty("--my", y + "%");
          },
          { passive: true }
        );
      });
    })();

    // ===== Subtle 3D tilt on project + skill cards =====
    (function cardTilt() {
      if (!FINE_POINTER || REDUCED) return;
      const setup = (cards: NodeListOf<HTMLElement>, max: number) => {
        cards.forEach((card) => {
          card.addEventListener("mousemove", (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            card.style.transform = `perspective(1200px) rotateX(${(-py * max).toFixed(
              2
            )}deg) rotateY(${(px * max).toFixed(2)}deg)`;
          });
          card.addEventListener("mouseleave", () => {
            card.style.transform = "";
          });
        });
      };
      setup(document.querySelectorAll<HTMLElement>(".project-card"), 2.0);
      setup(document.querySelectorAll<HTMLElement>(".skill-card"), 1.5);
    })();

    // ===== Hero headline mask-reveal trigger =====
    (function heroMaskReveal() {
      const h = document.querySelector(".hero-headline");
      if (!h) return;
      setTimeout(() => h.classList.add("in"), 80);
    })();

    // ===== Scroll progress bar =====
    (function scrollProgress() {
      const bar = document.getElementById("progBar");
      if (!bar) return;
      const update = () => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
        bar.style.width = (p * 100).toFixed(2) + "%";
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    })();

    // ===== Hero floating particles =====
    (function particles() {
      const wrap = document.getElementById("heroParticles");
      if (!wrap || REDUCED) return;
      const COUNT = 28;
      const tints = ["", "violet", "cyan", "coral", "", "", "", ""];
      for (let i = 0; i < COUNT; i++) {
        const p = document.createElement("i");
        p.className = tints[i % tints.length];
        const left = Math.random() * 100;
        const drift = Math.random() * 80 - 40;
        const dur = 14 + Math.random() * 18;
        const delay = -Math.random() * dur;
        const size = 1 + Math.random() * 2.5;
        p.style.left = left + "%";
        p.style.width = size + "px";
        p.style.height = size + "px";
        p.style.setProperty("--dx", drift + "px");
        p.style.animationDuration = dur + "s";
        p.style.animationDelay = delay + "s";
        wrap.appendChild(p);
      }
    })();

    // ===== Hero headline parallax on scroll =====
    (function headlineParallax() {
      if (REDUCED) return;
      const hero = document.getElementById("hero");
      if (!hero) return;
      let ticking = false;
      function update() {
        const y = window.scrollY;
        const h = window.innerHeight;
        if (y > h * 1.2) {
          ticking = false;
          return;
        }
        hero!.style.setProperty("--py", -y * 0.18 + "px");
        hero!.style.setProperty("--py-soft", -y * 0.1 + "px");
        ticking = false;
      }
      window.addEventListener(
        "scroll",
        () => {
          if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
          }
        },
        { passive: true }
      );
      update();
    })();

    // ===== Auto-cycling "currently" text — TEXT SCRAMBLE effect =====
    (function currentlyCycle() {
      const el = document.getElementById("currentlyCycle");
      if (!el || REDUCED) return;
      const states = CURRENTLY_STATES;

      const chars = "!<>-_\\/[]{}—=+*^?#________";
      const scramble = (finalText: string, duration = 750) => {
        const len = Math.max(finalText.length, el.textContent?.length ?? 0);
        const frames = 28;
        let frame = 0;
        const intv = setInterval(() => {
          const progress = frame / frames;
          let out = "";
          for (let i = 0; i < len; i++) {
            const c = finalText[i] || "";
            if (i < progress * len) {
              out += c;
            } else if (c === " ") {
              out += " ";
            } else {
              out += chars[Math.floor(Math.random() * chars.length)];
            }
          }
          el.textContent = out;
          frame++;
          if (frame > frames) {
            clearInterval(intv);
            el.textContent = finalText;
          }
        }, duration / frames);
      };

      let i = 0;
      setInterval(() => {
        i = (i + 1) % states.length;
        scramble(states[i], 700);
      }, 3800);
    })();

    // ===== Skill chip stagger setup =====
    (function chipStagger() {
      const bento = document.querySelector(".bento");
      if (!bento) return;
      bento.querySelectorAll<HTMLElement>(".chip").forEach((chip, i) => {
        chip.style.setProperty("--i", String(i));
      });
      if (!("IntersectionObserver" in window)) {
        bento.classList.add("in");
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.18 }
      );
      io.observe(bento);
    })();

    // ===== WebGL hero shader — DISABLED so hero shows only CSS radial-gradient + dot field =====
    const ENABLE_HERO_WEBGL = false;
    (function heroWebGL() {
      if (!ENABLE_HERO_WEBGL) return;
      if (REDUCED) return;
      const canvas = document.getElementById("hero-webgl") as HTMLCanvasElement | null;
      const hero = document.getElementById("hero");
      if (!canvas || !hero) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
      } catch (e) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const mouse = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4 };
      hero.addEventListener(
        "mousemove",
        (e) => {
          const r = hero.getBoundingClientRect();
          mouse.tx = (e.clientX - r.left) / r.width;
          mouse.ty = (e.clientY - r.top) / r.height;
        },
        { passive: true }
      );

      const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }`;
      const FRAG = `
        precision highp float;
        varying vec2 vUv;
        uniform float u_time;
        uniform vec2 u_mouse;
        uniform vec2 u_res;

        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p); vec2 f = fract(p);
          float a = hash(i), b = hash(i + vec2(1.0,0.0));
          float c = hash(i + vec2(0.0,1.0)), d = hash(i + vec2(1.0,1.0));
          vec2 u = f*f*(3.0 - 2.0*f);
          return mix(a, b, u.x) + (c - a)*u.y*(1.0 - u.x) + (d - b)*u.x*u.y;
        }
        float fbm(vec2 p){
          float v = 0.0; float a = 0.55;
          for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
          return v;
        }

        void main(){
          vec2 uv = vUv;
          float aspect = u_res.x / u_res.y;
          vec2 p = uv; p.x *= aspect;

          vec2 q = vec2(fbm(p * 1.2 + u_time * 0.020),
                        fbm(p * 1.2 - u_time * 0.018 + 5.4));
          float f = fbm(p * 1.5 + q * 1.3);

          vec2 m = u_mouse; m.x *= aspect;
          float bM = smoothstep(0.55, 0.0, distance(p, m));

          vec2 c1 = vec2((0.22 + sin(u_time*0.09)*0.07) * aspect, 0.28 + cos(u_time*0.11)*0.06);
          vec2 c2 = vec2((0.82 + cos(u_time*0.07)*0.06) * aspect, 0.72 + sin(u_time*0.10)*0.05);
          vec2 c3 = vec2((0.50 + sin(u_time*0.05)*0.10) * aspect, 0.50 + cos(u_time*0.08)*0.08);
          float b1 = smoothstep(0.70, 0.05, distance(p, c1));
          float b2 = smoothstep(0.75, 0.05, distance(p, c2));
          float b3 = smoothstep(0.60, 0.05, distance(p, c3));

          vec3 ink    = vec3(0.106, 0.106, 0.145);
          vec3 deep   = vec3(0.075, 0.090, 0.180);
          vec3 blue   = vec3(0.357, 0.659, 1.000);
          vec3 violet = vec3(0.722, 0.580, 1.000);
          vec3 cyan   = vec3(0.490, 0.827, 0.988);
          vec3 coral  = vec3(1.000, 0.545, 0.416);

          vec3 col = mix(ink, deep, f * 0.85);
          col = mix(col, blue,   b1 * 0.42);
          col = mix(col, violet, b2 * 0.34);
          col = mix(col, cyan,   b3 * 0.22 * f);
          col = mix(col, coral,  pow(bM, 2.2) * 0.18);
          col = mix(col, blue,   bM * 0.15);

          float vig = smoothstep(1.30, 0.30, distance(uv, vec2(0.5, 0.42)));
          col *= mix(0.45, 1.0, vig);

          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          u_time: { value: 0 },
          u_mouse: { value: new THREE.Vector2(0.5, 0.4) },
          u_res: { value: new THREE.Vector2(1, 1) },
        },
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      scene.add(mesh);

      function resize() {
        const r = hero!.getBoundingClientRect();
        renderer.setSize(r.width, r.height, false);
        mat.uniforms.u_res.value.set(r.width, r.height);
      }
      window.addEventListener("resize", resize);
      resize();

      const clock = new THREE.Clock();
      function tick() {
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        mat.uniforms.u_mouse.value.set(mouse.x, 1.0 - mouse.y);
        mat.uniforms.u_time.value = clock.getElapsedTime();
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(() => {
        canvas.classList.add("ready");
        tick();
      });
    })();

    // ===== Velocity-reactive marquee (also slows on hover) =====
    (function marquee() {
      const track = document.getElementById("marqueeTrack");
      const wrap = document.querySelector(".marquee");
      if (!track) return;
      track.innerHTML = track.innerHTML + track.innerHTML;
      let x = 0;
      const baseDefault = REDUCED ? 0 : 0.6;
      let baseTarget = baseDefault;
      let baseCurrent = baseDefault;
      let boost = 0;
      if (window.__lenis) {
        window.__lenis.on("scroll", ({ velocity }: { velocity: number }) => {
          if (!REDUCED) boost = velocity * 0.05;
        });
      }
      if (wrap && !REDUCED) {
        wrap.addEventListener("mouseenter", () => {
          baseTarget = 0.05;
        });
        wrap.addEventListener("mouseleave", () => {
          baseTarget = baseDefault;
        });
      }
      function tick() {
        baseCurrent += (baseTarget - baseCurrent) * 0.08;
        x -= baseCurrent + boost;
        boost *= 0.92;
        const half = track!.scrollWidth / 2;
        if (-x >= half) x += half;
        track!.style.transform = `translate3d(${x}px, 0, 0)`;
        requestAnimationFrame(tick);
      }
      tick();
    })();

    // ===== Number counters =====
    (function counters() {
      const targets = document.querySelectorAll<HTMLElement>("[data-count]");
      if (!targets.length || !("IntersectionObserver" in window)) return;
      const ease = (t: number) => 1 - Math.pow(1 - t, 3);
      const animate = (el: HTMLElement) => {
        const end = parseInt(el.getAttribute("data-count") || "0", 10);
        const start = 0;
        const dur = 1500;
        const t0 = performance.now();
        function step(now: number) {
          const p = Math.min(1, (now - t0) / dur);
          const v = Math.round(start + (end - start) * ease(p));
          el.textContent = v.toLocaleString();
          if (p < 1) {
            requestAnimationFrame(step);
          } else {
            const item = el.closest(".stat-item");
            if (item) {
              item.classList.add("pulse-done");
              setTimeout(() => item.classList.remove("pulse-done"), 800);
            }
          }
        }
        requestAnimationFrame(step);
      };
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            animate(e.target as HTMLElement);
            io.unobserve(e.target);
          });
        },
        { threshold: 0.4 }
      );
      targets.forEach((t) => io.observe(t));
    })();

    // ===== Word-stagger reveal on section titles =====
    (function wordStagger() {
      document.querySelectorAll(".sec-title").forEach((title) => {
        const wrap = (text: string, startIdx: number) => {
          const frag = document.createDocumentFragment();
          const words = text.split(/(\s+)/);
          let i = startIdx;
          words.forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) {
              frag.appendChild(document.createTextNode(w));
              return;
            }
            const outer = document.createElement("span");
            outer.className = "ws";
            outer.style.setProperty("--i", String(i++));
            const inner = document.createElement("span");
            inner.textContent = w;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          return { frag, next: i };
        };
        let idx = 0;
        const walk = (node: Node) => {
          Array.from(node.childNodes).forEach((c) => {
            if (c.nodeType === Node.TEXT_NODE) {
              const { frag, next } = wrap(c.nodeValue || "", idx);
              idx = next;
              c.parentNode!.replaceChild(frag, c);
            } else if (c.nodeType === Node.ELEMENT_NODE) {
              const el = c as HTMLElement;
              // Don't recurse into already-wrapped nodes or into the italic
              // accent — its shimmer/gradient text conflicts with the
              // overflow-hidden ws wrappers and leaves a gap.
              if (
                el.classList.contains("ws") ||
                el.classList.contains("h-italic") ||
                el.classList.contains("ital")
              ) {
                return;
              }
              walk(el);
            }
          });
        };
        walk(title);
      });
    })();

    // ===== ASCII dot noise field (hero) =====
    (function buildDots() {
      const svg = document.getElementById("hero-dots");
      if (!svg) return;
      const cols = 80,
        rows = 38;
      const W = 1600,
        H = 760;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      let html = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const noise = ((r * 7 + c * 13) % 17) / 17;
          const dc = Math.sqrt(
            Math.pow(c / cols - 0.78, 2) + Math.pow(r / rows - 0.15, 2)
          );
          if (noise > 0.56 && dc > 0.16) {
            const isAccent = (r + c) % 31 === 0;
            const cx = (c + 0.5) * (W / cols);
            const cy = (r + 0.5) * (H / rows);
            html += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.5" fill="${
              isAccent ? "#5BA8FF" : "currentColor"
            }"/>`;
          }
        }
      }
      svg.innerHTML = html;
    })();

    // ===== Mouse parallax on hero dots =====
    (function () {
      const dots = document.getElementById("hero-dots");
      const hero = document.getElementById("hero");
      if (!dots || !hero) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let rafId: number | null = null;
      hero.addEventListener("mousemove", (e) => {
        const rect = hero.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          dots.style.transform = `translate(${-x * 14}px, ${-y * 10}px)`;
        });
      });
      hero.addEventListener("mouseleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        dots.style.transform = "translate(0, 0)";
      });
    })();

    // ===== Nav scroll-shrink =====
    (function () {
      const nav = document.getElementById("nav");
      if (!nav) return;
      const onScroll = () => {
        if (window.scrollY > 24) nav.classList.add("scrolled");
        else nav.classList.remove("scrolled");
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    })();

    // ===== Reveal-on-scroll with stagger =====
    (function () {
      const els = document.querySelectorAll(".reveal");
      if (!("IntersectionObserver" in window)) {
        els.forEach((el) => el.classList.add("in"));
        return;
      }
      const grouped = new Map<Element, Element[]>();
      els.forEach((el) => {
        const parent = el.closest("section, .nav-wrap") || el.parentNode;
        if (!parent) return;
        if (!grouped.has(parent as Element)) grouped.set(parent as Element, []);
        grouped.get(parent as Element)!.push(el);
      });
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const siblings =
              grouped.get(el.closest("section, .nav-wrap") || (el.parentNode as Element)) || [el];
            const idx = siblings.indexOf(el);
            const delay = Math.min(idx, 8) * 80;
            setTimeout(() => el.classList.add("in"), delay);
            io.unobserve(el);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      els.forEach((el) => io.observe(el));
    })();
  }, []);

  return (
    <>
      {/* ===== Page loader: 21st.dev cube assembly + name explosion ===== */}
      <div className="page-loader" id="pageLoader" aria-hidden="true">
        <Loader />
        <div className="loader-flash" aria-hidden="true" />
        <div className="loader-name" aria-label="ARYAN JAISWAL">
          {Array.from("ARYAN JAISWAL").map((ch, i) => (
            <span
              key={i}
              style={{ ["--i" as string]: i } as React.CSSProperties}
              className={ch === " " ? "gap" : ""}
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </div>
      </div>

      {/* ===== Cursor + progress ===== */}
      <div className="scroll-progress" aria-hidden="true">
        <span className="bar" id="progBar"></span>
      </div>
      <RibbonCursor />

      {/* ===== NAV ===== */}
      <div className="nav-wrap">
        <nav className="nav" id="nav" aria-label="Primary">
          <div className="nav-left brand">
            <div className="nav-logo" aria-hidden="true"></div>
            <div className="nav-brand">
              ARYAN JAISWAL<span className="sep">/</span><span className="v">ai-freelance.2026</span>
            </div>
          </div>
          <div className="nav-links">
            <a href="#about" data-num="01">About</a>
            <a href="#skills" data-num="02">Skills</a>
            <a href="#services" data-num="03">Services</a>
            <a href="#experience" data-num="04">Experience</a>
            <a href="#projects" data-num="05">Selected Work</a>
          </div>
          <div className="nav-right">
            <ThemeToggle />
            <a href="#contact" className="nav-cta" data-magnetic data-cursor="hide">
              Get In Touch <span aria-hidden="true">→</span>
            </a>
          </div>
        </nav>
      </div>

      {/* ===== HERO ===== */}
      <section className="hero" id="hero" aria-label="Intro">
        <canvas className="hero-webgl" id="hero-webgl" aria-hidden="true"></canvas>
        <svg className="hero-dots" id="hero-dots" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
        <div className="hero-particles" id="heroParticles" aria-hidden="true"></div>
        <div className="hero-spotlight" aria-hidden="true"></div>

        <div className="wrap hero-content">
          <div className="marker reveal">
            <span className="num">// 01</span>
            <span className="rule"></span>
            <span className="name">Hello, internet</span>
          </div>

          <h1 className="h-display hero-headline reveal">
            <span className="line"><span className="line-inner">I build</span></span>
            <span className="line"><span className="line-inner">with code,</span></span>
            <span className="line">
              <span className="line-inner">
                <span className="h-italic ital">I think</span> with AI.
                <span className="hero-cursor"></span>
              </span>
            </span>
          </h1>

          <div className="hero-name reveal" aria-label="Aryan Jaiswal">
            <span className="hero-name-rule" aria-hidden="true"></span>
            <span className="hero-name-text">ARYAN JAISWAL</span>
          </div>

          <div className="hero-meta-row reveal">
            <p className="hero-sub">
              AI/GenAI engineer building production LLM apps, RAG systems, AI agents, and workflow
              automation for teams that need measurable outcomes.
            </p>
            <div className="hero-meta-list">
              <div className="row">
                <span className="arrow">↳</span>
                <span className="txt">LLM apps · RAG · agents · automation</span>
              </div>
              <div className="row">
                <span className="arrow">↳</span>
                <span className="txt">freelance · consulting · contract</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="hero-status reveal">
            <span className="dot" aria-hidden="true"></span>
            <span>available for freelance + consulting · 2026</span>
          </div>
          <div className="hero-currently reveal">
            <span className="label">// CURRENTLY</span>
            <span className="v">AI/GenAI</span>
            <span className="v">
              <span className="cycle" id="currentlyCycle">
                shipping LLM apps
              </span>
            </span>
          </div>
        </div>

        <div className="scroll-ind" aria-hidden="true">
          <span>scroll</span>
          <span className="l"></span>
          <span className="a">↓</span>
        </div>
      </section>

      {/* ===== MARQUEE STRIP ===== */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="marqueeTrack">
          <span className="marquee-item">next.js</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">typescript</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">openai</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">postgres</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">rag</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">react</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">langchain</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">python</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">agents</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">tailwind</span><span className="marquee-sep">✦</span>
        </div>
      </div>

      {/* ===== ABOUT ===== */}
      <section id="about" aria-label="About">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal">
              <span className="num">// 02</span><span className="rule"></span><span className="name">About</span>
            </div>
            <h2 className="h-display sec-title reveal">
              started with a
              <br /><span className="h-italic ital">blinking cursor</span>
              <span style={{ color: "var(--mute)", fontFamily: "var(--font-mono)", fontWeight: 400, fontSize: "0.55em", verticalAlign: "0.4em" }}>→</span>
              never looked back.
            </h2>
          </div>

          <div className="stat-row reveal">
            <div className="stat-item">
              <span className="stat-v"><span data-count="3">0</span></span>
              <span className="stat-l">service pillars</span>
            </div>
            <div className="stat-item">
              <span className="stat-v"><span data-count="4">0</span></span>
              <span className="stat-l">engagement modes</span>
            </div>
            <div className="stat-item">
              <span className="stat-v"><span data-count="6">0</span></span>
              <span className="stat-l">delivery stages</span>
            </div>
            <div className="stat-item">
              <span className="stat-v">∞<span className="suf"></span></span>
              <span className="stat-l">outcome focus</span>
            </div>
          </div>

          <div className="story-body">
            <div className="story-narrative reveal">
              <p className="lead">I&apos;m Aryan, an AI/GenAI engineer focused on shipping systems that create measurable business value.</p>
              <p>I build end-to-end AI products: LLM apps, RAG systems, agent workflows, and the automation glue that makes them reliable in production.</p>
              <p>My work blends product thinking with engineering discipline: clear goals, strong evals, thoughtful UX, and infrastructure that scales without surprises.</p>
              <p className="close">If you need AI that actually ships, I help teams go from idea to production with speed, clarity, and repeatable outcomes.</p>
            </div>

            <div className="chapters reveal">
              <span className="label">// CHAPTERS</span>
              <div className="chapter"><div className="chapter-year">FOCUS</div><div><div className="chapter-title">AI product engineering</div><div className="chapter-note">LLM apps, RAG, agents, automation</div></div></div>
              <div className="chapter"><div className="chapter-year">METHOD</div><div><div className="chapter-title">prototype to production</div><div className="chapter-note">fast iteration, strong evals</div></div></div>
              <div className="chapter"><div className="chapter-year">STACK</div><div><div className="chapter-title">modern AI tooling</div><div className="chapter-note">openai, anthropic, langchain, vector dbs</div></div></div>
              <div className="chapter"><div className="chapter-year">OUTCOMES</div><div><div className="chapter-title">business value first</div><div className="chapter-note">clear goals, measurable impact</div></div></div>
              <div className="chapter"><div className="chapter-year">NEXT</div><div><div className="chapter-title">let&apos;s build</div><div className="chapter-note">freelance, consulting, contract</div></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SKILLS ===== */}
      <section id="skills" aria-label="Skills">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal"><span className="num">// 03</span><span className="rule"></span><span className="name">The arsenal</span></div>
            <h2 className="h-display sec-title reveal">tools I&apos;m <span className="h-italic ital">fluent in,</span></h2>
            <p className="sec-sub reveal">Not a checklist. A working memory. Five categories, each with the things I reach for without thinking — and the next thing I&apos;m chasing.</p>
          </div>

          <div className="bento">
            <div className="skill-card big reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 01</span>
                  <h3 className="skill-title">frontend</h3>
                  <span className="skill-subtitle">what people see</span>
                </div>
                <span className="skill-pill">ACTIVE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">react</span><span className="chip">next.js</span><span className="chip">typescript</span>
                <span className="chip">tailwind</span><span className="chip">framer motion</span><span className="chip">shadcn/ui</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ CHASING</span><span className="v">three.js</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 02</span>
                  <h3 className="skill-title">backend</h3>
                  <span className="skill-subtitle">what holds it up</span>
                </div>
                <span className="skill-pill">ACTIVE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">node.js</span><span className="chip">express</span><span className="chip">rest</span>
                <span className="chip">auth.js</span><span className="chip">prisma</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ CHASING</span><span className="v">go</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 03</span>
                  <h3 className="skill-title">data</h3>
                  <span className="skill-subtitle">where it lives</span>
                </div>
                <span className="skill-pill">ACTIVE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">postgres</span><span className="chip">mongodb</span>
                <span className="chip">redis</span><span className="chip">supabase</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ CHASING</span><span className="v">pgvector</span></div>
            </div>

            <div className="skill-card featured span-2 reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 04</span>
                  <h3 className="skill-title">AI &amp; GenAI</h3>
                  <span className="skill-subtitle">what thinks alongside me</span>
                </div>
                <span className="skill-pill">THE LAB</span>
              </div>
              <div className="skill-tags">
                <span className="chip">openai</span><span className="chip">anthropic</span><span className="chip">RAG</span><span className="chip">agents</span>
                <span className="chip">evals</span><span className="chip">embeddings</span><span className="chip">prompt eng.</span><span className="chip">orchestration</span>
                <span className="chip">langchain</span><span className="chip">langraph</span><span className="chip">mlops</span><span className="chip">vectordb</span>
                <span className="chip">observability</span><span className="chip">guardrails</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ CHASING</span><span className="v">multimodal</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 05</span>
                  <h3 className="skill-title">the shop</h3>
                  <span className="skill-subtitle">tools of the trade</span>
                </div>
                <span className="skill-pill">ACTIVE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">git</span><span className="chip">github</span><span className="chip">docker</span>
                <span className="chip">vercel</span><span className="chip">figma</span><span className="chip">claude code</span><span className="chip">cursor</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ CHASING</span><span className="v">k8s</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section id="services" aria-label="Services">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal"><span className="num">// 04</span><span className="rule"></span><span className="name">Services</span></div>
            <h2 className="h-display sec-title reveal">AI services that <span className="h-italic ital">ship.</span></h2>
            <p className="sec-sub reveal">Clear scopes, fast iterations, and production-ready delivery. Pick a lane or combine them into a full build.</p>
          </div>

          <div className="bento">
            <div className="skill-card big reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 01</span>
                  <h3 className="skill-title">LLM product build</h3>
                  <span className="skill-subtitle">end-to-end delivery</span>
                </div>
                <span className="skill-pill">CORE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">discovery</span><span className="chip">ux</span><span className="chip">api</span>
                <span className="chip">auth</span><span className="chip">deployment</span><span className="chip">analytics</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ DELIVERABLES</span><span className="v">MVP or v1 in 2-6 weeks</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 02</span>
                  <h3 className="skill-title">RAG &amp; knowledge</h3>
                  <span className="skill-subtitle">search with sources</span>
                </div>
                <span className="skill-pill">HIGH IMPACT</span>
              </div>
              <div className="skill-tags">
                <span className="chip">ingestion</span><span className="chip">chunking</span><span className="chip">embeddings</span>
                <span className="chip">rerank</span><span className="chip">citations</span><span className="chip">evals</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ DELIVERABLES</span><span className="v">retrieval spec + eval suite</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 03</span>
                  <h3 className="skill-title">agents &amp; automation</h3>
                  <span className="skill-subtitle">workflows that execute</span>
                </div>
                <span className="skill-pill">ACTIVE</span>
              </div>
              <div className="skill-tags">
                <span className="chip">tool calling</span><span className="chip">orchestration</span>
                <span className="chip">retries</span><span className="chip">guardrails</span><span className="chip">monitoring</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ DELIVERABLES</span><span className="v">reliable agent pipelines</span></div>
            </div>

            <div className="skill-card reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 04</span>
                  <h3 className="skill-title">AI audit &amp; strategy</h3>
                  <span className="skill-subtitle">clarity before build</span>
                </div>
                <span className="skill-pill">ADVISORY</span>
              </div>
              <div className="skill-tags">
                <span className="chip">use-cases</span><span className="chip">roadmap</span><span className="chip">risk</span>
                <span className="chip">cost model</span><span className="chip">feasibility</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ DELIVERABLES</span><span className="v">plan + build-ready spec</span></div>
            </div>

            <div className="skill-card featured span-2 reveal">
              <div className="skill-top">
                <div className="skill-meta">
                  <span className="skill-num">// 05</span>
                  <h3 className="skill-title">mlops &amp; reliability</h3>
                  <span className="skill-subtitle">production hardening</span>
                </div>
                <span className="skill-pill">OPS</span>
              </div>
              <div className="skill-tags">
                <span className="chip">evals</span><span className="chip">latency</span><span className="chip">cost</span>
                <span className="chip">observability</span><span className="chip">safety</span><span className="chip">governance</span>
              </div>
              <div className="skill-bottom"><span className="l">↳ DELIVERABLES</span><span className="v">monitoring + quality gates</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== EXPERIENCE ===== */}
      <section id="experience" aria-label="Experience">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal"><span className="num">// 05</span><span className="rule"></span><span className="name">The journey</span></div>
            <h2 className="h-display sec-title reveal">how I <span className="h-italic ital">engage.</span></h2>
            <p className="sec-sub reveal">Flexible engagement models to match your team&apos;s stage: short sprints, deep dives, or ongoing delivery.</p>
          </div>

          <div className="exp-list">
            <div className="exp-row reveal">
              <div className="exp-period">
                <span className="range">Now</span>
                <span className="kind">Freelance</span>
              </div>
              <div className="exp-main">
                <h3 className="exp-role">AI/GenAI Engineer</h3>
                <p className="exp-org"><span className="at">@</span> startups, founders, product teams</p>
                <p className="exp-desc">Design and build LLM applications, RAG systems, AI agents, and workflow automation from idea to production-ready delivery.</p>
                <div className="exp-stack">
                  <span className="stack-chip">python</span><span className="stack-chip">typescript</span><span className="stack-chip">openai</span><span className="stack-chip">langchain</span>
                </div>
              </div>
              <span className="exp-status live"><span className="dot"></span>available</span>
            </div>

            <div className="exp-row reveal">
              <div className="exp-period">
                <span className="range">Now</span>
                <span className="kind">Consulting</span>
              </div>
              <div className="exp-main">
                <h3 className="exp-role">AI Solutions Consultant</h3>
                <p className="exp-org"><span className="at">@</span> product + engineering teams</p>
                <p className="exp-desc">Architecture guidance, model selection, eval design, cost and latency optimization, and production hardening.</p>
                <div className="exp-stack">
                  <span className="stack-chip">evals</span><span className="stack-chip">rag</span><span className="stack-chip">observability</span><span className="stack-chip">security</span>
                </div>
              </div>
              <span className="exp-status live"><span className="dot"></span>available</span>
            </div>

            <div className="exp-row reveal">
              <div className="exp-period">
                <span className="range">Now</span>
                <span className="kind">Contract</span>
              </div>
              <div className="exp-main">
                <h3 className="exp-role">AI Product Builder</h3>
                <p className="exp-org"><span className="at">@</span> short-term build sprints</p>
                <p className="exp-desc">Rapid MVPs, PoCs, and integrations for teams validating AI product ideas or internal workflows.</p>
                <div className="exp-stack">
                  <span className="stack-chip">next.js</span><span className="stack-chip">node</span><span className="stack-chip">vector dbs</span><span className="stack-chip">automation</span>
                </div>
              </div>
              <span className="exp-status live"><span className="dot"></span>available</span>
            </div>

            <div className="exp-row reveal">
              <div className="exp-period">
                <span className="range">Open</span>
                <span className="kind">Full-time</span>
              </div>
              <div className="exp-main">
                <h3 className="exp-role">AI/GenAI Engineer</h3>
                <p className="exp-org"><span className="at">@</span> teams building AI products</p>
                <p className="exp-desc">Open to full-time roles where AI systems need to be reliable, measurable, and shipped with strong product sense.</p>
                <div className="exp-stack">
                  <span className="stack-chip">llm apps</span><span className="stack-chip">agents</span><span className="stack-chip">rag</span><span className="stack-chip">mlops</span>
                </div>
              </div>
              <span className="exp-status live"><span className="dot"></span>open</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PROJECTS ===== */}
      <section id="projects" aria-label="Featured Projects">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal"><span className="num">// 06</span><span className="rule"></span><span className="name">The builds</span></div>
            <h2 className="h-display sec-title reveal">things I&apos;ve <span className="h-italic ital">shipped</span> &amp; broken.</h2>
            <p className="sec-sub reveal">Three projects told as stories — what was the problem, what I built, what I learned along the way.</p>
          </div>

          <div className="projects">
            <article className="project-card featured reveal">
              <div className="project-left">
                <div>
                  <div className="project-meta"><span className="num">// 01</span><span className="rule"></span><span className="year">2024</span></div>
                  <h3 className="project-name">Nexus</h3>
                  <p className="project-tagline">your team&apos;s brain, instantly searchable</p>
                </div>
                <span className="project-tag">AI RAG SaaS</span>
              </div>
              <div className="project-right">
                <div className="project-story">
                  <div className="story-col"><h4>// CHALLENGE</h4><p>Engineering teams drown in docs, PRs, and Slack threads. Knowledge gets lost the moment it&apos;s written.</p></div>
                  <div className="story-col solution"><h4>// SOLUTION</h4><p>A RAG-powered knowledge layer that ingests every doc surface, embeds with pgvector, and answers with citations — like ChatGPT trained on your company.</p></div>
                  <div className="story-col lesson"><h4>// LESSON</h4><p>RAG is 90% retrieval quality. The model is the easy part.</p></div>
                </div>
                <div className="project-bottom">
                  <div className="stack-row">
                    <span className="l">STACK</span>
                    <span className="stack-chip">next.js</span><span className="stack-chip">postgres</span><span className="stack-chip">pgvector</span><span className="stack-chip">openai</span><span className="stack-chip">langchain</span>
                  </div>
                  <a className="case-btn lime" href="#" data-magnetic data-cursor="hide"><span>case study</span><span className="a">→</span></a>
                </div>
              </div>
            </article>

            <article className="project-card reveal">
              <div className="project-left">
                <div>
                  <div className="project-meta"><span className="num">// 02</span><span className="rule"></span><span className="year">2024</span></div>
                  <h3 className="project-name">Slipstream</h3>
                  <p className="project-tagline">give an agent a goal, watch it work</p>
                </div>
                <span className="project-tag">Agent Framework</span>
              </div>
              <div className="project-right">
                <div className="project-story">
                  <div className="story-col"><h4>// CHALLENGE</h4><p>LLM agents fail silently. You don&apos;t know if they&apos;re stuck, looping, or hallucinating until it&apos;s too late.</p></div>
                  <div className="story-col solution"><h4>// SOLUTION</h4><p>An observable agent runtime — every tool call, every thought, every retry rendered as a live trace. Built on top of OpenAI function calling.</p></div>
                  <div className="story-col lesson"><h4>// LESSON</h4><p>Observability isn&apos;t a feature. It IS the product.</p></div>
                </div>
                <div className="project-bottom">
                  <div className="stack-row">
                    <span className="l">STACK</span>
                    <span className="stack-chip">typescript</span><span className="stack-chip">node</span><span className="stack-chip">openai</span><span className="stack-chip">redis</span><span className="stack-chip">websockets</span>
                  </div>
                  <a className="case-btn" href="#"><span>case study</span><span className="a">→</span></a>
                </div>
              </div>
            </article>

            <article className="project-card reveal">
              <div className="project-left">
                <div>
                  <div className="project-meta"><span className="num">// 03</span><span className="rule"></span><span className="year">2023</span></div>
                  <h3 className="project-name">Lumen</h3>
                  <p className="project-tagline">the markdown app that reads your mind</p>
                </div>
                <span className="project-tag">Productivity</span>
              </div>
              <div className="project-right">
                <div className="project-story">
                  <div className="story-col"><h4>// CHALLENGE</h4><p>Note-taking apps are either too rigid (Notion) or too dumb (plain markdown). The good ideas hide between files.</p></div>
                  <div className="story-col solution"><h4>// SOLUTION</h4><p>A local-first markdown editor with semantic linking — type a sentence, get suggestions from your own past notes.</p></div>
                  <div className="story-col lesson"><h4>// LESSON</h4><p>Local-first is hard. Worth it.</p></div>
                </div>
                <div className="project-bottom">
                  <div className="stack-row">
                    <span className="l">STACK</span>
                    <span className="stack-chip">react</span><span className="stack-chip">tauri</span><span className="stack-chip">rust</span><span className="stack-chip">sqlite</span><span className="stack-chip">openai embeddings</span>
                  </div>
                  <a className="case-btn" href="#"><span>case study</span><span className="a">→</span></a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== PHILOSOPHY ===== */}
      <section id="philosophy" aria-label="Philosophy">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal"><span className="num">// 08</span><span className="rule"></span><span className="name">Beliefs</span></div>
          </div>

          <h2 className="h-display philo-quote reveal">
            Build <span className="h-italic ital">small</span>,
            think <span className="h-italic ital">huge</span>,
            ship <span className="h-italic ital">often</span>.
          </h2>

          <div className="philo-grid">
            <div className="essay reveal">
              <span className="l">// ON BUILDING</span>
              <p>The best engineers I know aren&apos;t the smartest. They&apos;re the ones who ship and learn faster than everyone else&apos;s plans. Velocity compounds. Taste compounds. Reputation compounds. Plans don&apos;t.</p>
            </div>
            <div className="essay reveal">
              <span className="l">// ON AI</span>
              <p>AI doesn&apos;t replace engineering taste — it amplifies whatever taste you already have. The leverage is real, but it points at whatever you&apos;re already pointing at. Build taste first. The tools will catch up.</p>
            </div>
            <div className="essay reveal">
              <span className="l">// ON LEARNING</span>
              <p>If you&apos;re not embarrassed by what you built six months ago, you&apos;re not growing fast enough. The discomfort isn&apos;t a bug. It&apos;s the price of compounding — and it&apos;s the cheapest thing you&apos;ll ever pay.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CONTACT ===== */}
      <section id="contact" className="contact" aria-label="Contact">
        <div className="wrap">
          <div className="sec-head">
            <div className="marker reveal" style={{ marginBottom: "8px" }}><span className="num">// 09</span><span className="rule"></span><span className="name">Say hi</span></div>
          </div>

          <div className="contact-wrap">
            <div className="contact-frame reveal">
              <div className="contact-prompt">
                <span className="user">aryan@ai-freelance</span><span className="at">:~$</span> <span className="cmd">contact --me</span>
              </div>
              <h2 className="h-display contact-headline">
                let&apos;s make<br /><span className="h-italic ital">something</span>.
              </h2>
            </div>

            <ContactForm />

            <div className="contact-pills">
              <a className="contact-pill reveal" href="https://github.com/ARYAN-JAISWAL7425" target="_blank" rel="noopener noreferrer">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                <div className="meta"><span className="platform">// GITHUB</span><span className="handle">@ARYAN-JAISWAL7425</span></div>
                <span className="pill-arrow">→</span>
              </a>
              <a className="contact-pill reveal" href="https://www.linkedin.com/in/aryan-jaiswal-a87b5335a" target="_blank" rel="noopener noreferrer">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                <div className="meta"><span className="platform">// LINKEDIN</span><span className="handle">in/aryan-jaiswal-a87b5335a</span></div>
                <span className="pill-arrow">→</span>
              </a>
              <a className="contact-pill reveal" href="mailto:aryanofficial7425@gmail.com">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <div className="meta"><span className="platform">// EMAIL</span><span className="handle">aryanofficial7425@gmail.com</span></div>
                <span className="pill-arrow">→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer">
          © 2026 Aryan Jaiswal · built with <span className="lime">code + ai</span> · ⌐■-■
        </div>
      </section>
    </>
  );
}
