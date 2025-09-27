import { useEffect, useState } from 'react';
import Input from './Input';

export interface TimeFieldProps {
  id?: string;
  value: string; // expected hh:mm:ss
  onChange: (value: string) => void;
}

function pad2(v: string | number) {
  const n = typeof v === 'number' ? v : parseInt(v as string, 10) || 0;
  return n.toString().padStart(2, '0');
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export default function TimeField({ id, value, onChange }: TimeFieldProps) {
  const [hh, setHh] = useState('00');
  const [mm, setMm] = useState('00');
  const [ss, setSs] = useState('00');
  const [hhFocused, setHhFocused] = useState(false);
  const [mmFocused, setMmFocused] = useState(false);
  const [ssFocused, setSsFocused] = useState(false);

  useEffect(() => {
    const parts = (value || '00:00:00').split(':');
    const [h = '00', m = '00', s = '00'] = parts;
    if (!hhFocused) setHh(pad2(h));
    if (!mmFocused) setMm(pad2(m));
    if (!ssFocused) setSs(pad2(s));
  }, [value, hhFocused, mmFocused, ssFocused]);

  const update = (h: string, m: string, s: string) => {
    const newValue = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    onChange(newValue);
  };

  const onHhChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    setHh(digits);
    update(digits, mm, ss);
  };
  const onMmChange = (raw: string) => {
    let digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits.length === 2) {
      const num = clamp(parseInt(digits || '0', 10), 0, 59);
      digits = pad2(num);
    }
    setMm(digits);
    update(hh, digits, ss);
  };
  const onSsChange = (raw: string) => {
    let digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits.length === 2) {
      const num = clamp(parseInt(digits || '0', 10), 0, 59);
      digits = pad2(num);
    }
    setSs(digits);
    update(hh, mm, digits);
  };

  const onBlurPad = (segment: 'hh' | 'mm' | 'ss') => {
    if (segment === 'hh') {
      const v = pad2(hh);
      setHh(v);
      update(v, mm, ss);
    } else if (segment === 'mm') {
      const v = pad2(mm);
      setMm(v);
      update(hh, v, ss);
    } else {
      const v = pad2(ss);
      setSs(v);
      update(hh, mm, v);
    }
  };

  return (
    <div className="flex items-center gap-2" dir="ltr">
      <Input
        id={id ? `${id}-hh` : undefined}
        type="text"
        placeholder="00"
        className="w-16 text-center"
        value={hh}
        onChange={(e) => onHhChange(e.target.value)}
        onFocus={() => setHhFocused(true)}
        onBlur={() => { setHhFocused(false); onBlurPad('hh'); }}
      />
      <span className="text-gray-500">:</span>
      <Input
        id={id ? `${id}-mm` : undefined}
        type="text"
        placeholder="00"
        className="w-16 text-center"
        value={mm}
        onChange={(e) => onMmChange(e.target.value)}
        onFocus={() => setMmFocused(true)}
        onBlur={() => { setMmFocused(false); onBlurPad('mm'); }}
      />
      <span className="text-gray-500">:</span>
      <Input
        id={id ? `${id}-ss` : undefined}
        type="text"
        placeholder="00"
        className="w-16 text-center"
        value={ss}
        onChange={(e) => onSsChange(e.target.value)}
        onFocus={() => setSsFocused(true)}
        onBlur={() => { setSsFocused(false); onBlurPad('ss'); }}
      />
    </div>
  );
}


