"use client";

import { Field, TextArea } from "@/components/ui/field";
import { site } from "@/lib/site";

/** Opens the visitor's own mail app with the message filled in, so they keep a copy. */
export function ContactForm() {
  return (
    <form
      className="panel space-y-5 self-start p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const body = `${form.get("message")}\n\n${form.get("name")}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(String(form.get("subject")))}&body=${encodeURIComponent(body)}`;
      }}
    >
      <h2 className="text-xl font-bold">Write a message</h2>
      <Field label="Your name" name="name" autoComplete="name" required />
      <Field label="Subject" name="subject" required maxLength={120} />
      <TextArea label="Message" name="message" rows={6} required minLength={10} maxLength={1500} />
      <button className="btn btn-accent">Open in my email app</button>
      <p className="muted text-sm">Your email app opens with this message ready to send.</p>
    </form>
  );
}
