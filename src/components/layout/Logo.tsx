/** ปรางค์ครึ่งซ้ายทึบ (ที่เหลืออยู่) ครึ่งขวาเป็นเส้นประ (ส่วนที่จำลอง) */
export function LogoMark({ className = "h-9 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 42" className={className} aria-hidden focusable="false">
      <path d="M15.5 1v40H2v-4h2.5v-5H7v-5h2V20c0-7 2.6-12 6.5-15z" fill="currentColor" />
      <path
        d="M17.5 5C21.4 8 23.5 13 23.5 20v7h2v5H28v5h2v4H17.5"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="1.6"
        strokeDasharray="2.6 1.9"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark />
      <span className="font-display text-xl font-medium tracking-[0.12em]">SIAM TIME</span>
    </span>
  );
}
