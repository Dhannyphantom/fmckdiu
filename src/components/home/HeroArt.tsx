"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useGSAP } from "@gsap/react";
import { gsap, DrawSVGPlugin } from "@/components/motion/Providers";

void DrawSVGPlugin;

function Vial({ x, y, w, h, label, sub, delay, cap }: { x: number; y: number; w: number; h: number; label: string; sub: string; delay: number; cap: string }) {
  return (
    <motion.g animate={{ y: [0, -12, 0], rotate: [-1, 1, -1] }} transition={{ duration: 6 + delay * 2, repeat: Infinity, ease: "easeInOut", delay }} style={{ transformOrigin: `${x + w / 2}px ${y + h}px` }}>
      <rect x={x + w * 0.22} y={y - 28} width={w * 0.56} height="32" rx="8" fill={cap} />
      <rect x={x + w * 0.18} y={y - 8} width={w * 0.64} height="14" rx="4" fill="#cbd5e1" />
      <rect x={x} y={y} width={w} height={h} rx="22" fill="url(#glass)" stroke="#ffffff" strokeOpacity=".8" strokeWidth="2" />
      <rect x={x + 10} y={y + 20} width="8" height={h - 60} rx="4" fill="#fff" opacity=".55" />
      <rect x={x + 14} y={y + h * 0.3} width={w - 28} height={h * 0.42} rx="10" fill="#fff" />
      <g transform={`translate(${x + w / 2} ${y + h * 0.41})`} stroke="#0b3f91" strokeWidth="2" strokeLinecap="round" fill="none"><circle r="5" /><path d="M-14 -14l9 9M14 -14l-9 9M-14 14l9-9M14 14l-9-9" opacity=".9" /></g>
      <text x={x + w / 2} y={y + h * 0.58} textAnchor="middle" fontSize="15" fontWeight="800" fill="#0a2342" fontFamily="var(--font-display)">{label}</text>
      <text x={x + w / 2} y={y + h * 0.66} textAnchor="middle" fontSize="9.5" fill="#44556c">{sub}</text>
    </motion.g>
  );
}

export function HeroArt() {
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 }), sy = useSpring(my, { stiffness: 60, damping: 16 });
  const tx = useTransform(sx, (v) => v * 18), ty = useTransform(sy, (v) => v * 12);
  const cx = useTransform(sx, (v) => v * -26);
  const mol = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const m = (e: MouseEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("mousemove", m);
    return () => window.removeEventListener("mousemove", m);
  }, [mx, my]);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from("path.mol", { drawSVG: "0%", duration: 2.2, stagger: 0.15, ease: "power2.inOut", delay: 0.4 });
    gsap.from("circle.node", { scale: 0, transformOrigin: "50% 50%", duration: 0.7, stagger: 0.1, ease: "back.out(2)", delay: 0.9 });
    gsap.to("circle.node", { y: "random(-6,6)", x: "random(-6,6)", duration: "random(2.5,4)", repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.2 });
  }, { scope: mol });

  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[640px]" aria-hidden>
      <motion.svg ref={mol} style={{ x: cx }} viewBox="0 0 600 480" className="absolute inset-0 h-full w-full">
        <g stroke="#0b3f91" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round">
          <path className="mol" d="M60 90 L150 60 L230 110 L300 70" /><path className="mol" d="M470 380 L520 300 L575 330" /><path className="mol" d="M40 330 L110 380 L90 450" />
        </g>
        {[[60, 90], [150, 60], [230, 110], [300, 70], [470, 380], [520, 300], [575, 330], [40, 330], [110, 380], [90, 450]].map(([x, y], i) => (
          <circle key={i} className="node" cx={x} cy={y} r={i % 3 === 0 ? 9 : 6} fill={i % 2 ? "#0e9aa7" : "#0b3f91"} fillOpacity=".75" />
        ))}
      </motion.svg>

      <motion.svg style={{ x: tx, y: ty }} viewBox="0 0 600 480" className="relative h-full w-full drop-shadow-[0_40px_50px_rgba(11,63,145,0.25)]">
        <defs>
          <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".5" stopColor="#dbeafe" stopOpacity=".7" /><stop offset="1" stopColor="#bae6fd" stopOpacity=".85" /></linearGradient>
          <linearGradient id="stone" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset="1" stopColor="#b6c4d6" /></linearGradient>
        </defs>
        <path d="M70 420 Q90 360 160 352 L460 352 Q530 360 548 420 L548 450 Q300 478 70 450 Z" fill="url(#stone)" />
        <path d="M70 420 Q300 392 548 420" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
        <Vial x={100} y={190} w={118} h={160} label="Safety" sub="Bulletins & alerts" delay={0.4} cap="#0e9aa7" />
        <Vial x={250} y={120} w={140} h={230} label="DIU" sub="Evidence-based answers" delay={0} cap="#0b3f91" />
        <Vial x={420} y={200} w={112} h={150} label="Ask" sub="Structured enquiries" delay={0.8} cap="#071a33" />
      </motion.svg>
    </div>
  );
}
