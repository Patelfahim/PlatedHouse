import { useEffect, useState } from 'react';

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function CountdownTimer({ endsAt, onExpired, compact = false }) {
  const calcLeft = () => {
    const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
    return {
      hours: Math.floor(diff / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
      expired: diff <= 0,
    };
  };

  const [left, setLeft] = useState(calcLeft);

  useEffect(() => {
    if (left.expired) {
      onExpired?.();
      return undefined;
    }
    const id = setInterval(() => {
      const next = calcLeft();
      setLeft(next);
      if (next.expired) onExpired?.();
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt, left.expired]);

  if (left.expired) return null;

  if (compact) {
    return (
      <span className="font-label-md text-label-md text-error tabular-nums">
        {pad(left.hours)}:{pad(left.minutes)}:{pad(left.seconds)}
      </span>
    );
  }

  const Unit = ({ val, label }) => (
    <div className="flex flex-col items-center bg-on-secondary-fixed text-white rounded-lg px-2.5 py-1.5 min-w-[44px]">
      <span className="font-headline-md text-xl tabular-nums">{pad(val)}</span>
      <span className="font-label-sm text-[9px] uppercase tracking-wider opacity-70">{label}</span>
    </div>
  );

  return (
    <div className="flex items-center gap-1.5">
      <Unit val={left.hours} label="Hrs" />
      <span className="text-on-secondary-fixed font-bold text-lg">:</span>
      <Unit val={left.minutes} label="Min" />
      <span className="text-on-secondary-fixed font-bold text-lg">:</span>
      <Unit val={left.seconds} label="Sec" />
    </div>
  );
}
