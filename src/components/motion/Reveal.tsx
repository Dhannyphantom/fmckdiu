"use client";
import { motion, type HTMLMotionProps } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;
const vp = { once: true, amount: 0.12 } as const;

/** Quick, short-travel reveal. Fires early (12% visible) so nothing feels like it is waiting on you. */
export function Reveal({ children, delay = 0, y = 14, className, ...rest }: { delay?: number; y?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={vp} transition={{ duration: 0.45, delay, ease }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className, gap = 0.05, ...rest }: { gap?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div variants={{ hide: {}, show: { transition: { staggerChildren: gap } } }} initial="hide" whileInView="show" viewport={vp} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

export function Item({ children, className, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={{ hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}
