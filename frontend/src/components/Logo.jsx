import { Flower2 } from 'lucide-react';

export default function Logo({ compact = false }) {
  return <div className="brand-mark"><span className="brand-icon"><Flower2 size={21} strokeWidth={2.2} /></span>{!compact && <span>taskora<span className="brand-period">.</span></span>}</div>;
}
