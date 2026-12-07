import React from "react";

interface PageHeaderCardProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export function PageHeaderCard({ title, description, actions }: PageHeaderCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-lg bg-white px-5 py-5 shadow-card sm:px-7 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold text-ink sm:text-[22px]">{title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 items-end gap-3">{actions}</div>}
    </section>);

}