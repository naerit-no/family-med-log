"use client";
import { useEffect, useRef, useState } from "react";
import {
  Mic,
  Check,
  Plus,
  Settings2,
  ChevronDown,
  ChevronRight,
  Clock3,
  CalendarDays,
  History,
  CloudCheck,
  CloudOff,
  ClipboardList,
  Trash2,
  PenLine,
  X,
  Search,
  UserPlus,
  Pill,
  RefreshCw,
  SlidersHorizontal,
  LockKeyhole,
  AudioLines,
  Moon,
  Sun,
  Monitor,
  Camera,
  Heart,
  Smartphone,
  Globe,
  Download,
  Users,
} from "lucide-react";
import { Art, Face } from "./art";
import {
  initial,
  display,
  norm,
  validPair,
  parseVoice,
  units,
  suggestion,
  locales,
  update,
  type Dose,
  type Log,
  type Person,
  type Lang,
  type Mutation,
} from "./model";
import { textFor, unitNames } from "./text";
import { SUPPORT_URL, SHARED_SITE } from "./config";

const pad = (n: number) => String(n).padStart(2, "0");
const day = (d: Date) =>
  d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const hm = (d: Date) => pad(d.getHours()) + ":" + pad(d.getMinutes());
const local = (d: Date) => day(d) + "T" + hm(d);
const blank: Dose = {
  id: "",
  member: "",
  med: "",
  amount: "",
  unit: "",
  form: "",
  strength: "",
  note: "",
  by: "",
  time: 0,
};
type Modal =
  | "pair"
  | "unpair"
  | "person"
  | "settings"
  | "history"
  | "record"
  | "delete"
  | "voice"
  | "remove"
  | "time"
  | "";
const read = (key: string) => {
  try {
    return localStorage.getItem("aile-" + key) || "";
  } catch {
    return "";
  }
};
const store = (key: string, v: string) => {
  try {
    if (v) localStorage.setItem("aile-" + key, v);
    else localStorage.removeItem("aile-" + key);
    return true;
  } catch {
    return false;
  }
};
const browserLang = (): Lang =>
  /^tr/i.test(navigator.language)
    ? "tr"
    : /^(nb|nn|no)/i.test(navigator.language)
      ? "nb"
      : "en";
const getLocal = (): Log =>
  JSON.parse(read("device-journal") || "null") || structuredClone(initial);
const id = () => crypto.randomUUID();
const face = (p?: Person) =>
  p?.photo ? (
    <img className="face" alt="" src={p.photo} />
  ) : (
    <Face n={p?.face} />
  );
export default function Journal({ device = false }: { device?: boolean }) {
  const [lang, setLang] = useState<Lang>("tr"),
    [pref, setPref] = useState("system"),
    [theme, setTheme] = useState("system"),
    [color, setColor] = useState("blue"),
    [night, setNight] = useState(false);
  const [log, setLog] = useState<Log>(initial),
    [now, setNow] = useState<Date | null>(null),
    [status, setStatus] = useState("load");
  const [draft, setDraft] = useState<Dose>(blank),
    [more, setMore] = useState(false),
    [modal, setModal] = useState<Modal>(""),
    [manual, setManual] = useState(""),
    [temp, setTemp] = useState("");
  const [profile, setProfile] = useState<Person>({ name: "", id: "", face: 2 }),
    [picked, setPicked] = useState<Dose>(blank),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState("");
  const [filter, setFilter] = useState(""),
    [query, setQuery] = useState(""),
    [author, setAuthor] = useState("");
  const [speech, setSpeech] = useState(""),
    [heard, setHeard] = useState(""),
    [listening, setListening] = useState(false),
    [voiceMsg, setVoiceMsg] = useState(""),
    [kept, setKept] = useState("");
  const [pair, setPair] = useState({ mode: "", code: "" }),
    [code, setCode] = useState(""),
    [hasDraft, setHasDraft] = useState(false),
    [install, setInstall] = useState<any>(null),
    [installHelp, setInstallHelp] = useState(false);
  const scope = useRef(""),
    version = useRef(-1),
    saving = useRef(false),
    reading = useRef(false),
    speechRef = useRef<any>(null),
    dialog = useRef<HTMLDialogElement>(null),
    base = useRef(-1),
    baseProfile = useRef(0),
    baseDetail = useRef(0);
  const t = textFor(lang),
    locale = locales[lang];
  const dark = theme === "dark" || (theme === "system" && night);
  const dateText = (d: Date, year = false) =>
    d.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: year ? "numeric" : undefined,
    });
  const stamp = (ms: number) =>
    dateText(new Date(ms), true) + " · " + hm(new Date(ms));
  function since(ms: number) {
    const m = Math.floor(((now?.getTime() || ms) - ms) / 60000);
    if (m < -1 || m >= 1440) return stamp(ms);
    if (m <= 0) return t("just");
    return (
      (m >= 60 ? Math.floor(m / 60) + " " + t("hour") + " " : "") +
      (m % 60 ? (m % 60) + " " + t("min") + " " : "") +
      t("ago")
    );
  }
  const patch = (part: Partial<Dose>) => {
    setDraft((old) => ({ ...old, ...part }));
    setError("");
  };
  const who = (key: string) => log.people.find((x) => x.id === key);
  const name = (key: string) => {
    const p = who(key);
    return p ? display(p, lang) : "";
  };
  const person = who(draft.member),
    selected = manual ? new Date(manual) : now;
  const recent = log.doses.filter((x) => x.member === draft.member);
  const meds = [...new Set(recent.map((x) => x.med))].slice(0, 5);
  const previous = recent.find(
    (x) => x.id !== draft.id && (!draft.med || norm(draft.med) === norm(x.med)),
  );
  const history = log.doses.filter(
    (x) =>
      (!filter || x.member === filter) &&
      norm(x.med + " " + name(x.member)).includes(norm(query)),
  );
  const proposed = kept === draft.med ? "" : suggestion(draft.med, meds);
  const count = log.doses.filter(
    (x) => now && day(new Date(x.time)) === day(now),
  ).length;
  const amount = (x: Dose) =>
    x.amount
      ? x.amount.replace(",", lang === "en" ? "." : ",") +
        " " +
        (unitNames[lang][units.findIndex((u) => u === x.unit)] || x.unit)
      : t("noAmount");
  function show(m: Modal) {
    setError("");
    setModal(m);
  }
  function cancelVoice() {
    const r = speechRef.current;
    speechRef.current = null;
    r?.abort?.();
    setListening(false);
  }
  function close() {
    cancelVoice();
    show("");
  }
  function apply(data: Log) {
    if (data.version >= version.current) {
      version.current = data.version;
      setLog(data);
    }
  }
  async function refresh() {
    if (reading.current || saving.current) return;
    reading.current = true;
    try {
      if (device) {
        const data = getLocal();
        if (data.version !== version.current) apply(data);
        setStatus("ok");
        return;
      }
      const r = await fetch("/api/log?v=" + version.current, {
        cache: "no-store",
        headers: { "X-Scope": scope.current },
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw Error();
      const data = (await r.json()) as Log & { same?: boolean; scope: string };
      if (!data.same) {
        if (scope.current && scope.current !== data.scope) {
          window.location.reload();
          return;
        }
        scope.current = data.scope;
        apply(data);
      }
      setStatus("ok");
    } catch {
      if (!saving.current) setStatus("offline");
    } finally {
      reading.current = false;
    }
  }
  function language(v: string) {
    const next = ["tr", "nb", "en"].includes(v) ? v : "system";
    setPref(next);
    setLang(next === "system" ? browserLang() : (next as Lang));
    store("lang", next);
  }
  function setStyle(k: string, v: string) {
    if (k === "theme") setTheme(v);
    else setColor(v);
    store(k, v);
  }
  useEffect(() => {
    language(read("lang"));
    setAuthor(read("by"));
    setTheme(read("theme") || "system");
    setColor(read("color") || "blue");
    setHasDraft(!!read("pending"));
    const q = matchMedia("(prefers-color-scheme: dark)"),
      detect = () => setNight(q.matches);
    detect();
    q.addEventListener("change", detect);
    const tick = () => {
      setNow(new Date());
      if (!document.hidden) refresh();
    };
    const offline = () => {
      if (!device) setStatus("offline");
    };
    const handle = (e: Event) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener("beforeinstallprompt", handle);
    tick();
    const a = setInterval(tick, 10000),
      b = setInterval(() => setNow(new Date()), 1000);
    window.addEventListener("online", tick);
    window.addEventListener("offline", offline);
    window.addEventListener("storage", tick);
    document.addEventListener("visibilitychange", tick);
    if (
      "serviceWorker" in navigator &&
      !(window as any).FamilyAndroid &&
      location.hostname !== "127.0.0.1" &&
      location.hostname !== "localhost"
    )
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    (window as any).familyOpen = (n: number) => {
      cancelVoice();
      setVoiceMsg("");
      setSpeech("");
      setFilter("");
      setQuery("");
      show(n === 1 ? "voice" : n === 2 ? "history" : "");
      window.scrollTo(0, 0);
    };
    if (location.hash === "#voice") show("voice");
    if (location.hash === "#history") show("history");
    return () => {
      clearInterval(a);
      clearInterval(b);
      q.removeEventListener("change", detect);
      window.removeEventListener("online", tick);
      window.removeEventListener("offline", offline);
      window.removeEventListener("storage", tick);
      window.removeEventListener("beforeinstallprompt", handle);
      document.removeEventListener("visibilitychange", tick);
      speechRef.current?.abort?.();
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("title");
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.dataset.color = color;
  }, [lang, dark, color]);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  async function pairing(action = "status") {
    if (busy || device) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/pair", {
        method: "POST",
        headers: { "X-Log": "1", "Content-Type": "application/json" },
        body: JSON.stringify({ action, code: code.trim() }),
        signal: AbortSignal.timeout(10000),
      });
      const result = (await r.json()) as { mode: string; code: string };
      if (!r.ok) return setError(t("pairError"));
      if (action === "join" || action === "stop") {
        window.location.reload();
        return;
      }
      setPair(result);
    } catch {
      setError(t("failed"));
    } finally {
      setBusy(false);
    }
  }
  async function change(
    action: string,
    data: Partial<Mutation>,
    v = log.version,
  ) {
    if (saving.current) return false;
    if (status !== "ok") {
      setError(t("offline"));
      refresh();
      return false;
    }
    saving.current = true;
    setBusy(true);
    setError("");
    const body = { action, version: v, ...data };
    try {
      if (device) {
        const mutate = async () => {
          const result = update(getLocal(), body);
          if (typeof result === "string") {
            setError(t(result));
            return false;
          }
          if (!store("device-journal", JSON.stringify(result))) {
            setError(t("failed"));
            return false;
          }
          apply(result);
          close();
          return true;
        };
        return await (navigator.locks
          ? navigator.locks.request("family-log", mutate)
          : mutate());
      }
      const r = await fetch("/api/log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Log": "1",
          "X-Scope": scope.current,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      });
      const res = (await r.json()) as Log & { message?: string };
      if (!r.ok) {
        setError(t(res.message || "failed"));
        return false;
      }
      apply(res);
      close();
      return true;
    } catch {
      setStatus("offline");
      setError(t("offlineSave"));
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
      refresh();
    }
  }
  function reset() {
    setDraft(blank);
    setManual("");
    setHeard("");
    setMore(false);
    setError("");
    setKept("");
    setResumed(false);
    base.current = -1;
  }
  function choose(key: string) {
    patch({ member: key });
    if (!draft.id) base.current = log.version;
  }
  function editPerson(p?: Person) {
    baseProfile.current = log.version;
    setProfile(
      p
        ? { ...p, name: display(p, lang) }
        : { name: "", id: "", face: log.people.length % 9 },
    );
    show("person");
  }
  async function photo(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > 20000000 || !/^image\/(png|jpeg|webp)$/.test(file.type))
        throw Error();
      const img = await createImageBitmap(file),
        side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      canvas
        .getContext("2d")!
        .drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          128,
          128,
        );
      img.close();
      const data = canvas.toDataURL("image/jpeg", 0.76);
      if (data.length > 40000) throw Error();
      setProfile((p) => ({ ...p, photo: data }));
      setError("");
    } catch {
      setError(t("photoError"));
    } finally {
      setBusy(false);
    }
  }
  async function savePerson() {
    const old = who(profile.id);
    const p = {
      ...profile,
      name:
        old && display(old, lang) === profile.name.trim()
          ? old.name
          : profile.name.trim(),
      id: profile.id || id(),
    };
    if (!p.name) return setError(t("invalidName"));
    if (
      log.people.some(
        (x) =>
          x.id !== p.id && norm(display(x, lang)) === norm(display(p, lang)),
      )
    )
      return setError(t("taken"));
    if (await change("person", { person: p }, baseProfile.current)) {
      if (!profile.id) patch({ member: p.id });
      if (!draft.id || base.current === baseProfile.current)
        base.current = version.current;
      setToast(display(p, lang) + " · " + t("saved"));
    }
  }
  function item(x: Dose) {
    setPicked(x);
    baseDetail.current = log.version;
    show("record");
  }
  function edit() {
    setResumed(false);
    base.current = baseDetail.current;
    setDraft(picked);
    setManual(local(new Date(picked.time)));
    setMore(true);
    setHeard("");
    setKept(picked.med);
    close();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const [resumed, setResumed] = useState(false);
  function discard() {
    store("pending", "");
    setHasDraft(false);
    setResumed(false);
  }
  function resume() {
    try {
      const data = JSON.parse(read("pending"));
      reset();
      setDraft({
        ...blank,
        ...data.draft,
        member: "",
        note: [data.draft.note, data.person]
          .filter(Boolean)
          .join(" · ")
          .slice(0, 500),
      });
      setManual(data.manual);
      setMore(!!(data.draft.amount || data.draft.note || data.person));
      setResumed(true);
    } catch {
      setError(t("failed"));
    }
  }
  async function save() {
    const date = manual ? new Date(manual) : new Date();
    if (!person) return setError(t("pick"));
    if (!draft.med.trim()) return setError(t("invalidMed"));
    if (proposed) return setError(t("didYouMean") + " " + proposed);
    if (!validPair(draft.amount.trim(), draft.unit)) {
      setMore(true);
      return setError(t("invalidAmount"));
    }
    if (!Number.isFinite(+date) || +date > Date.now())
      return setError(t("invalidTime"));
    if (status !== "ok" && !device && !draft.id) {
      if (hasDraft && !resumed) return setError(t("resume"));
      if (
        !store(
          "pending",
          JSON.stringify({
            draft,
            person: name(draft.member),
            manual: local(date),
          }),
        )
      )
        return setError(t("failed"));
      setHasDraft(true);
      setResumed(false);
      reset();
      return;
    }
    if (base.current !== log.version) {
      if (!draft.id) base.current = log.version;
      return setError(t("conflict"));
    }
    const dose = {
      ...draft,
      id: draft.id || id(),
      time: date.getTime(),
      med: draft.med.trim(),
      amount: draft.amount.trim().replace(".", ","),
      by: draft.id ? draft.by : author,
    };
    if (await change(draft.id ? "edit" : "record", { dose })) {
      setToast(
        name(dose.member) +
          " · " +
          dose.med +
          " · " +
          hm(date) +
          " · " +
          t("saved"),
      );
      if (resumed) discard();
      reset();
    }
  }
  function accept(input: string) {
    const parts = parseVoice(input, log.people);
    if (!parts) {
      setError(t("voiceError"));
      return;
    }
    setResumed(false);
    setDraft({
      ...blank,
      med: parts.med,
      amount: parts.amount,
      unit: parts.unit,
      member: parts.member || draft.member,
    });
    base.current = log.version;
    setHeard(input);
    setManual(parts.time ? local(new Date(parts.time)) : manual);
    setMore(!!parts.amount);
    setKept("");
    close();
  }
  function listen() {
    const w = window as any,
      Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    setVoiceMsg("");
    setError("");
    cancelVoice();
    if (w.FamilyAndroid) {
      const token = {};
      speechRef.current = token;
      setListening(true);
      w.familySpeech = (s: string) => {
        if (speechRef.current !== token) return;
        setListening(false);
        setSpeech(s);
        if (s) accept(s);
        else setVoiceMsg(t("micError"));
      };
      w.FamilyAndroid.listen(locale);
      return;
    }
    if (!Recognition) {
      setVoiceMsg(t("micError"));
      return;
    }
    try {
      const r = new Recognition();
      speechRef.current = r;
      r.lang = locale;
      r.interimResults = false;
      r.continuous = false;
      r.onresult = (e: any) => {
        if (speechRef.current === r) {
          const s = e.results[0][0].transcript;
          setSpeech(s);
          accept(s);
        }
      };
      r.onerror = () => {
        if (speechRef.current === r) setVoiceMsg(t("micError"));
      };
      r.onend = () => {
        if (speechRef.current === r) setListening(false);
      };
      setListening(true);
      r.start();
    } catch {
      setListening(false);
      setVoiceMsg(t("micError"));
    }
  }
  const rows = (items: Dose[]) =>
    items.map((x) => (
      <button className="row dose" key={x.id} onClick={() => item(x)}>
        {face(who(x.member))}
        <span className="grow">
          <b>{x.med}</b>
          <small>
            {name(x.member)} · {amount(x)}
          </small>
        </span>
        <span className="when">
          {hm(new Date(x.time))}
          <small>
            {now && day(new Date(x.time)) === day(now)
              ? since(x.time)
              : dateText(
                  new Date(x.time),
                  !!now && new Date(x.time).getFullYear() !== now.getFullYear(),
                )}
          </small>
        </span>
        <ChevronRight size={17} />
      </button>
    ));
  const summary = (x: Dose) => (
    <div className="summary">
      {face(who(x.member))}
      <span>
        <b>
          {name(x.member)} · {x.med}
        </b>
        <div>
          {amount(x)} · {stamp(x.time)}
        </div>
      </span>
    </div>
  );
  const alert = error && (
    <div role="alert" className="alert">
      {error}
    </div>
  );
  const statusKey =
    status === "ok"
      ? device
        ? "local"
        : "sync"
      : status === "load"
        ? "load"
        : "reload";
  return (
    <>
      <header>
        <div className="bar">
          <div className="brand">
            <img src="/favicon.svg" alt="" />
            {t("title")}
          </div>
          <button
            className={"sync " + status}
            onClick={refresh}
            aria-label={t(statusKey)}
            title={t(statusKey)}
          >
            {device ? (
              <Smartphone />
            ) : status === "ok" ? (
              <CloudCheck />
            ) : status === "load" ? (
              <RefreshCw />
            ) : (
              <CloudOff />
            )}
            {t(statusKey)}
          </button>
          <button
            className="gear"
            aria-label={t(dark ? "light" : "dark")}
            onClick={() => setStyle("theme", dark ? "light" : "dark")}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label={t("settings")}
            className="gear"
            onClick={() => show("settings")}
          >
            <Settings2 />
          </button>
        </div>
      </header>
      <main>
        {scope.current && scope.current !== "own" && (
          <div className="wide badge">
            <Users size={18} />
            {t("shared")}
          </div>
        )}
        {status === "offline" && (
          <button className="alert offline" onClick={refresh}>
            {t("offline")}
          </button>
        )}
        {hasDraft && !device && (
          <div className="last wide">
            {t("offlineDraft")} · {t("draftHint")}
            <div className="line">
              <button className="link" onClick={resume}>
                {t("resume")}
              </button>
              <button className="link" onClick={discard}>
                {t("discard")}
              </button>
            </div>
          </div>
        )}
        <section className="card entry">
          <div className="line">
            <h1>{t(draft.id ? "editRecord" : "add")}</h1>
            {draft.id ? (
              <button className="link" onClick={reset}>
                {t("cancel")}
              </button>
            ) : (
              <button
                className="voice"
                onClick={() => {
                  setVoiceMsg("");
                  setSpeech("");
                  show("voice");
                }}
              >
                <Mic size={19} />
                {t("voice")}
              </button>
            )}
          </div>
          {device && (
            <div className="local-banner">
              <span>
                <Smartphone size={16} /> {t("local")}
              </span>{" "}
              {device && SHARED_SITE && (
                <button
                  className="link"
                  onClick={() => {
                    if ((window as any).FamilyAndroid)
                      (window as any).FamilyAndroid.web(SHARED_SITE);
                    else location.assign(SHARED_SITE);
                  }}
                >
                  <Globe size={17} />
                  {t("web")}
                </button>
              )}
            </div>
          )}
          <div className="label">{t("who")}</div>
          <div className="people">
            {log.people.map((p) => (
              <button
                aria-pressed={p.id === draft.member}
                className="profile"
                key={p.id}
                onClick={() => choose(p.id)}
              >
                {face(p)}
                <span>{display(p, lang)}</span>
                {p.id === draft.member && <Check size={16} />}
              </button>
            ))}
            <button className="profile add" onClick={() => editPerson()}>
              <Plus size={20} />
              {t("newPerson")}
            </button>
          </div>
          <label htmlFor="med">{t("medicine")}</label>
          {!!meds.length && !draft.id && (
            <div className="chips">
              {meds.map((m) => (
                <button
                  key={m}
                  aria-pressed={draft.med === m}
                  onClick={() => {
                    patch({ med: m });
                    setKept("");
                    setHeard("");
                  }}
                >
                  <Pill size={15} />
                  {m}
                </button>
              ))}
            </div>
          )}
          <div className="field">
            <Pill />
            <input
              id="med"
              autoComplete="off"
              placeholder={t("placeholder")}
              value={draft.med}
              maxLength={90}
              onChange={(e) => {
                patch({ med: e.target.value });
                setKept("");
              }}
            />
            {draft.med && (
              <button
                className="clear"
                aria-label={t("cancel")}
                onClick={() => patch({ med: "" })}
              >
                <X size={18} />
              </button>
            )}
          </div>
          {proposed && (
            <div className="last">
              {t("didYouMean")}
              <div className="chips">
                <button onClick={() => patch({ med: proposed })}>
                  {proposed}
                </button>
                <button
                  onClick={() => {
                    setKept(draft.med);
                    setError("");
                  }}
                >
                  {t("keep")}
                </button>
              </div>
            </div>
          )}
          {previous && (
            <button className="prev" onClick={() => item(previous)}>
              <History size={16} />
              <span>
                {t("last")} · {previous.med} · {since(previous.time)} ·{" "}
                {amount(previous)}
              </span>
              <ChevronRight size={16} />
            </button>
          )}
          <div className="label">{t("date")}</div>
          <button
            className="date"
            onClick={() => {
              setTemp(manual || local(new Date()));
              show("time");
            }}
          >
            <CalendarDays />
            <span>
              {selected
                ? (now && day(selected) === day(now) ? t("today") + ", " : "") +
                  dateText(
                    selected,
                    !!now && selected.getFullYear() !== now.getFullYear(),
                  )
                : t("today")}
            </span>
            <i />
            <Clock3 />
            {selected ? hm(selected) : "--:--"}
            <PenLine className="pen" />
          </button>
          <button
            className="details"
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            <SlidersHorizontal size={17} />
            {t("details")}{" "}
            <span>{draft.amount ? amount(draft) : t("optional")}</span>
            <ChevronDown
              size={17}
              style={{ transform: more ? "rotate(180deg)" : "" }}
            />
          </button>
          {more && (
            <div className="extra">
              <div className="pair">
                <div>
                  <label htmlFor="amount">{t("amount")}</label>
                  <input
                    id="amount"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="—"
                    value={draft.amount}
                    maxLength={11}
                    onChange={(e) => patch({ amount: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="unit">{t("unit")}</label>
                  <div className="select">
                    <select
                      id="unit"
                      className={!draft.unit ? "muted" : ""}
                      value={draft.unit}
                      onChange={(e) => patch({ unit: e.target.value })}
                    >
                      <option value="">{t("select")}</option>
                      {units.map((u, i) => (
                        <option value={u} key={u}>
                          {unitNames[lang][i]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </div>
                </div>
              </div>
              <div className="pair">
                <div>
                  <label htmlFor="form">{t("form")}</label>
                  <input
                    id="form"
                    maxLength={40}
                    value={draft.form}
                    onChange={(e) => patch({ form: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="strength">{t("strength")}</label>
                  <input
                    id="strength"
                    maxLength={60}
                    value={draft.strength}
                    onChange={(e) => patch({ strength: e.target.value })}
                  />
                </div>
              </div>
              <label htmlFor="note">{t("note")}</label>
              <textarea
                id="note"
                rows={2}
                maxLength={500}
                value={draft.note}
                onChange={(e) => patch({ note: e.target.value })}
              />
            </div>
          )}
          {heard && (
            <div className="last">
              “{heard}” · {person ? t("check") : t("pick")}
            </div>
          )}
          {!modal && alert}
          <button
            className="primary"
            disabled={
              busy ||
              status === "load" ||
              (status === "offline" && (device || !!draft.id))
            }
            onClick={save}
          >
            <Check />
            {t(
              busy
                ? "saving"
                : status === "offline"
                  ? "draft"
                  : heard
                    ? "confirm"
                    : "save",
            )}
          </button>
          {device && <small className="foot">{t("localInfo")}</small>}
        </section>
        <aside>
          <div className="today">
            <div>
              <span>
                {now
                  ? now.toLocaleDateString(locale, {
                      day: "numeric",
                      month: "long",
                      weekday: "long",
                    })
                  : ""}
              </span>
              <h2>{t("today")}</h2>
              <div className="count">
                {count} {t(count === 1 ? "one" : "count")}
              </div>
            </div>
            <Art />
          </div>
          <section className="card records">
            <div className="line">
              <h2>
                <History />
                {t("records")}
              </h2>
              <button
                className="link"
                onClick={() => {
                  setFilter("");
                  setQuery("");
                  show("history");
                }}
              >
                {t("all")}
                <ChevronRight size={17} />
              </button>
            </div>
            {log.doses.length ? (
              rows(log.doses.slice(0, 5))
            ) : (
              <div className="empty">
                <div className="emptyIcon">
                  <ClipboardList />
                  <span>
                    <Check />
                  </span>
                </div>
                <h3>
                  {t(
                    status === "load"
                      ? "load"
                      : status === "offline"
                        ? "offline"
                        : "empty",
                  )}
                </h3>
                <p>{status === "ok" ? t("emptyHint") : ""}</p>
              </div>
            )}
          </section>
        </aside>
      </main>
      {toast && (
        <div role="status" className="toast">
          <Check />
          {toast}
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="title"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) close();
        }}
      >
        <div className="line heading">
          <h2 id="title">
            {modal &&
              t(
                modal === "person"
                  ? profile.id
                    ? "editPerson"
                    : "newPerson"
                  : modal === "time"
                    ? "date"
                    : modal,
              )}
          </h2>
          <button
            className="gear"
            aria-label={t("close")}
            onClick={close}
            disabled={busy}
          >
            <X />
          </button>
        </div>
        {modal === "person" && (
          <>
            <label htmlFor="name">{t("name")}</label>
            <input
              id="name"
              autoComplete="off"
              value={profile.name}
              maxLength={30}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") savePerson();
              }}
            />
            <div className="label">{t("face")}</div>
            <div className="avatars">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  aria-label={t("face") + " " + (n + 1)}
                  aria-pressed={!profile.photo && profile.face === n}
                  onClick={() =>
                    setProfile({ ...profile, face: n, photo: undefined })
                  }
                >
                  <Face n={n} />
                </button>
              ))}
            </div>
            <label className="upload">
              {profile.photo ? face(profile) : <Camera size={18} />}
              {t("photo")}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => photo(e.target.files?.[0])}
              />
            </label>
            <button disabled={busy} className="primary" onClick={savePerson}>
              {t(profile.id ? "save" : "addSelect")}
            </button>
            {profile.id && (
              <button className="danger" onClick={() => show("remove")}>
                <Trash2 size={17} />
                {t("del")}
              </button>
            )}
          </>
        )}
        {modal === "remove" && (
          <>
            <p>
              {profile.name} · {t("irreversible")}
            </p>
            <button
              disabled={busy}
              className="primary red"
              onClick={() =>
                change("remove", { id: profile.id }, baseProfile.current)
              }
            >
              {t("del")}
            </button>
          </>
        )}
        {modal === "settings" && (
          <>
            <div className="line">
              <label htmlFor="language">
                <Globe size={17} /> {t("lang")}
              </label>
              <div className="select">
                <select
                  id="language"
                  value={pref}
                  onChange={(e) => language(e.target.value)}
                >
                  <option value="system">{t("system")}</option>
                  <option value="tr">Türkçe</option>
                  <option value="nb">Norsk bokmål</option>
                  <option value="en">English</option>
                </select>
                <ChevronDown />
              </div>
            </div>
            <div className="label">{t("theme")}</div>
            <div className="segment">
              {["system", "light", "dark"].map((k, i) => (
                <button
                  key={k}
                  aria-pressed={theme === k}
                  onClick={() => setStyle("theme", k)}
                >
                  {
                    [
                      <Monitor key="s" size={17} />,
                      <Sun key="l" size={17} />,
                      <Moon key="d" size={17} />,
                    ][i]
                  }
                  {t(k)}
                </button>
              ))}
            </div>
            <div className="line colors">
              <b>{t("color")}</b>
              <div>
                {["blue", "teal", "purple"].map((k, i) => (
                  <button
                    key={k}
                    aria-label={t(k)}
                    aria-pressed={k === color}
                    style={{ background: ["#305ae5", "#00766e", "#7643c6"][i] }}
                    onClick={() => setStyle("color", k)}
                  >
                    {k === color && <Check size={17} />}
                  </button>
                ))}
              </div>
            </div>
            <h3>{t("family")}</h3>
            {log.people.map((p) => (
              <button className="row" onClick={() => editPerson(p)} key={p.id}>
                {face(p)}
                <b className="grow">{display(p, lang)}</b>
                <PenLine size={17} />
              </button>
            ))}
            <button className="link spaced" onClick={() => editPerson()}>
              <UserPlus size={18} />
              {t("newPerson")}
            </button>
            <label htmlFor="by">{t("device")}</label>
            <input
              id="by"
              maxLength={30}
              placeholder={t("optional")}
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                store("by", e.target.value);
              }}
            />
            {!device && (
              <button
                className="secondary"
                onClick={() => {
                  setCode("");
                  setPair({ mode: "", code: "" });
                  show("pair");
                  pairing();
                }}
              >
                <UserPlus size={19} />
                {t("pair")}
              </button>
            )}
            {!(
              typeof window !== "undefined" && (window as any).FamilyAndroid
            ) && (
              <button
                className="link center"
                onClick={async () => {
                  if (install) {
                    await install.prompt();
                    setInstall(null);
                  } else setInstallHelp(true);
                }}
              >
                <Download size={17} />
                {t("install")}
              </button>
            )}
            {installHelp && <p>{t("installHelp")}</p>}
            <h3>
              <LockKeyhole size={18} />
              {t("free")}
            </h3>
            <p>{t(device ? "localInfo" : "pairNote")}</p>
            <p>{t("info")}</p>
            {/^https:\/\//.test(SUPPORT_URL) && (
              <a
                className="link"
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Heart size={18} /> {t("support")}
              </a>
            )}
          </>
        )}
        {modal === "pair" && (
          <>
            <p>{t("pairInfo")}</p>
            {pair.mode === "none" && (
              <>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => pairing("start")}
                >
                  {t("startPair")}
                </button>
                <label htmlFor="join">{t("inputCode")}</label>
                <input
                  id="join"
                  autoComplete="off"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <small>{t("joinHint")}</small>
                <button
                  className="secondary"
                  disabled={busy || code.trim().length !== 36}
                  onClick={() => pairing("join")}
                >
                  {t("join")}
                </button>
              </>
            )}
            {pair.mode === "pending" && (
              <>
                <label htmlFor="invite">{t("code")}</label>
                <input
                  id="invite"
                  readOnly
                  value={pair.code}
                  onClick={(e) => e.currentTarget.select()}
                />
                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(pair.code);
                      setError(t("copied"));
                    } catch {
                      setError(t("copy"));
                    }
                  }}
                >
                  {t("copy")}
                </button>
                <button className="link center" onClick={() => pairing()}>
                  {t("reload")}
                </button>
              </>
            )}
            {pair.mode === "expired" && <p>{t("expired")}</p>}
            {(pair.mode === "guest" || pair.mode === "host") && (
              <h3>{t("shared")}</h3>
            )}
            {pair.mode && pair.mode !== "none" && (
              <button className="danger" onClick={() => show("unpair")}>
                {t("stop")}
              </button>
            )}
          </>
        )}
        {modal === "unpair" && (
          <>
            <p>{t("unpairHint")}</p>
            <button
              className="primary red"
              disabled={busy}
              onClick={() => pairing("stop")}
            >
              {t("stop")}
            </button>
          </>
        )}
        {modal === "history" && (
          <>
            <div className="field">
              <Search />
              <input
                aria-label={t("search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search")}
              />
            </div>
            <div className="chips">
              <button aria-pressed={!filter} onClick={() => setFilter("")}>
                {t("everyone")}
              </button>
              {log.people.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={filter === p.id}
                  onClick={() => setFilter(p.id)}
                >
                  {display(p, lang)}
                </button>
              ))}
            </div>
            {history.length ? rows(history) : <p>{t("none")}</p>}
          </>
        )}
        {(modal === "record" || modal === "delete") && (
          <>
            {summary(picked)}
            {modal === "record" ? (
              <>
                {picked.form && (
                  <p>
                    {t("form")} · {picked.form}
                  </p>
                )}
                {picked.strength && (
                  <p>
                    {t("strength")} · {picked.strength}
                  </p>
                )}
                {picked.note && (
                  <p>
                    {t("note")} · {picked.note}
                  </p>
                )}
                {picked.by && (
                  <p>
                    {t("by")} · {picked.by}
                  </p>
                )}
                <button className="primary" onClick={edit}>
                  <PenLine size={18} />
                  {t("edit")}
                </button>
                <button className="danger" onClick={() => show("delete")}>
                  <Trash2 size={18} />
                  {t("del")}
                </button>
                <button className="link center" onClick={() => show("history")}>
                  {t("history")}
                </button>
              </>
            ) : (
              <>
                <p>{t("irreversible")}</p>
                <button
                  className="primary red"
                  disabled={busy}
                  onClick={() =>
                    change("delete", { id: picked.id }, baseDetail.current)
                  }
                >
                  {t("del")}
                </button>
              </>
            )}
          </>
        )}
        {modal === "time" && (
          <>
            <label htmlFor="date">{t("date")}</label>
            <input
              id="date"
              type="datetime-local"
              value={temp}
              max={now ? local(now) : undefined}
              onChange={(e) => setTemp(e.target.value)}
            />
            <button
              className="primary"
              onClick={() => {
                const d = new Date(temp);
                if (!temp || !(+d <= Date.now()) || local(d) !== temp)
                  return setError(t("invalidTime"));
                setManual(temp);
                close();
              }}
            >
              {t("save")}
            </button>
            <button
              className="link center"
              onClick={() => {
                setManual("");
                close();
              }}
            >
              <Clock3 size={17} />
              {t("now")}
            </button>
          </>
        )}
        {modal === "voice" && (
          <>
            <p>{t("example")}</p>
            <small>{t("privacy")}</small>
            <button
              className={"primary " + (listening ? "red" : "")}
              onClick={listening ? cancelVoice : listen}
            >
              {listening ? <AudioLines /> : <Mic />}
              {t(listening ? "listen" : "start")}
            </button>
            {voiceMsg && <p>{voiceMsg}</p>}
            <label htmlFor="spoken">{t("heard")}</label>
            <textarea
              id="spoken"
              rows={2}
              maxLength={140}
              placeholder="Paracet"
              value={speech}
              onChange={(e) => setSpeech(e.target.value)}
            />
            <button
              className="secondary"
              disabled={!speech || listening}
              onClick={() => accept(speech)}
            >
              {t("transfer")}
            </button>
          </>
        )}
        {modal && alert}
      </dialog>
    </>
  );
}
