"use client";

import { useState, FormEvent } from "react";

type Status = "idle" | "sending" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    // Honeypot — bots fill hidden fields, humans don't
    if ((fd.get("botcheck") as string)?.length) return;

    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!key) {
      setStatus("error");
      setErrorMsg("Form not configured — missing API key");
      return;
    }
    fd.append("access_key", key);
    fd.append("from_name", "Aryan Jaiswal - AI Freelance");
    fd.append("subject", `new message from ${fd.get("name") || "someone"} via AI freelance portfolio`);

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
        setErrorMsg(data.message || "Something went wrong. Try again?");
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg("Network error. Check connection and try again.");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      {/* Honeypot — hidden from humans */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        style={{ display: "none" }}
      />

      <div className="form-row">
        <label className="form-field">
          <span className="form-label">// NAME</span>
          <input
            type="text"
            name="name"
            required
            autoComplete="name"
            placeholder="who's writing?"
            disabled={status === "sending"}
          />
        </label>
        <label className="form-field">
          <span className="form-label">// EMAIL</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="where do I reply?"
            disabled={status === "sending"}
          />
        </label>
      </div>

      <label className="form-field">
        <span className="form-label">// MESSAGE</span>
        <textarea
          name="message"
          required
          rows={5}
          placeholder="what's the idea? a project, a question, a hello — all welcome."
          disabled={status === "sending"}
        />
      </label>

      <div className="form-footer">
        <button
          type="submit"
          className="form-submit"
          disabled={status === "sending" || status === "success"}
          data-magnetic
          data-cursor="hide"
        >
          {status === "sending" && (
            <>
              <span className="form-dot" aria-hidden="true" />
              sending<span aria-hidden="true">…</span>
            </>
          )}
          {status === "success" && (
            <>
              sent <span aria-hidden="true">✓</span>
            </>
          )}
          {(status === "idle" || status === "error") && (
            <>
              send message <span aria-hidden="true">→</span>
            </>
          )}
        </button>

        <span className={`form-status form-status--${status}`}>
          {status === "success" && "message delivered. talk soon."}
          {status === "error" && errorMsg}
          {status === "idle" && "powered by web3forms · no spam, ever"}
          {status === "sending" && "encrypting & sending…"}
        </span>
      </div>
    </form>
  );
}
