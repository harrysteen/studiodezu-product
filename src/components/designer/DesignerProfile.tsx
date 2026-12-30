"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { PageMain } from "@/components/PageMain";
import { cn } from "@/lib/cn";
import { PROFILE_THEMES, useDesigner } from "@/lib/designer";

const input = "box-border min-h-11 w-full rounded-[10px] border border-line-input bg-surface px-3 text-[15px] font-normal";
const lbl = "flex flex-col gap-1.5 text-[14.5px] font-semibold";
const card = "flex flex-col rounded-2xl border border-line bg-surface px-[22px] py-5";
const check = "size-[18px] flex-none accent-[#2a0b4b]";

const CITIES = ["Hyderabad, India", "Bengaluru, India", "Remote, India", "New York, USA", "Remote, USA"];
const HOURS = ["9 am – 6 pm IST", "10 am – 7 pm IST", "11 am – 8 pm IST", "12 pm – 9 pm IST (overlaps US mornings)", "9 am – 5 pm EST"];
const IDEAS = ["Photography", "Reading", "Travel", "Cooking", "Gaming", "Music", "Painting", "Cricket", "Yoga", "Films", "Pottery", "Dance"];
const LINKS = [
  ["portfolio", "Portfolio website", "https://"],
  ["behance", "Behance or Dribbble", "https://behance.net/..."],
  ["linkedin", "LinkedIn", "https://linkedin.com/in/..."],
  ["figma", "Figma profile", "https://figma.com/@..."],
  ["playlist", "A playlist for the studio", "Spotify or YouTube link"],
] as const;
const FOCUS = ["No focus time", "10 am – 12 pm", "2 pm – 4 pm", "4 pm – 6 pm"];
const DIGEST = ["Every morning at 9:30 am", "Every evening at 6 pm", "Only on Mondays", "Off"];

/** A light tint of a hex colour, for chips on the profile card. */
function tint(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const m = (c: number) => Math.round(c + (255 - c) * 0.86);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

function Connector({
  badge, badgeCls, title, on, onToggle, connectLabel, linkLabel, link, onLink, placeholder, error, options,
}: {
  badge: string; badgeCls: string; title: string; on: boolean; onToggle: () => void; connectLabel: string;
  linkLabel: string; link: string; onLink: (v: string) => void; placeholder: string; error: string | false;
  options: { name: string; line: string; on: boolean; toggle: () => void }[];
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <span aria-hidden="true" className={cn("flex size-10 items-center justify-center rounded-[10px] text-[13px] font-bold", badgeCls)}>{badge}</span>
          <span className="flex flex-col">
            <span className="text-base font-bold">{title}</span>
            <span className="text-[13.5px] text-muted">{on ? (title === "Google Calendar" ? "Connected · syncing both ways" : "Connected") : "Not connected yet"}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={onToggle}
          className={cn("min-h-11 cursor-pointer rounded-[10px] px-4 text-[14.5px] font-bold", on ? "border border-line-input bg-surface text-ink-3" : "border border-accent bg-surface text-accent")}
        >
          {on ? "Disconnect" : connectLabel}
        </button>
      </div>
      <label className={cn(lbl, "text-sm")}>
        {linkLabel}
        <input type="url" value={link} onChange={(e) => onLink(e.target.value)} placeholder={placeholder} className={cn(input, error && "border-danger-dot shadow-[0_0_0_1px_#d92d20]")} />
      </label>
      {error && <span className="text-[13.5px] font-semibold text-danger">{error}</span>}
      {on && (
        <div className="flex flex-col gap-2 pt-1">
          {options.map((o) => (
            <label key={o.name} className="flex cursor-pointer items-start gap-2.5 text-[14.5px]">
              <input type="checkbox" checked={o.on} onChange={o.toggle} className={cn(check, "mt-0.5")} />
              <span className="flex flex-col">
                <span className="font-semibold">{o.name}</span>
                <span className="text-[13px] text-muted">{o.line}</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function DesignerProfile() {
  const { profile, setProfile, themeColor: theme, shownName } = useDesigner();
  const soft = tint(theme);
  const [f, setF] = useState({
    calLink: "", drvLink: "", tools: "Figma, Procreate", learning: "Motion design", askMe: "", inspo: "", music: "",
    bday: "", showBday: true, drink: "Chai", fact: "", focus: "2 pm – 4 pm", digest: "Every morning at 9:30 am",
    portfolio: "", behance: "", linkedin: "", figma: "", playlist: "",
  });
  const [hobbies, setHobbies] = useState(["Sketching", "Badminton"]);
  const [draft, setDraft] = useState("");
  const [calOn, setCalOn] = useState(false);
  const [drvOn, setDrvOn] = useState(false);
  const [cal, setCal] = useState({ pull: true, push: true, busy: false });
  const [drv, setDrv] = useState({ attach: true, save: false });
  const [toast, setToast] = useState("");
  const [errors, setErrors] = useState(false);

  const set = (k: keyof typeof f) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setToast("");
  };
  const calBad = !!f.calLink && !/^https:\/\/calendar\.google\.com\//.test(f.calLink.trim());
  const drvBad = !!f.drvLink && !/^https:\/\/drive\.google\.com\//.test(f.drvLink.trim());
  const calErr = errors && calBad ? "This should be a Google Calendar link, starting with https://calendar.google.com" : false;
  const drvErr = errors && drvBad ? "This should be a Google Drive folder link, starting with https://drive.google.com" : false;

  const steps: [string, boolean][] = [
    ["Photo", !!profile.photo],
    ["About you", profile.bio.trim().length >= 20],
    ["Calendar", calOn],
    ["Drive", drvOn],
    ["Hobbies", hobbies.length > 0],
  ];
  const done = steps.filter((s) => s[1]).length;
  const pct = Math.round((done / steps.length) * 100);

  function addHobby(name: string) {
    const n = name.trim();
    if (!n) return;
    if (!hobbies.some((h) => h.toLowerCase() === n.toLowerCase())) setHobbies(hobbies.concat(n.slice(0, 30)));
    setDraft("");
    setToast("");
  }

  function save() {
    if (calBad || drvBad) {
      setErrors(true);
      setToast("");
      return;
    }
    if (!profile.name.trim()) setProfile({ name: "Sunny Reddy" });
    setErrors(false);
    setToast("Profile saved. Your card is updated for the team.");
  }

  const fmtBday = (d: string) => {
    if (!d) return "";
    const [, m, day] = d.split("-").map(Number);
    return new Date(2000, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "long" });
  };
  const facts = [
    ["Ask me about", f.askMe], ["Learning", f.learning], ["Tools", f.tools], ["Inspired by", f.inspo],
    ["Listening to", f.music], ["Drink", f.drink], ["Birthday", f.showBday ? fmtBday(f.bday) : ""], ["Fun fact", f.fact],
  ].filter((x) => x[1]);

  const avatar = (size: number, ring?: boolean) =>
    profile.photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={profile.photo} alt="Your profile picture" className={cn("flex-none rounded-full object-cover", ring && "border-4 border-surface")} style={{ width: size, height: size }} />
    ) : (
      <span
        aria-label="No photo yet"
        className={cn("flex flex-none items-center justify-center rounded-full font-bold text-white", ring && "border-4 border-surface")}
        style={{ width: size, height: size, background: theme, fontSize: Math.round(size * 0.38) }}
      >
        {(shownName[0] || "S").toUpperCase()}
      </span>
    );

  return (
    <PageMain maxWidth={1180} className="gap-[18px] px-9 pt-7 pb-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-sm text-muted">Welcome to Studio Dezu OS</p>
          <h1 className="m-0 text-[40px] leading-[1.1] font-semibold">Make it yours, {shownName}</h1>
          <p className="mt-0.5 mb-0 max-w-[620px] text-[15px] text-ink-3">
            Add a photo, a few lines about you and your Google links. The team sees your profile card, and your calendar and Drive sync into the app.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/designer" className="inline-flex min-h-11 items-center px-3.5 text-[15px] font-semibold text-ink-3 no-underline">Skip for now</Link>
          <button type="button" onClick={save} className="min-h-[46px] cursor-pointer rounded-[10px] border-0 bg-accent px-5 text-[15.5px] font-bold text-white hover:bg-accent-hover">
            Save profile
          </button>
        </div>
      </header>

      {toast && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-xl bg-lime-soft px-4 py-3 text-[15px] font-semibold text-violet-dark">
          {toast}
          <Link href="/designer" className="font-bold">Go to my dashboard</Link>
        </div>
      )}
      {errors && (calErr || drvErr) && (
        <div role="alert" className="rounded-xl border border-danger-line bg-danger-faint px-4 py-3 text-[15px] font-semibold text-danger">
          Please check the fields marked in red before saving.
        </div>
      )}

      <section aria-label="Profile progress" className="flex flex-wrap items-center gap-[18px] rounded-2xl border border-line bg-surface px-5 py-4">
        <div className="flex flex-[1_1_260px] flex-col gap-2">
          <span className="flex justify-between text-[14.5px] font-semibold">
            <span>Your profile is {pct}% complete</span>
            <span className="font-medium text-muted">{done} of {steps.length} done</span>
          </span>
          <span className="block h-2.5 overflow-hidden rounded-md bg-track">
            <span className="block h-full rounded-md bg-lime transition-[width]" style={{ width: `${pct}%` }} />
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {steps.map(([name, ok]) => (
            <span key={name} className={cn("inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold", ok ? "bg-lime-soft text-violet-deep" : "bg-seg text-muted")}>
              {ok ? "✓" : "○"} {name}
            </span>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-[18px]">
          {/* About you */}
          <section aria-labelledby="h-about" className={cn(card, "gap-4")}>
            <h2 id="h-about" className="m-0 text-[19px]">About you</h2>
            <div className="flex flex-wrap items-center gap-[18px]">
              {avatar(104)}
              <div className="flex flex-col gap-2">
                <span className="text-[15px] font-semibold">Profile picture</span>
                <div className="flex flex-wrap gap-2">
                  <label className="relative inline-flex min-h-11 cursor-pointer items-center rounded-[10px] border border-accent px-3.5 text-[14.5px] font-bold text-accent">
                    {profile.photo ? "Change photo" : "Upload a photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute size-px opacity-0"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setProfile({ photo: URL.createObjectURL(file) });
                      }}
                    />
                  </label>
                  {profile.photo && (
                    <button type="button" onClick={() => setProfile({ photo: "" })} className="min-h-11 cursor-pointer border-0 bg-transparent px-3 text-[14.5px] font-semibold text-danger">Remove</button>
                  )}
                </div>
                <span className="text-[13px] text-muted">A square photo works best. JPG or PNG.</span>
              </div>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
              <label className={lbl}>Full name<input value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} className={input} /></label>
              <label className={lbl}>What should we call you?<input value={profile.nick} onChange={(e) => setProfile({ nick: e.target.value })} placeholder="A nickname, if you have one" className={input} /></label>
              <label className={lbl}>
                <span>Pronouns <span className="text-[13px] font-normal text-muted">Optional</span></span>
                <input value={profile.pronouns} onChange={(e) => setProfile({ pronouns: e.target.value })} placeholder="For example she/her, he/him, they/them" className={input} />
              </label>
              <div className={lbl}>
                Role
                <span className="flex min-h-11 items-center justify-between rounded-[10px] bg-seg px-3 font-medium text-ink-3">
                  UI/UX designer<span className="text-[12.5px] text-muted">Set by HR</span>
                </span>
              </div>
              <label className={lbl}>Where you work from
                <select value={profile.city} onChange={(e) => setProfile({ city: e.target.value })} className={input}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
              </label>
              <label className={lbl}>Usual working hours
                <select value={profile.hours} onChange={(e) => setProfile({ hours: e.target.value })} className={input}>{HOURS.map((c) => <option key={c}>{c}</option>)}</select>
              </label>
            </div>
            <label className={lbl}>
              A few lines about you
              <textarea
                value={profile.bio}
                maxLength={300}
                onChange={(e) => setProfile({ bio: e.target.value })}
                placeholder="What you love designing, what you're great at, and what people should come to you for"
                className={cn(input, "min-h-24 resize-y py-2.5 leading-[1.45]")}
              />
              <span className="text-right text-[13px] font-normal text-muted">{profile.bio.length} / 300</span>
            </label>
          </section>

          {/* Google */}
          <section aria-labelledby="h-google" className={cn(card, "gap-4")}>
            <div className="flex flex-col gap-1">
              <h2 id="h-google" className="m-0 text-[19px]">Google Drive and Calendar</h2>
              <p className="m-0 text-[14.5px] text-ink-3">Connect once and the app keeps things in sync for you.</p>
            </div>
            <Connector
              badge="CAL" badgeCls="bg-info-soft text-info" title="Google Calendar" on={calOn}
              onToggle={() => { setCalOn(!calOn); setToast(""); }} connectLabel="Connect Google Calendar"
              linkLabel="Calendar link or ID" link={f.calLink} onLink={set("calLink")} placeholder="https://calendar.google.com/calendar/..." error={calErr}
              options={([
                ["pull", "Show my Google events in the Dezu calendar", "So the team can see when you are busy"],
                ["push", "Add Dezu meetings and deadlines to my Google Calendar", "Client calls, reviews and milestones you are part of"],
                ["busy", "Show my personal events only as “Busy”", "Titles stay private"],
              ] as const).map(([k, name, line]) => ({ name, line, on: cal[k], toggle: () => setCal({ ...cal, [k]: !cal[k] }) }))}
            />
            <Connector
              badge="DRV" badgeCls="bg-success-soft text-success" title="Google Drive" on={drvOn}
              onToggle={() => { setDrvOn(!drvOn); setToast(""); }} connectLabel="Connect Google Drive"
              linkLabel="My work folder link" link={f.drvLink} onLink={set("drvLink")} placeholder="https://drive.google.com/drive/folders/..." error={drvErr}
              options={([
                ["attach", "Let me attach Drive files to tasks and daily updates", "Pick files straight from your Drive"],
                ["save", "Save files I upload in the app to my work folder", "Keeps a copy in the folder above"],
              ] as const).map(([k, name, line]) => ({ name, line, on: drv[k], toggle: () => setDrv({ ...drv, [k]: !drv[k] }) }))}
            />
            <details className="rounded-xl bg-cell-2 px-3.5 py-1">
              <summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-bold">
                Other links <span className="ml-2 text-[13.5px] font-normal text-muted">Portfolio, Behance, LinkedIn, Figma, a playlist</span>
              </summary>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 pt-1 pb-3.5">
                {LINKS.map(([k, name, hint]) => (
                  <label key={k} className={cn(lbl, "text-sm")}>{name}<input type="url" value={f[k]} onChange={(e) => set(k)(e.target.value)} placeholder={hint} className={input} /></label>
                ))}
              </div>
            </details>
          </section>

          {/* Fun stuff */}
          <section aria-labelledby="h-you" className={cn(card, "gap-[18px]")}>
            <div className="flex flex-col gap-1">
              <h2 id="h-you" className="m-0 text-[19px]">The fun stuff</h2>
              <p className="m-0 text-[14.5px] text-ink-3">Help the team get to know you. All optional.</p>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-[15px] font-semibold">Hobbies and interests</span>
              <div className="flex flex-wrap gap-1.5">
                {hobbies.map((h, i) => (
                  <span key={h} className="inline-flex min-h-[34px] items-center gap-1 rounded-full pr-1 pl-3 text-sm font-semibold" style={{ background: soft }}>
                    {h}
                    <button type="button" aria-label={`Remove ${h}`} onClick={() => setHobbies(hobbies.filter((_, j) => j !== i))} className="size-7 cursor-pointer rounded-full border-0 bg-transparent text-base leading-none">×</button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHobby(draft);
                    }
                  }}
                  placeholder="Type a hobby and press Enter"
                  aria-label="Add a hobby"
                  className={cn(input, "w-auto flex-[1_1_220px]")}
                />
                <button type="button" onClick={() => addHobby(draft)} className="min-h-11 cursor-pointer rounded-[10px] border border-line-input bg-surface px-4 text-[14.5px] font-bold">Add</button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-0.5 text-[13px] text-muted">Ideas:</span>
                {IDEAS.filter((x) => !hobbies.some((h) => h.toLowerCase() === x.toLowerCase())).slice(0, 8).map((name) => (
                  <button key={name} type="button" onClick={() => addHobby(name)} className="min-h-8 cursor-pointer rounded-full border border-dashed border-line-dash bg-transparent px-2.5 text-[13px]">+ {name}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
              <label className={lbl}>Favourite design tools<input value={f.tools} onChange={(e) => set("tools")(e.target.value)} placeholder="Figma, Procreate, Spline" className={input} /></label>
              <label className={lbl}>Currently learning<input value={f.learning} onChange={(e) => set("learning")(e.target.value)} placeholder="Motion design, 3D, Webflow" className={input} /></label>
              <label className={lbl}>Ask me about<input value={f.askMe} onChange={(e) => set("askMe")(e.target.value)} placeholder="Design systems, icon sets" className={input} /></label>
              <label className={lbl}>Designer or studio that inspires you<input value={f.inspo} onChange={(e) => set("inspo")(e.target.value)} className={input} /></label>
              <label className={lbl}>Music while you work<input value={f.music} onChange={(e) => set("music")(e.target.value)} placeholder="Lo-fi, Carnatic, A. R. Rahman" className={input} /></label>
              <label className={lbl}>Birthday<input type="date" value={f.bday} onChange={(e) => set("bday")(e.target.value)} className={input} /></label>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-[14.5px]">
              <input type="checkbox" checked={f.showBday} onChange={() => setF({ ...f, showBday: !f.showBday })} className={check} />
              Let the team see my birthday (day and month only), so we can celebrate
            </label>
            <div className="flex flex-col gap-2">
              <span className="text-[15px] font-semibold">Chai or coffee?</span>
              <div role="radiogroup" aria-label="Chai or coffee" className="flex flex-wrap gap-2">
                {["Chai", "Filter coffee", "Both, always", "Neither"].map((name) => {
                  const on = f.drink === name;
                  return (
                    <button key={name} type="button" role="radio" aria-checked={on} onClick={() => setF({ ...f, drink: name })} className={cn("min-h-11 cursor-pointer rounded-full px-4 text-[14.5px] font-semibold", on ? "border border-accent bg-accent text-white" : "border border-line-input bg-surface text-ink-2")}>
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className={lbl}>One fun fact about you<input value={f.fact} onChange={(e) => set("fact")(e.target.value)} placeholder="I once designed a logo on a train from Chennai to Delhi" className={input} /></label>
          </section>

          {/* Preferences */}
          <section aria-labelledby="h-prefs" className={cn(card, "gap-[18px]")}>
            <h2 id="h-prefs" className="m-0 text-[19px]">How the app works for you</h2>
            <div className="flex flex-col gap-2">
              <span className="text-[15px] font-semibold">Your colour</span>
              <span className="text-[13.5px] text-muted">Used for your avatar and your profile card.</span>
              <div role="radiogroup" aria-label="Your colour" className="flex flex-wrap gap-2.5">
                {PROFILE_THEMES.map((t) => {
                  const on = profile.theme === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={t.name}
                      onClick={() => setProfile({ theme: t.key })}
                      className="size-11 cursor-pointer rounded-full border-[3px] border-surface"
                      style={{ background: t.color, boxShadow: `0 0 0 ${on ? 2 : 1}px ${on ? t.color : "#e2dfe8"}` }}
                    />
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
              <label className={lbl}>Focus time, no meetings please
                <select value={f.focus} onChange={(e) => set("focus")(e.target.value)} className={input}>{FOCUS.map((o) => <option key={o}>{o}</option>)}</select>
              </label>
              <label className={lbl}>Daily summary of my tasks
                <select value={f.digest} onChange={(e) => set("digest")(e.target.value)} className={input}>{DIGEST.map((o) => <option key={o}>{o}</option>)}</select>
              </label>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-[14.5px]">
              <input type="checkbox" checked={profile.greet} onChange={() => setProfile({ greet: !profile.greet })} className={check} />
              Greet me by my nickname on my dashboard
            </label>
          </section>
        </div>

        {/* Live card */}
        <aside aria-labelledby="h-card" className="sticky top-5 flex min-w-0 flex-[1_1_300px] flex-col gap-3">
          <h2 id="h-card" className="m-0 text-[15px] text-ink-3">How the team sees you</h2>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="h-[72px]" style={{ background: theme }} />
            <div className="-mt-10 flex flex-col gap-3 px-5 pb-5">
              {avatar(80, true)}
              <div className="flex flex-col gap-0.5">
                <span className="text-xl font-bold">
                  {profile.name}
                  {profile.pronouns && <span className="text-[13.5px] font-medium text-muted"> · {profile.pronouns}</span>}
                </span>
                <span className="text-sm text-ink-3">UI/UX designer · {profile.city}</span>
                <span className="text-[13px] text-muted">Usually online {profile.hours}</span>
              </div>
              {profile.bio && <p className="m-0 text-[14.5px] leading-normal text-ink-2">{profile.bio}</p>}
              {hobbies.length > 0 && (
                <div className="flex flex-wrap gap-[5px]">
                  {hobbies.map((h) => <span key={h} className="rounded-xl px-2.5 py-[3px] text-[12.5px] font-semibold" style={{ background: soft }}>{h}</span>)}
                </div>
              )}
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13.5px]">
                {facts.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted">{k}</dt>
                    <dd className="m-0 font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-1.5">
                <span className={cn("rounded-xl px-2.5 py-1 text-[12.5px] font-semibold", calOn ? "bg-success-soft text-success" : "bg-seg text-muted")}>Calendar {calOn ? "synced" : "not connected"}</span>
                <span className={cn("rounded-xl px-2.5 py-1 text-[12.5px] font-semibold", drvOn ? "bg-success-soft text-success" : "bg-seg text-muted")}>Drive {drvOn ? "connected" : "not connected"}</span>
              </div>
            </div>
          </div>
          <p className="m-0 text-[13px] leading-[1.45] text-muted">
            Your card shows on the Team page and when someone hovers your name in a project. Your Google links stay private to you and Himajaa.
          </p>
        </aside>
      </div>
    </PageMain>
  );
}
