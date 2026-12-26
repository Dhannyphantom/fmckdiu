const art = {
  capsule: <><rect x="4" y="22" width="56" height="20" rx="10" /><path d="M32 22v20" /><path d="M32 22h18a10 10 0 0 1 0 20H32z" fill="currentColor" fillOpacity=".35" /></>,
  tablet: <><circle cx="32" cy="32" r="22" /><path d="M17 47 47 17" /></>,
  molecule: <><path d="M32 8 52 20v24L32 56 12 44V20zM52 20l10-6M12 44 2 50" /><circle cx="32" cy="8" r="4" fill="currentColor" /><circle cx="52" cy="44" r="4" fill="currentColor" /><circle cx="12" cy="20" r="4" fill="currentColor" /></>,
  blister: <><rect x="8" y="4" width="48" height="56" rx="8" />{[16, 32, 48].map((y) => [21, 43].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" />))}</>,
  bottle: <><rect x="18" y="4" width="28" height="10" rx="3" /><path d="M20 14v4c-5 3-6 6-6 10v28a4 4 0 0 0 4 4h28a4 4 0 0 0 4-4V28c0-4-1-7-6-10v-4" /><path d="M14 32h36v18H14zM32 36v10M27 41h10" /></>,
};
export const Icon = ({ k, size }: { k: keyof typeof art; size: number }) => <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{art[k]}</svg>;

/** Drifting medicines behind the page, kept to the edges so text stays clear. */
export function PharmaBackdrop() {
  const items = [["capsule", 3, 14, 84], ["molecule", 90, 10, 110], ["tablet", 93, 48, 56], ["blister", 2, 56, 74], ["bottle", 88, 76, 80], ["capsule", 9, 86, 60], ["molecule", 48, 92, 70], ["tablet", 6, 34, 36]] as const;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden text-primary opacity-[0.16] dark:opacity-[0.2]">
      {items.map(([k, x, y, size], i) => <div key={i} className="drift absolute" style={{ left: `${x}%`, top: `${y}%`, animationDuration: `${14 + i * 2}s`, animationDelay: `-${i * 3}s` }}><Icon k={k} size={size} /></div>)}
    </div>
  );
}

/** Capsules dropping into a bottle, with an orbit and a heartbeat trace. */
export function PharmaScene() {
  return (
    <div aria-hidden className="relative mx-auto h-56 w-full max-w-xs text-[#72d9a8] md:h-72">
      <div className="spin absolute inset-x-0 top-2 mx-auto h-52 w-52 rounded-full border border-dashed border-white/20 md:h-64 md:w-64">
        <span className="absolute -left-4 top-1/2 text-[#f5b931]"><Icon k="molecule" size={38} /></span>
        <span className="absolute -right-4 top-1/3 text-white"><Icon k="tablet" size={32} /></span>
      </div>
      {[0, 1, 2].map((i) => <span key={i} className="fall absolute left-1/2 top-0 -ml-5" style={{ animationDelay: `${i}s`, color: ["#f5b931", "#fb7185", "#fff"][i] }}><Icon k="capsule" size={40} /></span>)}
      <div className="absolute inset-x-0 bottom-6 flex justify-center"><Icon k="bottle" size={130} /></div>
      <svg viewBox="0 0 300 40" className="absolute bottom-0 w-full" fill="none" stroke="currentColor" strokeWidth="2"><path className="pulse-line" pathLength="100" d="M0 20h90l10-14 14 30 12-24 8 8h166" /></svg>
    </div>
  );
}
