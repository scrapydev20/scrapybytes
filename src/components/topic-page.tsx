import { Hero } from "./hero";
import { LevelSection } from "./level-section";
import { NextUp } from "./next-up";
import { TopicPager } from "./topic-pager";
import { Connections } from "./connections";
import { ReadingBar } from "./reading-bar";
import { TopicComplete } from "./topic-complete";
import { topics } from "@/lib/nav-config";
import type { PageContent } from "@/types/content";

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ");
}

function estimateReadMinutes(content: PageContent): number {
  const chunks: string[] = [
    stripHtml(content.hero.title),
    stripHtml(content.hero.lede),
    content.hero.narrativeHtml ? stripHtml(content.hero.narrativeHtml) : "",
  ];
  for (const level of content.levels) {
    chunks.push(level.title);
    for (const block of level.blocks) {
      if (block.kind === "prose" || block.kind === "raw") {
        chunks.push(stripHtml(block.html));
      } else if (block.kind === "callout") {
        chunks.push(block.title, stripHtml(block.body));
      } else if (block.kind === "heading") {
        chunks.push(block.text);
      } else if (block.kind === "grid") {
        for (const c of block.cards) chunks.push(c.label, c.value, stripHtml(c.desc));
      }
    }
  }
  const words = chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(4, Math.round(words / 220));
}

const levelLabelMap = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
} as const;

export async function TopicPage({ content }: { content: PageContent }) {
  // Each page has a signature accent colour (nav-config). Pass it down so the
  // in-page card grids pick it up as their left-border highlight.
  const topic = topics.find((t) => t.href === `/${content.slug}`);
  const accent = topic?.accent;
  const readMinutes = estimateReadMinutes(content);

  return (
    <>
      <ReadingBar
        slug={content.slug}
        num={topic?.num}
        label={topic?.label ?? content.slug}
        readMinutes={readMinutes}
        levels={content.levels.map((lvl) => ({
          level: lvl.level,
          number: lvl.number,
          label: levelLabelMap[lvl.level],
        }))}
      />
      <TopicPager slug={content.slug} />
      {content.banner && (
        <aside
          className={`series-banner${content.banner.tone === "green" ? " is-green" : ""}`}
          aria-label={content.banner.eyebrow}
        >
          <span className="series-banner-eyebrow">{content.banner.eyebrow}</span>
          <h2 className="series-banner-title">{content.banner.title}</h2>
          <div className="series-banner-body">
            {content.banner.lines.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </div>
        </aside>
      )}
      <Hero
        eyebrow={content.hero.eyebrow}
        titleHtml={content.hero.title}
        ledeHtml={content.hero.lede}
      >
        {content.hero.narrativeHtml && (
          <div
            className="page-narrative"
            dangerouslySetInnerHTML={{ __html: content.hero.narrativeHtml }}
          />
        )}
      </Hero>
      {content.levels.map((level) => (
        <LevelSection key={level.number} content={level} accent={accent} />
      ))}
      {content.connections && (
        <Connections label={topic?.label ?? ""} data={content.connections} />
      )}
      {content.closingHtml && (
        <section
          className="level"
          dangerouslySetInnerHTML={{ __html: content.closingHtml }}
        />
      )}
      <TopicComplete
        slug={content.slug}
        label={topic?.label ?? content.slug}
        accent={accent}
      />
      {content.nextUp && (
        <NextUp
          eyebrow={content.nextUp.eyebrow}
          title={content.nextUp.title}
          href={content.nextUp.href}
          label={content.nextUp.label}
          variant={content.nextUp.variant}
        />
      )}
    </>
  );
}
