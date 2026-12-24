"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import {
  CODE_INPUT,
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  TEXT_ACTION,
} from "./formStyles";

const RESEND_WAIT_SECONDS = 60;

export type AuthMode = "login" | "register";

const COPY = {
  login: {
    title: "Log in",
    subtitle: "Enter your email and we'll send you a 6-digit code.",
    verify: "Log in",
    switchText: "New to FashionStore?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    title: "Create an account",
    subtitle: "We'll email you a 6-digit code to confirm your address.",
    verify: "Create account",
    switchText: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
};

async function post(url: string, body: object, fallbackError: string) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || fallbackError);
}

// The login and register steps, shared by their pages and the popup. With
// onSwitchMode the link to the other form is a button instead.
export function AuthSteps({
  mode,
  heading: Heading = "h1",
  onDone,
  onSwitchMode,
}: {
  mode: AuthMode;
  heading?: "h1" | "h2";
  onDone: () => void;
  onSwitchMode?: () => void;
}) {
  const { refreshCustomer } = useAuth();
  const [step, setStep] = useState<"details" | "code">("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const copy = COPY[mode];
  const details = mode === "register" ? { email, name, phone } : { email };

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const run = async (action: () => Promise<void>) => {
    setError("");
    setResent(false);
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const sendCode = () =>
    post("/api/auth/send-otp", details, "We couldn't send the code.");

  const handleDetails = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await sendCode();
      setOtp("");
      setStep("code");
      setCountdown(RESEND_WAIT_SECONDS);
    });
  };

  const handleResend = () =>
    run(async () => {
      await sendCode();
      setOtp("");
      setResent(true);
      setCountdown(RESEND_WAIT_SECONDS);
    });

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await post(
        "/api/auth/verify-otp",
        { ...details, otp },
        "That code didn't work."
      );
      await refreshCustomer();
      onDone();
    });
  };

  const handleChangeEmail = () => {
    setError("");
    setResent(false);
    setStep("details");
  };

  return (
    <>
        <Heading id="auth-heading" className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {step === "details" ? copy.title : "Check your email"}
        </Heading>
        <p className="mt-2 wrap-anywhere text-gray-600">
          {step === "details" ? (
            copy.subtitle
          ) : (
            <>
              We sent a 6-digit code to{" "}
              <span className="font-medium text-gray-900">{email}</span>. It
              works for 10 minutes.
            </>
          )}
        </p>

        {error && (
          <p
            role="alert"
            className={`mt-6 ${ERROR_BOX}`}
          >
            {error}
          </p>
        )}
        {resent && (
          <p
            role="status"
            className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            We sent a new code. Use the latest one.
          </p>
        )}

        {step === "details" ? (
          <form onSubmit={handleDetails} className="mt-6 space-y-5">
            {mode === "register" && (
              <>
                <div>
                  <label htmlFor="name" className={LABEL}>
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={INPUT}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="phone" className={LABEL}>
                    Mobile number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit mobile number"
                    aria-describedby="phone-hint"
                    className={INPUT}
                    required
                  />
                  <p id="phone-hint" className="mt-2 text-sm text-gray-500">
                    10 digits, without +91
                  </p>
                </div>
              </>
            )}
            <div>
              <label htmlFor="email" className={LABEL}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.toLowerCase().trim())}
                placeholder="you@example.com"
                className={INPUT}
                required
              />
            </div>
            <button type="submit" disabled={loading} className={`w-full ${PRIMARY_BUTTON}`}>
              {loading ? "Sending code..." : "Send code"}
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={handleVerify} className="mt-6 space-y-5">
              <div>
                <label htmlFor="otp" className={LABEL}>
                  6-digit code
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className={CODE_INPUT}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className={`w-full ${PRIMARY_BUTTON}`}
              >
                {loading ? "Please wait..." : copy.verify}
              </button>
            </form>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
              <button
                type="button"
                onClick={handleChangeEmail}
                disabled={loading}
                className={`py-1 ${TEXT_ACTION}`}
              >
                Change email
              </button>
              {countdown > 0 ? (
                <p className="py-1 text-gray-600 tabular-nums">
                  Send a new code in {countdown}s
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={loading}
                  className={`py-1 ${TEXT_ACTION}`}
                >
                  Send a new code
                </button>
              )}
            </div>
          </>
        )}

        <p className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-600">
          {copy.switchText}{" "}
          {onSwitchMode ? (
            <button type="button" onClick={onSwitchMode} className={TEXT_ACTION}>
              {copy.switchLabel}
            </button>
          ) : (
            <Link href={copy.switchHref} className={TEXT_ACTION}>
              {copy.switchLabel}
            </Link>
          )}
        </p>
    </>
  );
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();

  return (
    <main className="flex grow items-start justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        <AuthSteps
          mode={mode}
          onDone={() => {
            router.push("/");
            router.refresh();
          }}
        />
      </div>
    </main>
  );
}
