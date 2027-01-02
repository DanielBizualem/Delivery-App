"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { FaCamera, FaDesktop, FaMobileScreen, FaRegUser } from "react-icons/fa6";
import summeryApi from "../common/summeryApi.js";
import Axios from "../utils/Axios.js";
import { message } from "./admin/store";

type Profile = { email: string; phoneNumber: string; photoUrl?: string | null };
type Device = { sessionId: string; deviceName: string | null; ipAddress: string | null; lastUsedAt: string; current: boolean };

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#143d2b] focus:outline-none focus:ring-2 focus:ring-[#143d2b]/20";
const primary = "cursor-pointer rounded-lg bg-[#143d2b] px-4 py-2 text-sm font-semibold text-[#f5ecd2] hover:bg-[#1d5239] disabled:opacity-50";
const secondary = "cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

function deviceInfo(raw: string | null) {
  const ua = raw ?? "";
  const find = (list: [RegExp, string][]) => list.find(([re]) => re.test(ua))?.[1];
  const browser = find([[/Edg/, "Edge"], [/OPR/, "Opera"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"], [/Postman/, "Postman"]]);
  const os = find([[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/Mac OS/, "Mac"], [/Linux/, "Linux"]]);
  const name = browser && os ? `${browser} on ${os}` : browser ?? os ?? (ua.slice(0, 30) || "Unknown device");
  return { name, mobile: /iPhone|Android|Mobile/.test(ua) };
}

function lastActive(date: string) {
  const min = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (min < 5) return "Active now";
  if (min < 60) return `${min} minutes ago`;
  if (min < 1440) return `${Math.floor(min / 60)} h ago`;
  return new Date(date).toLocaleDateString("en-US", { dateStyle: "medium" });
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-slate-200 py-8 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{text}</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">{children}</div>
    </section>
  );
}

function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input {...props} className={`${input} mt-1`} />
    </label>
  );
}

export default function ProfileSettings() {
  const [user, setUser] = useState<Profile>();
  const [devices, setDevices] = useState<Device[]>([]);
  const [note, setNote] = useState<{ text: string; ok: boolean }>();
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  const [confirming, setConfirming] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([Axios.get(summeryApi.profile.url), Axios.get(summeryApi.profileSessions.url)]);
    setUser(p.data);
    setDevices([...s.data].sort((a: Device, b: Device) => Number(b.current) - Number(a.current)));
  }, []);

  useEffect(() => { load().catch((e) => setNote({ text: message(e), ok: false })); }, [load]);

  useEffect(() => {
    if (!photo) return setPreview("");
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function act(task: () => Promise<unknown>, success: string) {
    setBusy(true);
    setNote(undefined);
    try {
      await task();
      await load();
      setNote({ text: success, ok: true });
      return true;
    } catch (e) {
      setNote({ text: message(e), ok: false });
      return false;
    } finally {
      setBusy(false);
      setConfirming("");
    }
  }

  function choose(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2_000_000) {
      return setNote({ text: "Choose a JPG, PNG or WebP under 2 MB", ok: false });
    }
    setNote(undefined);
    setPhoto(file);
  }

  async function savePhoto() {
    if (!photo) return;
    const body = new FormData();
    body.append("photo", photo);
    const done = await act(() => Axios.post(summeryApi.profilePhoto.url, body, { headers: { "Content-Type": "multipart/form-data" } }), "Photo updated");
    if (done) {
      setPhoto(undefined);
      window.dispatchEvent(new Event("profile-updated")); // refresh the header photo
    }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (await act(() => Axios.patch(summeryApi.profile.url, data), "Changes saved")) {
      for (const name of ["newPassword", "currentPassword"]) (form.elements.namedItem(name) as HTMLInputElement).value = "";
    }
  }

  const logoutDevice = (id: string) => Axios.delete(`${summeryApi.profileSessions.url}/${id}`);
  const others = devices.filter((d) => !d.current);
  const src = preview || user?.photoUrl;

  return (
    <div className="max-w-5xl">
      <h1 className="mb-5 text-xl font-bold tracking-tight text-slate-900">Profile settings</h1>
      {note && (
        <p role="status" className={`mb-4 rounded-lg px-4 py-3 text-sm ${note.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
          {note.text}
        </p>
      )}
      {!user ? <p className="text-slate-500">{note ? "Profile couldn’t be loaded." : "Loading…"}</p> : (
        <>
          <Section title="Profile photo" text="JPG, PNG or WebP, up to 2 MB.">
            <div className="flex flex-wrap items-center gap-5">
              <button type="button" aria-label="Choose a photo" onClick={() => fileRef.current?.click()} className="relative size-24 shrink-0 cursor-pointer">
                <span className="flex size-full items-center justify-center overflow-hidden rounded-full bg-[#f5ecd2] text-2xl text-[#143d2b]">
                  {src ? <img src={src} alt="Profile preview" className="size-full object-cover" /> : <FaRegUser />}
                </span>
                <span className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#143d2b] text-xs text-[#f5ecd2]"><FaCamera /></span>
              </button>
              <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp"
                onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
              {photo ? (
                <div className="flex gap-2">
                  <button className={primary} disabled={busy} onClick={savePhoto}>{busy ? "Uploading…" : "Save photo"}</button>
                  <button className={secondary} disabled={busy} onClick={() => setPhoto(undefined)}>Cancel</button>
                </div>
              ) : (
                <button className={secondary} onClick={() => fileRef.current?.click()}>{user.photoUrl ? "Change photo" : "Upload photo"}</button>
              )}
            </div>
          </Section>

          <form onSubmit={save}>
            <Section title="Account details" text="Used to sign in and to contact you.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone number" name="phoneNumber" type="tel" defaultValue={user.phoneNumber} required />
                <Field label="Email" name="email" type="email" defaultValue={user.email} required />
              </div>
            </Section>
            <Section title="Password" text="A new password logs out your other devices.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password (optional)" name="newPassword" type="password" minLength={8} maxLength={72} autoComplete="new-password" />
                <Field label="Current password" name="currentPassword" type="password" required autoComplete="current-password" />
              </div>
              <p className="mt-2 text-xs text-slate-500">Your current password is needed to save any change.</p>
              <div className="mt-4 flex justify-end">
                <button className={primary} disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
              </div>
            </Section>
          </form>

          <Section title="Your devices" text="Log out any device you don’t recognize, then change your password.">
            <ul className="divide-y divide-slate-100">
              {devices.map((d) => {
                const { name, mobile } = deviceInfo(d.deviceName);
                return (
                  <li key={d.sessionId} className="flex flex-wrap items-center gap-3 py-3 first:pt-0">
                    <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                      {mobile ? <FaMobileScreen /> : <FaDesktop />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900">{name}</p>
                      <p className="text-xs text-slate-500">{lastActive(d.lastUsedAt)}{d.ipAddress && `, IP ${d.ipAddress.replace("::ffff:", "")}`}</p>
                    </div>
                    {d.current ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">This device</span>
                    ) : confirming === d.sessionId ? (
                      <div className="flex gap-2">
                        <button className={`${secondary} !text-red-600`} disabled={busy} onClick={() => act(() => logoutDevice(d.sessionId), "Device logged out")}>Confirm log out</button>
                        <button className={secondary} disabled={busy} onClick={() => setConfirming("")}>Cancel</button>
                      </div>
                    ) : (
                      <button className={secondary} disabled={busy} onClick={() => setConfirming(d.sessionId)}>Log out</button>
                    )}
                  </li>
                );
              })}
            </ul>
            {others.length > 1 && (
              <div className="mt-3 flex justify-end gap-2">
                {confirming === "all" ? (
                  <>
                    <button className={`${secondary} !text-red-600`} disabled={busy}
                      onClick={() => act(() => Promise.all(others.map((d) => logoutDevice(d.sessionId))), "Other devices logged out")}>Confirm log out all</button>
                    <button className={secondary} disabled={busy} onClick={() => setConfirming("")}>Cancel</button>
                  </>
                ) : (
                  <button className={`${secondary} !text-red-600`} onClick={() => setConfirming("all")}>Log out all other devices</button>
                )}
              </div>
            )}
          </Section>
        </>
      )}
    </div>
  );
}