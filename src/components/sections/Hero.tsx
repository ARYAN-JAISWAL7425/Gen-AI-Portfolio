"use client";

import { motion } from "framer-motion";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] flex items-center px-6 md:px-12 lg:px-20"
    >
      {/* ambient blob */}
      <div
        aria-hidden
        className="absolute -top-40 -right-40 w-[640px] h-[640px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(74,152,255,0.18), transparent 60%)",
          filter: "blur(40px)",
        }}
      />
      <div
        aria-hidden
        className="absolute -bottom-60 -left-40 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(159,125,255,0.12), transparent 60%)",
          filter: "blur(60px)",
        }}
      />

      <div className="relative max-w-6xl w-full mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-mono text-xs uppercase tracking-[0.32em]"
          style={{ color: "var(--accent)" }}
        >
          // available for freelance + consulting
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-6 text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.98] tracking-tight font-medium"
        >
          Aryan Jaiswal.
          <br />
          <span
            className="italic font-normal"
            style={{ fontFamily: "var(--font-display)", color: "var(--fg-dim)" }}
          >
            Building AI products with{" "}
            <span style={{ color: "var(--accent)" }}>code</span> +{" "}
            <span style={{ color: "var(--accent-light)" }}>AI</span>.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-8 max-w-xl text-base md:text-lg leading-relaxed"
          style={{ color: "var(--fg-dim)" }}
        >
          AI/GenAI engineer building production LLM apps, RAG systems, AI agents,
          and workflow automation for startups, teams, and product builders.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <a
            href="#work"
            className="group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors"
            style={{
              background: "var(--accent)",
              color: "#0b0b10",
            }}
          >
            See selected work
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium border transition-colors"
            style={{
              borderColor: "var(--border-strong)",
              color: "var(--fg)",
            }}
          >
            Get in touch
          </a>
        </motion.div>
      </div>
    </section>
  );
}
