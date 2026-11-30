"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function BusinessSettingsForm({
  businessId,
  name,
  slug,
  welcomeMessage
}: {
  businessId: string;
  name: string;
  slug: string;
  welcomeMessage: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/businesses/${businessId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          welcomeMessage: form.get("welcomeMessage")
        })
      });
      const body = await response.json();
      if (!response.ok) {
        setIsError(true);
        setMessage(body.error ?? "Unable to update business settings.");
        return;
      }
      setMessage("Settings saved.");
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Business name
        <input defaultValue={name} name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        URL slug
        <input value={slug} disabled className="muted" />
        <span className="muted" style={{ fontSize: "0.8rem" }}>
          Cannot be changed after creation.
        </span>
      </label>
      <label>
        Welcome message
        <input defaultValue={welcomeMessage} name="welcomeMessage" maxLength={200} placeholder="Welcome! You'll be served shortly." />
      </label>
      <button className="button" disabled={busy} type="submit">
        {busy ? "Saving..." : "Save settings"}
      </button>
      {message && <div className={`notice ${isError ? "error" : "success"}`}>{message}</div>}
    </form>
  );
}
