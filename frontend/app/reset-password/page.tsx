"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import summeryApi from "../../common/summeryApi.js";
import Axios from "../../utils/Axios.js";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const input = "h-10 w-full rounded-lg border border-slate-300 px-3";

  return (
    <form className="mx-auto mt-24 max-w-sm space-y-3 px-4" onSubmit={async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const password = f.get("password");
      if (password !== f.get("confirm")) return setError("Passwords don’t match.");
      try {
        await Axios.post(summeryApi.resetPassword.url, { token: window.location.hash.slice(1), password });
        router.push("/login");
      } catch (err: any) {
        setError(err.response?.data?.message ?? "Couldn’t reset your password.");
      }
    }}>
      <h1 className="text-2xl font-bold text-[#143d2b]">Set a new password</h1>
      <input className={input} name="password" type="password" minLength={8} required placeholder="New password" aria-label="New password" />
      <input className={input} name="confirm" type="password" minLength={8} required placeholder="Confirm password" aria-label="Confirm password" />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="h-10 w-full rounded-lg bg-[#143d2b] font-bold text-[#f5ecd2]">Update password</button>
    </form>
  );
}