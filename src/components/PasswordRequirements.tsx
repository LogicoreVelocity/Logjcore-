import React from 'react';
import { Check, Dot } from 'lucide-react';
import { getPasswordChecks, getPasswordStrength } from '../lib/password';
import { cn } from '../lib/utils';

const STRENGTH_META = {
  weak: { label: 'Weak', bar: 'w-1/3 bg-red-500', text: 'text-red-600' },
  fair: { label: 'Fair', bar: 'w-2/3 bg-amber-500', text: 'text-amber-600' },
  strong: { label: 'Strong', bar: 'w-full bg-emerald-600', text: 'text-emerald-700' },
} as const;

export default function PasswordRequirements({ password }: { password: string }) {
  const checks = getPasswordChecks(password);
  const strength = getPasswordStrength(password);
  const requirements = [
    { met: checks.minLength, label: 'At least 8 characters' },
    { met: checks.hasLetter, label: 'Includes a letter' },
    { met: checks.hasNumber, label: 'Includes a number' },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {requirements.map((item) => (
          <li
            key={item.label}
            className={cn(
              'flex items-center gap-1 text-xs leading-relaxed',
              item.met ? 'text-emerald-700' : 'text-slate-500',
            )}
          >
            {item.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Dot className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            )}
            <span className="sr-only">{item.met ? 'Met: ' : 'Still needed: '}</span>
            {item.label}
          </li>
        ))}
      </ul>

      {strength !== 'empty' && (
        <div className="flex items-center gap-2.5">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
            <div className={cn('h-full rounded-full transition-all duration-300', STRENGTH_META[strength].bar)} />
          </div>
          <span className={cn('w-16 text-right text-xs font-medium', STRENGTH_META[strength].text)}>
            {STRENGTH_META[strength].label}
          </span>
        </div>
      )}
    </div>
  );
}
