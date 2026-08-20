"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";

type SubmitState = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const { language } = useLanguage();
  const t = strings[language];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  // Honeypot field — never shown to real users via CSS, but a form-filling
  // bot scanning the DOM will likely fill it anyway.
  const [company, setCompany] = useState("");
  const [state, setState] = useState<SubmitState>("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message, company }),
      });
      if (!res.ok) throw new Error("failed");
      setState("success");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setState("error");
    }
  };

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{t.contactFormHeading}</h3>
      {state === "success" ? (
        <p className="text-sm text-success">{t.contactFormSuccess}</p>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Honeypot — hidden from real users, left in the tab/DOM order for bots. */}
          <input
            type="text"
            name="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-name">{t.contactFormNameLabel}</Label>
            <Input
              id="contact-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-email">{t.contactFormEmailLabel}</Label>
            <Input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-phone">{t.contactFormPhoneLabel}</Label>
            <Input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1 sm:row-span-2">
            <Label htmlFor="contact-message">{t.contactFormMessageLabel}</Label>
            <Textarea
              id="contact-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="h-full"
            />
          </div>
          {state === "error" && (
            <p className="text-sm text-destructive sm:col-span-2">{t.contactFormError}</p>
          )}
          <Button type="submit" disabled={state === "sending"} className="w-fit sm:col-span-2">
            {state === "sending" ? t.contactFormSending : t.contactFormSubmit}
          </Button>
        </form>
      )}
    </div>
  );
}
