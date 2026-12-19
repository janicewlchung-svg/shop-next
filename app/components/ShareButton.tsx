"use client";

import { useState } from "react";

export default function ShareButton({
  title,
  text,
  image,
}: {
  title: string;
  text: string;
  image: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyLink(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function onShare() {
    const url = window.location.href;
    const message = `${text}\n${url}`;

    try {
      if (image) {
        const response = await fetch(image);
        const blob = await response.blob();
        const file = new File([blob], image.split("/").pop() ?? "share.jpg", {
          type: blob.type || "image/jpeg",
        });

        if (navigator.canShare?.({ files: [file], text: message, url })) {
          await navigator.share({ title, text: message, url, files: [file] });
          return;
        }
      }

      if (navigator.share) {
        await navigator.share({ title, text: message, url });
        return;
      }

      await copyLink(url);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await copyLink(url);
      } catch {
        // Share cancelled or unsupported.
      }
    }
  }

  return (
    <button type="button" className="btn-secondary" onClick={onShare}>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
