"use client";

import { useEffect, useState } from "react";
import { FaFacebookF, FaInstagram, FaTelegram, FaTiktok } from "react-icons/fa6";

// Change these to your own details
const BRAND = "Your Delivery";
const PHONE = "+251 900 000 000";
const EMAIL = "hello@example.com";

// Replace with your own page links
const SOCIALS = [
  { name: "Facebook", url: "https://facebook.com/", Icon: FaFacebookF },
  { name: "Telegram", url: "https://t.me/", Icon: FaTelegram },
  { name: "Instagram", url: "https://instagram.com/", Icon: FaInstagram },
  { name: "TikTok", url: "https://tiktok.com/", Icon: FaTiktok },
];

const steps = [
  ["Request a pickup", "Enter the pickup and drop-off addresses, the recipient and what you’re sending."],
  ["Get your price", "We check the distance and weight, then show the fee on your order."],
  ["Pay and upload", "Send the amount and upload your receipt for us to approve."],
  ["Follow the delivery", "See when a rider accepts, picks up and delivers your item."],
];

const faqs = [
  ["How is the price calculated?", "It depends on the distance and the weight of your item. You see the amount before you pay."],
  ["How do I pay?", "Pay the quoted amount, then upload a photo of your receipt on the order page."],
  ["Can I see my past orders?", "Yes. Your history can be filtered by 7, 30 or 90 days, or this year."],
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&display=swap');
.lp{--green:#143d2b;--cream:#f5ecd2;--bg:#f8f8f4;--ink:#1c2620;--mute:#55625a;--line:#dcded5;
  background:var(--bg);color:var(--ink);font:400 17px/1.65 Manrope,system-ui,sans-serif}
.lp *{box-sizing:border-box;margin:0;padding:0}
.lp a{color:inherit;text-decoration:none}
.lp a:focus-visible,.lp button:focus-visible,.lp summary:focus-visible{outline:3px solid #c59a3d;outline-offset:3px}
.lp .art{display:block;width:100%;height:auto;max-width:500px;margin:auto}
.lp h1,.lp h2,.lp h3{line-height:1.15;letter-spacing:-.02em;color:var(--green)}
.lp h1{font-size:clamp(2.4rem,5.5vw,4.2rem);font-weight:800}
.lp h2{font-size:clamp(1.7rem,3vw,2.4rem);font-weight:800}
.lp h3{font-size:1.15rem}
.wrap{max-width:1140px;margin:auto;padding:0 24px}
html{scroll-behavior:smooth}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.lp section{scroll-margin-top:70px}
.top{position:sticky;top:0;z-index:10;background:var(--bg);border-bottom:1px solid var(--line)}
.nav{position:relative;display:flex;align-items:center;justify-content:space-between;min-height:64px}
.logo{font-weight:800;font-size:1.2rem;color:var(--green)}
.menu{display:flex;align-items:center;gap:26px;font-size:.95rem;font-weight:500}
.lp .btn{display:inline-block;padding:7px 15px;border-radius:6px;font-size:.9rem;font-weight:700;border:1.5px solid var(--green);color:var(--green)}
.lp .btn.solid{background:var(--green);color:var(--cream)}
.lp .btn:hover{filter:brightness(1.2)}
.lp .menu .btn + .btn{margin-left:-16px}
.burger{display:none;background:none;border:0;font-size:1.5rem;color:var(--green);cursor:pointer;width:40px;height:40px}
.hero{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center;padding-top:40px;padding-bottom:88px}
.hero p{font-size:1.15rem;color:var(--mute);max-width:46ch;margin:22px 0 30px}
.sec{padding-top:80px;padding-bottom:80px}
.steps{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:40px;counter-reset:s}
.steps li{counter-increment:s;border-top:2px solid var(--green);padding-top:18px}
.steps li::before{content:counter(s);font-weight:800;font-size:2rem;color:var(--green)}
.steps p{color:var(--mute);margin-top:8px}
.band{background:var(--green);color:var(--cream)}
.band h2,.band h3{color:var(--cream)}
.split{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center}
.row{border-bottom:1px solid #f5ecd233;padding:20px 0}
.faq{display:grid;grid-template-columns:1fr 1.6fr;gap:48px}
.faq details{border-bottom:1px solid var(--line);padding:18px 0}
.faq summary{cursor:pointer;font-weight:700}
.faq details p{color:var(--mute);margin-top:10px}
.cta{text-align:center;border-top:1px solid var(--line)}
.cta .btn{margin-top:26px}
.foot{display:grid;grid-template-columns:2fr 1fr 1fr;gap:32px;padding-top:56px;padding-bottom:32px}
.foot a,.foot p{display:block;opacity:.85;margin-top:8px}
.socials{display:flex;gap:10px;margin-top:18px}
.lp .foot .socials a{display:flex;align-items:center;justify-content:center;width:36px;height:36px;margin:0;border:1px solid #f5ecd255;border-radius:50%;opacity:1}
.lp .foot .socials a:hover{background:var(--cream);color:var(--green)}
.copy{border-top:1px solid #f5ecd233;padding-top:20px;padding-bottom:24px;font-size:.9rem}
@media(max-width:860px){
  .burger{display:block}
  .menu{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:flex-start;gap:14px;padding:18px 24px 22px;background:var(--bg);border-bottom:1px solid var(--line)}
  .menu.open{display:flex}
  .lp .menu .btn + .btn{margin-left:0}
  .hero,.split,.faq,.foot{grid-template-columns:1fr;gap:32px}
  .steps{grid-template-columns:1fr 1fr}
}
@media(max-width:520px){.steps{grid-template-columns:1fr}}
`;

function RiderArt() {
  return (
    <svg className="art" viewBox="0 0 480 390" role="img" aria-label="Rider delivering a parcel on a scooter">
      <path d="M20 372h440M14 210h60M30 240h34" stroke="#143d2b" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".35" />
      <g fill="#f8f8f4" stroke="#1c2620" strokeWidth="18">
        <circle cx="120" cy="320" r="42" /><circle cx="382" cy="320" r="42" />
      </g>
      <path d="M68 310q4-72 76-72h70q22 0 30 30l12 40h62l30-118 32 8-12 70q42 10 50 60h-48q-34-38-70 2l-10 14H172q-8-48-52-48-32 0-52 14Z" fill="#143d2b" />
      <path d="M346 196l-12-32h-28" stroke="#1c2620" strokeWidth="11" strokeLinecap="round" fill="none" />
      <rect x="140" y="218" width="112" height="22" rx="11" fill="#1c2620" />
      <rect x="62" y="132" width="100" height="100" rx="10" fill="#d9b56a" />
      <path d="M100 132h24v44l-12-9-12 9Z" fill="#f5ecd2" />
      <path d="M205 222l76 8 8 66h30" stroke="#35473c" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M195 214q0-88 56-96l30 24-28 78Z" fill="#2f7251" />
      <path d="M256 144l24 42 36-20" stroke="#2f7251" strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="318" cy="165" r="10" fill="#a9714b" />
      <circle cx="270" cy="88" r="30" fill="#a9714b" />
      <path d="M236 92q-2-48 40-48t38 40h-34l-12 26q-22 0-32-18Z" fill="#143d2b" />
    </svg>
  );
}

function TrackArt() {
  return (
    <svg className="art" viewBox="0 0 440 360" role="img" aria-label="Parcel travelling along a route to a map pin">
      <path d="M90 270C90 150 230 300 250 190S320 130 340 130" stroke="#f5ecd2" strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" fill="none" />
      <path d="M340 30c-34 0-60 26-60 58 0 42 60 92 60 92s60-50 60-92c0-32-26-58-60-58Z" fill="#f5ecd2" />
      <circle cx="340" cy="88" r="22" fill="#143d2b" />
      <path d="M90 190l68 34-68 34-68-34Z" fill="#ecd29a" />
      <path d="M22 224l68 34v76l-68-34Z" fill="#d9b56a" />
      <path d="M158 224l-68 34v76l68-34Z" fill="#b99249" />
      <path d="M48 211l68 34v30l-18 9v-30l-68-34Z" fill="#f5ecd2" />
    </svg>
  );
}

function FaqArt() {
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Customer questions about price and payment, answered on a phone"
      style={{ display: "block", width: "100%", maxWidth: 340, marginTop: 28 }}>
      {/* phone */}
      <rect x="110" y="30" width="140" height="250" rx="22" fill="#143d2b" />
      <rect x="120" y="50" width="120" height="208" rx="8" fill="#f8f8f4" />
      <rect x="160" y="38" width="40" height="5" rx="2.5" fill="#f5ecd2" />
      {/* parcel and price on screen */}
      <path d="M180 78l36 17-36 17-36-17Z" fill="#ecd29a" />
      <path d="M144 95l36 17v42l-36-17Z" fill="#d9b56a" />
      <path d="M216 95l-36 17v42l36-17Z" fill="#b99249" />
      <rect x="138" y="178" width="84" height="10" rx="5" fill="#c7cbc0" />
      <rect x="150" y="196" width="60" height="10" rx="5" fill="#c7cbc0" />
      <rect x="138" y="222" width="84" height="22" rx="6" fill="#143d2b" />
      <path d="M170 233l7 6 13-12" stroke="#f5ecd2" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* question bubble */}
      <path d="M20 70h92v62H58l-22 18v-18H20Z" fill="#f5ecd2" stroke="#143d2b" strokeWidth="3" strokeLinejoin="round" />
      <path d="M55 90q0-10 11-10t11 9q0 7-11 11v6" stroke="#143d2b" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="66" cy="119" r="3.5" fill="#143d2b" />
      {/* answer bubble */}
      <path d="M250 160h92v62h-18v18l-22-18h-52Z" fill="#2f7251" />
      <path d="M278 190l13 12 25-25" stroke="#f5ecd2" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LandingPage() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const [year, setYear] = useState<number>();
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <div className="lp">
      <style>{css}</style>

      <header className="top">
        <div className="wrap nav">
          <a href="/" className="logo">{BRAND}</a>
          <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? "✕" : "☰"}
          </button>
          <nav id="menu" className={open ? "menu open" : "menu"}>
            <a href="#how" onClick={close}>How it works</a>
            <a href="#service" onClick={close}>Our service</a>
            <a href="#faq" onClick={close}>Questions</a>
            <a className="btn" href="/login">Log in</a>
            <a className="btn solid" href="/register">Sign up</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="wrap hero">
          <div>
            <h1>Send it across town without leaving your door.</h1>
            <p>Tell us where to collect and where to deliver. A rider takes it from there, and you can follow each step.</p>
            <a className="btn solid" href="/register">Send a parcel</a>
          </div>
          <RiderArt />
        </section>

        <section id="how" className="wrap sec">
          <h2>How a delivery works</h2>
          <ol className="steps">
            {steps.map(([title, text]) => (
              <li key={title}><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>

        <section id="service" className="band">
          <div className="wrap sec split">
            <TrackArt />
            <div>
              <h2>Clear from pickup to drop-off</h2>
              <div className="row"><h3>A price for your order</h3><p>Based on your item’s weight and the distance it travels.</p></div>
              <div className="row"><h3>Registered riders</h3><p>Every rider’s account is created by our admin team.</p></div>
              <div className="row"><h3>Status you can check</h3><p>Know whether your order is accepted, on the way or delivered.</p></div>
            </div>
          </div>
        </section>

        <section id="faq" className="wrap sec faq">
          <div>
            <h2>Common questions</h2>
            <FaqArt />
          </div>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section className="wrap sec cta">
          <h2>Have something to send?</h2>
          <a className="btn solid" href="/register">Create your account</a>
        </section>
      </main>

      <footer className="band">
        <div className="wrap foot">
          <div><h3>{BRAND}</h3><p>Parcel pickup and delivery by motorbike riders.</p>
            <div className="socials">
              {SOCIALS.map(({ name, url, Icon }) => (
                <a key={name} href={url} aria-label={name} target="_blank" rel="noreferrer"><Icon aria-hidden="true" /></a>
              ))}
            </div></div>
          <div><h3>Company</h3><a href="#how">How it works</a><a href="#service">Our service</a><a href="#faq">Questions</a></div>
          <div><h3>Contact</h3><a href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
        </div>
        <div className="wrap copy">© {year} {BRAND}. All rights reserved.</div>
      </footer>
    </div>
  );
}