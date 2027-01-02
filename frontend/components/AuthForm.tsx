"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import summeryApi from "../common/summeryApi.js";
import Axios, { setAccessToken } from "../utils/Axios.js";

const STAGES = [
  ["Pickup", "A rider collects your order from your address."],
  ["On the way", "Your order is travelling to the recipient."],
  ["Delivered", "It reaches the drop-off address."],
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&display=swap');
.au{position:relative;--green:#143d2b;--cream:#f5ecd2;--bg:#f8f8f4;--line:#d3d7cd;min-height:100vh;display:grid;grid-template-columns:1fr 1fr;
  background:var(--bg);color:#1c2620;font:400 14px/1.55 Manrope,system-ui,sans-serif}
.au *{box-sizing:border-box;margin:0;padding:0}
.au a{color:var(--green);font-weight:700;text-decoration:none}
.au .side{background:var(--green);color:var(--cream);display:flex;flex-direction:column;justify-content:center;align-items:center;gap:28px;padding:48px}
.au .side h2{font-size:1.7rem;line-height:1.25;text-align:center}
.au .scene{width:100%;max-width:420px}
.au .rider{transition:transform .7s ease}
.au .tabs{display:flex;gap:8px}
.au .tabs button{font:700 .8rem Manrope,system-ui,sans-serif;padding:6px 14px;border-radius:99px;border:1px solid #f5ecd266;background:none;color:var(--cream);cursor:pointer}
.au .tabs button[aria-pressed=true]{background:var(--cream);color:var(--green)}
.au .note{min-height:44px;text-align:center;max-width:34ch;opacity:.9}
.au .main{display:flex;flex-direction:column;padding:20px 24px}
.au .back{position:absolute;top:18px;left:20px;z-index:1;display:flex;align-items:center;gap:6px;color:var(--cream);font-size:.85rem}
.au form{width:100%;max-width:340px;margin:auto;padding:28px 0;display:flex;flex-direction:column;gap:12px}
.au h1{color:var(--green);font-size:1.5rem;line-height:1.25}
.au label{display:block;font-weight:700;font-size:.8rem;margin-bottom:4px}
.au .box{display:flex;align-items:center;height:38px;border:1px solid var(--line);border-radius:7px;background:#fdfdfa}
.au .box:focus-within{border-color:var(--green);box-shadow:0 0 0 3px #143d2b22}
.au input{flex:1;min-width:0;height:100%;border:0;outline:0;background:none;padding:0 11px;font:inherit;color:inherit}
.au .show{border:0;background:none;color:var(--green);font:700 .75rem Manrope,system-ui,sans-serif;padding:0 11px;cursor:pointer}
.au .meter{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:6px}
.au .meter i{height:4px;border-radius:4px;background:var(--line)}
.au .hint{font-size:.76rem;margin-top:4px;color:#5c685f}
.au .forgot{align-self:flex-end;font-size:.8rem;margin-top:-4px}
.au .primary,.au .google{height:38px;border-radius:7px;font:700 .85rem Manrope,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:9px}
.au .primary{border:0;background:var(--green);color:var(--cream)}
.au .google{border:1px solid var(--line);background:#fff;color:#1c2620}
.au .or{text-align:center;font-size:.76rem;color:#5c685f}
.au .foot{text-align:center}
.au .error{color:#b23a2b;font-size:.8rem}
.au .primary:disabled{opacity:.6;cursor:wait}
.au button:focus-visible,.au a:focus-visible{outline:3px solid #c59a3d;outline-offset:2px}
@media(max-width:820px){.au{grid-template-columns:1fr}.au .side{display:none}.au .back{color:var(--green)}.au .main{padding-top:56px}}
@media(min-width:821px){
  .au{height:100vh;height:100dvh;min-height:0;grid-template-rows:minmax(0,1fr);overflow:hidden}
  .au .side{min-height:0;overflow:hidden}
  .au .main{min-height:0;overflow-y:auto}
}
@media(prefers-reduced-motion:reduce){.au .rider{transition:none}}
`;

function getStrength(p: string) {
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) =>
    r.test(p)
  ).length;
  if (p.length < 8 || variety < 2)
    return { level: 1, label: "Weak", color: "#b23a2b" };
  if (variety >= 3 && p.length >= 10)
    return { level: 3, label: "Strong", color: "#1f7a46" };
  return { level: 2, label: "Intermediate", color: "#c4861a" };
}

function Showcase() {
  const [stage, setStage] = useState(0);
  return (
    <aside className="side">
      <h2>
        Follow your order
        <br />
        every step of the way
      </h2>
      <svg className="scene" viewBox="0 0 420 200" aria-hidden="true">
        <path
          d="M30 165H390"
          stroke="#f5ecd2"
          strokeWidth="4"
          strokeDasharray="3 14"
          strokeLinecap="round"
        />
        <path
          d="M385 35c-17 0-30 13-30 29 0 21 30 49 30 49s30-28 30-49c0-16-13-29-30-29Z"
          fill="#f5ecd2"
        />
        <circle cx="385" cy="64" r="11" fill="#143d2b" />
        <g
          className="rider"
          style={{ transform: `translateX(${stage * 125}px)` }}
        >
          <rect x="12" y="78" width="46" height="44" rx="5" fill="#d9b56a" />
          <path d="M30 78h10v20l-5-4-5 4Z" fill="#f5ecd2" />
          <path
            d="M14 150q2-28 34-28h38l10 24h24l14-52 15 4-8 36q22 4 24 30H30Z"
            fill="#f5ecd2"
          />
          <path d="M62 120q0-50 30-52l16 14-12 40Z" fill="#6fae86" />
          <path
            d="M96 84l14 22 24-12"
            stroke="#6fae86"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="103" cy="52" r="17" fill="#c58a62" />
          <path
            d="M84 54q-1-28 23-28t22 24h-20l-7 14q-12 0-18-10Z"
            fill="#d9b56a"
          />
          <g fill="#143d2b" stroke="#f5ecd2" strokeWidth="8">
            <circle cx="42" cy="152" r="17" />
            <circle cx="150" cy="152" r="17" />
          </g>
        </g>
      </svg>
      <div className="tabs">
        {STAGES.map(([name], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={stage === i}
            onClick={() => setStage(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="note" aria-live="polite">
        {STAGES[stage][1]}
      </p>
    </aside>
  );
}

type FieldProps = {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  auto: string;
  value?: string;
  onChange?: (v: string) => void;
};

function Field({
  name,
  label,
  placeholder,
  type = "text",
  auto,
  value,
  onChange,
}: FieldProps) {
  const [show, setShow] = useState(false);
  const secret = type === "password";
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className="box">
        <input
          id={name}
          name={name}
          placeholder={placeholder}
          required
          autoComplete={auto}
          value={value}
          type={secret && show ? "text" : type}
          minLength={auto === "new-password" ? 8 : undefined}
          onChange={onChange && ((e) => onChange(e.target.value))}
          {...(type === "tel" && {
            inputMode: "numeric" as const,
            pattern: "[0-9]{10}",
            maxLength: 10,
            title: "Enter a 10-digit phone number",
          })}
        />
        
        {secret && (
          <button
            type="button"
            className="show"
            onClick={() => setShow(!show)}
            aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AuthForm({
  mode,
}: {
  mode: "login" | "register" | "forgot";
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const strength = getStrength(password);
  const signup = mode === "register";
  const title = {
    login: "Welcome back",
    register: "Create your account",
    forgot: "Reset your password",
  }[mode];
  const action = {
    login: "Log in",
    register: "Sign up",
    forgot: "Send reset link",
  }[mode];

  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (mode === "forgot") {
      const email = new FormData(e.currentTarget).get("email");
      try {
        const { data } = await Axios.post(summeryApi.forgotPassword.url, {
          email,
        });
        alert(data.message);
      } catch {
        setError("Couldn’t send the link. Please try again later.");
      }
      return;
    }
    if (signup && password !== confirm)
      return setError("Passwords don’t match.");
    if (signup && !/^\d{10}$/.test(String(new FormData(e.currentTarget).get("phoneNumber"))))
      return setError("Phone number must be exactly 10 digits.");

    const body = Object.fromEntries(new FormData(e.currentTarget));
    delete body.confirmPassword;
    setBusy(true);
    try {
      const { data } = await Axios.post(summeryApi[mode].url, body);
      if (signup) return router.push("/login");

      setAccessToken(data.accessToken);
      const home: Record<string, string> = {
        admin: "/admin/analytics",
        biker: "/rider",
      };
      router.push(home[data.user.role] ?? "/users");
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleGoogle() {
    // TODO: connect Google sign-in here
  }

  return (
    <div className="au">
      <style>{css}</style>
      <Link href="/" className="back">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        Back
      </Link>
      <Showcase />
      <main className="main">
        <form key={mode} onSubmit={handleSubmit}>
          <h1>{title}</h1>
          {signup && <Field name="fullname" label="Full name" auto="name" placeholder="Abebe Temesgen" />}
          <Field name="email" label="Email" type="email" auto="email" placeholder="you@gmail.com" />
          {signup && (
            <Field
              name="phoneNumber"
              label="Phone number"
              placeholder="09XXXXXXXX"
              type="tel"
              auto="tel"
            />
          )}
          {mode === "login" && (
            <>
              <Field
                name="password"
                label="Password"
                placeholder="Enter your password"
                type="password"
                auto="current-password"
              />
              <Link href="/forgot-password" className="forgot">
                Forgot password?
              </Link>
            </>
          )}
          {signup && (
            <>
              <div>
                <Field
                  name="password"
                  label="Password"
                  placeholder="At least 8 characters"
                  type="password"
                  auto="new-password"
                  value={password}
                  onChange={setPassword}
                />
                <div className="meter" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <i
                      key={n}
                      style={
                        password && n <= strength.level
                          ? { background: strength.color }
                          : undefined
                      }
                    />
                  ))}
                </div>
                <p className="hint" aria-live="polite">
                  {password && (
                    <b style={{ color: strength.color }}>{strength.label}. </b>
                  )}
                  {password.length >= 8
                    ? "✓ At least 8 characters"
                    : `○ At least 8 characters (${password.length}/8)`}
                </p>
              </div>
              <div>
                <Field
                  name="confirmPassword"
                  label="Confirm password"
                  placeholder="Re-enter your password"
                  type="password"
                  auto="new-password"
                  value={confirm}
                  onChange={setConfirm}
                />
                {confirm && (
                  <p
                    className="hint"
                    role="status"
                    style={{
                      color: confirm === password ? "#1f7a46" : "#b23a2b",
                    }}
                  >
                    {confirm === password
                      ? "✓ Passwords match"
                      : "Passwords don’t match"}
                  </p>
                )}
              </div>
            </>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary" disabled={busy}>
            {busy ? "Please wait…" : action}
          </button>
          {mode !== "forgot" && (
            <>
              <p className="or">or</p>
              <button type="button" className="google" onClick={handleGoogle}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M45 24.5c0-1.6-.1-3-.4-4.500H24v8.500h11.800c-.5 2.700-2 5-4.400 6.600v5.500h7.100c4.100-3.800 6.500-9.400 6.500-16.100z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 46c5.900 0 10.900-2 14.500-5.400l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.300-9H4.300v5.700C8 41 15.400 46 24 46z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M11.700 28.200a13 13 0 010-8.400v-5.700H4.300a22 22 0 000 19.800z"
                  />
                  <path
                    fill="#EA4335"
                    d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300C34.900 4.200 29.900 2 24 2 15.400 2 8 7 4.3 14.100l7.4 5.700c1.800-5.200 6.600-9 12.3-9z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}
          <p className="foot">
            {mode === "login"
              ? "New here? "
              : signup
              ? "Already have an account? "
              : "Remembered it? "}
            <Link href={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? "Sign up" : "Log in"}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
