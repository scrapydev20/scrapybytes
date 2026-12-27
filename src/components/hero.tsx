interface HeroProps {
  eyebrow: string;
  /** Title HTML; supports <br>, <span class="highlight">, etc. */
  titleHtml: string;
  ledeHtml: string;
  children?: React.ReactNode;
}

export function Hero({ eyebrow, titleHtml, ledeHtml, children }: HeroProps) {
  return (
    <section className="hero">
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="title" dangerouslySetInnerHTML={{ __html: titleHtml }} />
      <p className="lede" dangerouslySetInnerHTML={{ __html: ledeHtml }} />
      {children}
    </section>
  );
}
