const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

let recaptchaPromise;

function loadRecaptcha() {
  if (window.grecaptcha?.execute) {
    return Promise.resolve(window.grecaptcha);
  }

  if (!recaptchaPromise) {
    const pending = new Promise((resolve, reject) => {
      let script = document.querySelector("script[data-recaptcha-v3]");

      const onLoad = () => {
        const grecaptcha = window.grecaptcha;
        if (!grecaptcha?.ready) {
          reject(new Error("reCAPTCHA failed to initialize."));
          return;
        }
        grecaptcha.ready(() => resolve(grecaptcha));
      };

      if (!script) {
        script = document.createElement("script");
        script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
        script.async = true;
        script.defer = true;
        script.dataset.recaptchaV3 = "true";
      }

      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", () => reject(new Error("Unable to load reCAPTCHA.")), { once: true });

      if (!script.isConnected) {
        document.head.appendChild(script);
      }
    });

    recaptchaPromise = pending.catch((error) => {
      recaptchaPromise = null;
      throw error;
    });
  }

  return recaptchaPromise;
}

export async function executeRecaptcha(action) {
  if (!siteKey) return undefined;
  if (typeof window === "undefined") {
    throw new Error("reCAPTCHA can only be executed in the browser.");
  }

  const grecaptcha = await loadRecaptcha();
  const token = await grecaptcha.execute(siteKey, { action });
  if (!token) {
    throw new Error("reCAPTCHA did not return a token.");
  }
  return token;
}
