"use client";

import { useEffect, useRef, useState } from "react";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const SCRIPT_URL = "https://accounts.google.com/gsi/client";

export default function GoogleSignInButton({ onCredential, disabled = false }) {
  const buttonRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [error, setError] = useState("");

  onCredentialRef.current = onCredential;

  useEffect(() => {
    if (!CLIENT_ID) {
      setError("Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in.");
      return;
    }

    let cancelled = false;
    let script;

    const renderButton = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      const width = Math.floor(Math.min(buttonRef.current.clientWidth, 400));
      if (width < 200) return;

      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill",
        width,
      });
    };

    const initialize = () => {
      if (cancelled) return;
      if (!window.google?.accounts?.id) {
        setError("Google sign-in failed to initialize. Please try again.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: ({ credential }) => {
          if (!credential) {
            setError("Google sign-in did not return a credential. Please try again.");
            return;
          }
          setError("");
          onCredentialRef.current(credential);
        },
      });
      renderButton();
      window.addEventListener("resize", renderButton);
    };

    const handleScriptError = () => {
      if (!cancelled) setError("Unable to load Google sign-in. Check your connection and try again.");
    };

    if (window.google?.accounts?.id) {
      initialize();
    } else {
      script = document.querySelector(`script[src="${SCRIPT_URL}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        script.defer = true;
        script.dataset.googleIdentityServices = "true";
      }
      script.addEventListener("load", initialize, { once: true });
      script.addEventListener("error", handleScriptError, { once: true });
      if (!script.isConnected) document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", renderButton);
    };
  }, []);

  return (
    <div className="space-y-2">
      <div
        ref={buttonRef}
        className={`flex min-h-10 w-full justify-center ${disabled ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={disabled}
      />
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
