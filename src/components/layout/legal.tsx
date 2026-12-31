export function Legal({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
}) {
  return (
    <article className="shell section">
      <div className="max-w-3xl">
        <h1 className="heading">{title}</h1>
        <p className="muted mt-2 text-sm">Last updated: 31 December 2026</p>
        <p className="mt-6 text-pretty text-lg leading-relaxed">{intro}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-9">
            <h2 className="text-xl font-bold">{section.title}</h2>
            <p className="mt-3 text-pretty leading-relaxed">{section.text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
