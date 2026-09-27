type ShowcaseSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function ShowcaseSection({ id, title, description, children }: ShowcaseSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-b py-12 last:border-b-0">
      <h2 id={`${id}-title`} className="text-display-xl font-bold">
        {title}
      </h2>
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
