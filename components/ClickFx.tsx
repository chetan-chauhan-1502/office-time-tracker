"use client";
import { useEffect } from "react";

const COLORS = ["var(--p)", "var(--g)", "#fff"];
const ease = (el: Element | null, frames: Keyframe[], ms: number) =>
  el?.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.8,.2,1)" });

/** Click animations: ripple + spark particles + bounce on cards, buttons and the ring. */
export default function ClickFx() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    const onDown = (e: PointerEvent) => {
      const x = e.clientX, y = e.clientY;
      const t = (e.target as Element).closest?.("button,.stat,.panel,.row,.bar") ?? null;

      const r = document.createElement("div");
      r.className = "fx-r";
      document.body.appendChild(r);
      r.animate(
        [{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0.9 }, { transform: `translate(${x}px,${y}px) scale(5)`, opacity: 0 }],
        { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" }
      ).onfinish = () => r.remove();

      const big = !!t?.matches(".btn.go,.btn.en,.btn.pri");
      const n = big ? 26 : t ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const p = document.createElement("div");
        p.className = "fx-p";
        p.style.background = COLORS[i % 3];
        document.body.appendChild(p);
        const a = Math.random() * Math.PI * 2;
        const d = (big ? 60 : 35) + Math.random() * (big ? 90 : 40);
        p.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 },
            { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(0)`, opacity: 0 },
          ],
          { duration: 600 + Math.random() * 400, easing: "cubic-bezier(.1,.7,.3,1)" }
        ).onfinish = () => p.remove();
      }

      if (t?.matches(".stat,.panel,.row,.bar"))
        ease(t, [{ transform: "scale(1)" }, { transform: "scale(.94)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], 400);
    };

    const onClick = (e: MouseEvent) => {
      const b = (e.target as Element).closest?.("button");
      if (!b) return;
      const inBtns = !!b.closest(".btns"), inNav = !!b.closest(".nav");
      setTimeout(() => {
        if (inBtns)
          ease(document.querySelector(".ring"), [{ transform: "scale(1)" }, { transform: "scale(1.07)" }, { transform: "scale(.98)" }, { transform: "scale(1)" }], 550);
        else if (inNav)
          ease(document.querySelector(".nav .on svg"), [{ transform: "scale(1)" }, { transform: "scale(1.6) rotate(-14deg)" }, { transform: "scale(1)" }], 500);
      }, 40);
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
