"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Divider } from "@/components/ui/Divider";
import { Eyebrow } from "@/components/ui/Heading";
import { couple, design, intro } from "@/content/client";
import { background as resolveBackground, element } from "@/lib/assets";

/** Hiện ít nhất chừng này để không chớp, và không giữ khách quá trần này. */
const MIN_MS = 900;
const MAX_MS = 4500;
const FADE_MS = 600;

/**
 * Loading riêng của Johnny & Katalie: nền oliu của Intro, cành ô liu thở chậm,
 * tên hai người bằng chữ viết tay.
 *
 * Có sẵn trong HTML từ server (state ban đầu là "đang hiện"), nên Intro không
 * nháy ra trước. Hạ màn khi font + ảnh nền của Intro đã tải, sau MIN_MS, hoặc
 * khi chạm trần MAX_MS. Không đụng tới nhạc — nhạc chỉ bật từ nút Mở thiệp.
 * JS tắt thì <noscript> trong layout ẩn nó đi.
 */
export function Loading() {
  const [phase, setPhase] = useState<"show" | "leave" | "gone">("show");

  useEffect(() => {
    let cancelled = false;
    const started = performance.now();

    const bg = resolveBackground(design.intro.background);
    const image = bg
      ? new Promise<void>((resolve) => {
          const img = new window.Image();
          img.onload = img.onerror = () => resolve();
          img.src = bg.src;
        })
      : Promise.resolve();

    const ready = Promise.all([document.fonts?.ready ?? Promise.resolve(), image]);
    const cap = new Promise<void>((resolve) => setTimeout(resolve, MAX_MS));

    Promise.race([ready, cap]).then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - started));
      setTimeout(() => {
        if (cancelled) return;
        setPhase("leave");
        setTimeout(() => !cancelled && setPhase("gone"), FADE_MS);
      }, wait);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (phase === "gone") return null;

  const twig = element("olive-twig");

  return (
    <div
      data-loading
      data-tone={design.intro.tone}
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-tone-bg text-tone-fg transition-opacity duration-[600ms] ease-glow ${
        phase === "leave" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="container-prose flex flex-col items-center gap-stack text-center">
        {twig ? (
          <Image
            src={twig.src}
            alt=""
            width={twig.width}
            height={twig.height}
            priority
            className="w-[7rem] motion-safe:animate-breathe short:w-[4.5rem]"
          />
        ) : null}
        <Eyebrow>{intro.eyebrow}</Eyebrow>
        <p className="font-script text-h2 text-tone-accent">
          {couple.groom} &amp; {couple.bride}
        </p>
        <Divider diamond />
      </div>
    </div>
  );
}
