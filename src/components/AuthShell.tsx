import React from 'react';
import { Box, Check } from 'lucide-react';

const highlights = [
  'Drivers, vehicles and assignments on one record',
  'Approvals with an audit trail behind every change',
  'Finance ledgers that reconcile with operations',
];

interface AuthShellProps {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}

export default function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-slate-900 p-10 lg:flex xl:p-14">
        <div className="flex items-center gap-2.5">
          <Box className="h-8 w-8 text-indigo-400" aria-hidden="true" />
          <span className="text-lg font-semibold tracking-wide text-white">Class Worldwide</span>
        </div>

        <div className="flex max-w-md flex-col gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-300">Fleet operations platform</p>
          <p className="text-3xl font-semibold leading-tight text-white text-balance">
            Every driver, vehicle and approval on one operational record.
          </p>
          <ul className="flex flex-col gap-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-500">Logicore Velocity</p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-8">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <Box className="h-7 w-7 text-indigo-600" aria-hidden="true" />
            <span className="text-base font-semibold tracking-wide text-slate-900">Class Worldwide</span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance">{title}</h1>
            <p className="text-sm leading-relaxed text-slate-500 text-pretty">{description}</p>
          </div>

          <div>{children}</div>
        </div>
      </main>
    </div>
  );
}
