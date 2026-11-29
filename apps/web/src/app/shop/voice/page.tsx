"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { parseVoice, taka, toBn, typeLabel, type ParsedIntent } from "@/lib/bn";
import { useStore } from "@/lib/store";

const samples = ["করিম ভাই ৩৫০ টাকার বাকি নিল", "রাশেদা আপা ৫০০ টাকা জমা দিলেন", "নগদ বিক্রি ৮২০ টাকা", "জামাল মিয়া ২০০ টাকা বাকি নিল"];

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function VoicePage() {
  const { customers, addTxn } = useStore();
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedIntent | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const recRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const finalRef = useRef(false);
  const textRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function handle(t: string) {
    if (!t.trim()) return;
    setText(t);
    setSaved(null);
    // Prototype: simple Bangla rules in the browser (the AI model comes in the build phase).
    setParsed(parseVoice(t, customers));
  }

  function release() {
    if (timerRef.current) clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setLevel(0);
  }

  // Live input meter, so the shopkeeper can see the mic is really hearing them.
  function meter(stream: MediaStream) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    const tick = () => {
      if (streamRef.current !== stream) {
        ctx.close();
        return;
      }
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += ((v - 128) / 128) ** 2;
      setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 6));
      requestAnimationFrame(tick);
    };
    tick();
  }

  async function openMic(): Promise<MediaStream | null> {
    if (!window.isSecureContext) {
      setNote("মাইক শুধু https বা localhost ঠিকানায় চলে। http://localhost:3001 দিয়ে খুলুন।");
      return null;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setNote("এই ব্রাউজারে মাইক্রোফোন চালু করা যায় না। Chrome বা Edge ব্যবহার করুন।");
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      streamRef.current = stream;
      meter(stream);
      return stream;
    } catch (e) {
      const n = (e as DOMException).name;
      setNote(
        n === "NotAllowedError"
          ? "মাইক্রোফোনের অনুমতি বন্ধ। ঠিকানা বারের বাঁ পাশের 🔒 আইকনে চেপে Microphone → Allow দিন, তারপর পেজ রিফ্রেশ করুন।"
          : n === "NotFoundError"
            ? "কোনো মাইক্রোফোন পাওয়া যায়নি। হেডসেট বা মাইক লাগিয়ে আবার চেষ্টা করুন।"
            : n === "NotReadableError"
              ? "মাইক্রোফোন অন্য অ্যাপ (Zoom, Meet, রেকর্ডার) ব্যবহার করছে। সেটা বন্ধ করে আবার চেষ্টা করুন।"
              : "মাইক্রোফোন চালু করা যায়নি। লিখে দিন বা উদাহরণ ব্যবহার করুন।",
      );
      return null;
    }
  }

  function startBrowser(SR: any) {
    const rec = new SR();
    rec.lang = "bn-BD";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    finalRef.current = false;
    textRef.current = "";
    let errored = false;
    rec.onresult = (e: any) => {
      const t = Array.from(e.results).map((r: any) => r[0].transcript).join(" ");
      textRef.current = t;
      setText(t);
      if (e.results[e.results.length - 1].isFinal && !finalRef.current) {
        finalRef.current = true;
        handle(t);
      }
    };
    rec.onerror = (e: any) => {
      errored = true;
      if (e.error === "no-speech") setNote("কিছু শোনা যায়নি। মাইকের কাছে মুখ এনে আবার বলুন।");
      else if (e.error === "not-allowed") setNote("মাইক্রোফোনের অনুমতি বন্ধ। ঠিকানা বারের 🔒 আইকন থেকে Allow দিন।");
      else if (e.error !== "aborted") setNote(`ভয়েস চেনা যায়নি (${e.error})। লিখে দিন বা উদাহরণ ব্যবহার করুন।`);
    };
    rec.onend = () => {
      release();
      setListening(false);
      // Stopped before the engine marked the result final: still use what was heard.
      if (!finalRef.current && textRef.current.trim()) {
        finalRef.current = true;
        handle(textRef.current);
      } else if (!textRef.current.trim() && !errored) {
        setNote("কিছু শোনা যায়নি। মাইকের কাছে মুখ এনে আবার বলুন।");
      }
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  async function start() {
    setNote(null);
    setSaved(null);
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setNote("এই ব্রাউজারে ভয়েস চিনতে পারছে না। Chrome বা Edge-এ খুলুন, অথবা নিচের উদাহরণে চাপুন বা লিখে দিন।");
      return;
    }
    const stream = await openMic();
    if (!stream) return;
    startBrowser(SR);
  }

  function stop() {
    recRef.current?.stop();
  }

  async function confirm() {
    if (!parsed || !parsed.amount || parsed.type === "unknown") return;
    try {
      await addTxn({
        type: parsed.type,
        customerId: parsed.customerId,
        amount: parsed.amount,
        note: parsed.raw,
        source: "voice",
      });
    } catch (e) {
      return setNote((e as Error).message);
    }
    setSaved(`${parsed.customerName ? parsed.customerName + " — " : ""}${typeLabel[parsed.type]} ${taka(parsed.amount)} খাতায় উঠেছে`);
    setParsed(null);
    setText("");
  }

  const ok = parsed && parsed.amount && parsed.type !== "unknown" && (parsed.type === "sale" || parsed.customerId);

  return (
    <div className="mx-auto max-w-2xl space-y-5 lg:max-w-4xl">
      <div className="text-center">
        <h1 className="text-xl font-bold lg:text-2xl">মুখে বলুন, খাতায় উঠে যাবে</h1>
        <p className="mt-1 text-sm text-muted">যেমন: &quot;করিম ভাই ৩৫০ টাকার বাকি নিল&quot;</p>
      </div>

      <div className="flex justify-center py-4">
        <button
          onClick={() => (listening ? stop() : start())}
          className={`flex h-28 w-28 lg:h-40 lg:w-40 items-center justify-center rounded-full text-white shadow-xl transition ${listening ? "recording bg-linear-to-br from-accent to-[#e9609a]" : "bg-linear-to-br from-brand to-[#b06ae8] shadow-brand/40 hover:scale-105"}`}
          aria-label={listening ? "থামান" : "বলা শুরু করুন"}
        >
          <Icon name={listening ? "x" : "mic"} className="h-12 w-12 lg:h-16 lg:w-16" />
        </button>
      </div>
      <div className="flex h-8 items-end justify-center gap-1" aria-hidden>
        {Array.from({ length: 13 }, (_, i) => {
          const h = listening ? Math.max(0.12, level * (1 - Math.abs(i - 6) / 8)) : 0.12;
          return <span key={i} className="w-1.5 rounded-full bg-linear-to-t from-brand to-accent transition-[height] duration-75" style={{ height: `${h * 100}%` }} />;
        })}
      </div>
      <p className="text-center text-sm text-muted">
        {listening ? "শুনছি… শেষ হলে আবার চাপুন" : "মাইক চেপে বলুন"}
      </p>
      {note && <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">{note}</p>}

      <div className="card">
        <label className="text-xs text-muted">যা শুনলাম (চাইলে লিখে ঠিক করুন)</label>
        <div className="mt-1 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handle(text)}
            className="flex-1 rounded-lg border border-line px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            placeholder="এখানে কথা লেখা আসবে…"
          />
          <button onClick={() => handle(text)} className="btn-primary px-3" aria-label="বুঝে নিন"><Icon name="arrow" /></button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {samples.map((s) => (
            <button key={s} onClick={() => handle(s)} className="chip bg-brand-soft py-1 text-brand hover:bg-brand hover:text-white">{s}</button>
          ))}
        </div>
      </div>

      {parsed && (
        <div className="card space-y-3 border-brand/40">
          <div className="text-xs font-semibold text-brand">যা বুঝল</div>
          <pre className="overflow-x-auto rounded-lg bg-ink p-3 text-xs text-violet-200">
{JSON.stringify({ customer: parsed.customerName ?? null, amount: parsed.amount ?? null, type: parsed.type }, null, 2)}
          </pre>
          <div className="text-xs text-muted">নিশ্চয়তা: {toBn(Math.round(parsed.confidence * 100))}%</div>
          {ok ? (
            <>
              <p className="text-lg">
                {parsed.customerName && <b>{parsed.customerName}</b>}
                {parsed.customerName ? "-এর নামে " : ""}
                <b>{taka(parsed.amount!)}</b> {typeLabel[parsed.type]}, ঠিক আছে?
              </p>
              <div className="flex gap-2">
                <button onClick={confirm} className="btn-primary flex-1"><Icon name="check" /> হ্যাঁ, ঠিক আছে</button>
                <button onClick={() => setParsed(null)} className="btn-ghost">না</button>
              </div>
            </>
          ) : (
            <p className="text-sm text-accent">
              পুরোপুরি বুঝতে পারিনি{parsed.customerName && !parsed.customerId ? ` ("${parsed.customerName}" নামে কাস্টমার নেই)` : ""}। আবার বলুন বা লিখে ঠিক করুন।
            </p>
          )}
        </div>
      )}

      {saved && (
        <div className="card flex items-center gap-2 border-brand/30 bg-brand-soft text-brand">
          <Icon name="check" /> {saved}
        </div>
      )}
    </div>
  );
}
