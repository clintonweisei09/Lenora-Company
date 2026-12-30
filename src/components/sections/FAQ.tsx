import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { FaqEntry } from '@/types';
import { cn } from '@/lib/utils';

interface FAQProps {
  entries: FaqEntry[];
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  className?: string;
}

export function FAQ({ entries, title = 'Frequently Asked Questions', eyebrow = 'FAQ', subtitle, className }: FAQProps) {
  const [openId, setOpenId] = useState<string | null>(entries[0]?.id ?? null);

  // Group by category
  const grouped = entries.reduce<Record<string, FaqEntry[]>>((acc, entry) => {
    (acc[entry.category] = acc[entry.category] || []).push(entry);
    return acc;
  }, {});

  return (
    <section className={cn('section-py bg-slate-50 dark:bg-navy-900/30', className)}>
      <div className="container-px mx-auto max-w-3xl">
        <Reveal>
          <SectionHeading center eyebrow={eyebrow} title={title} subtitle={subtitle} />
        </Reveal>
        <div className="mt-12 space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-500">{category}</h3>
              <div className="space-y-3">
                {items.map((entry) => {
                  const isOpen = openId === entry.id;
                  return (
                    <Reveal key={entry.id}>
                      <div
                        className={cn(
                          'rounded-xl border bg-white dark:bg-navy-800 transition-all',
                          isOpen ? 'border-gold-400/50 shadow-md' : 'border-slate-200 dark:border-navy-700/50'
                        )}
                      >
                        <button
                          onClick={() => setOpenId(isOpen ? null : entry.id)}
                          className="flex w-full items-center justify-between gap-4 p-5 text-left"
                          aria-expanded={isOpen}
                        >
                          <span className="font-medium text-navy-950 dark:text-white">{entry.question}</span>
                          <span className="shrink-0 text-gold-500">
                            {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                          </span>
                        </button>
                        <div
                          className={cn(
                            'grid transition-all duration-300',
                            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          )}
                        >
                          <div className="overflow-hidden">
                            <p className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {entry.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
