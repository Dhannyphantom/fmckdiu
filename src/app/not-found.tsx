import { TLink } from "@/components/motion/TLink";
export default function NotFound() {
  return (<div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"><p className="font-display text-8xl font-extrabold text-primary">404</p><h1 className="text-2xl font-bold">We couldn&apos;t find that page</h1><TLink href="/" className="rounded-full bg-primary px-6 py-3 font-semibold text-white">Back to home</TLink></div>);
}
