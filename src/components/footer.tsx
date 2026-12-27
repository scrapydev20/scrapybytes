import Link from "next/link";
import { philosophyTopic, topics, tracks } from "@/lib/nav-config";

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner footer-inner-expanded">
        <div className="footer-brand-col">
          <div className="footer-brand">
            scrapy<b>bytes</b>
          </div>
          <p className="footer-tag">
            A layered field guide to the foundations of computing — taught from first principles with Rust &amp; C side by side.
          </p>
          <div className="footer-social">
            <a
              href="https://x.com/ashutoshrana_20"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ashutosh Rana on X"
            >
              <XIcon />
              <span>@ashutoshrana_20</span>
            </a>
          </div>
          <div className="footer-meta-links">
            <Link href={philosophyTopic.href}>Philosophy</Link>
            <Link href="/sponsors">Sponsors</Link>
            <Link href="/pricing">Pricing &amp; FAQ</Link>
          </div>
        </div>

        <div className="footer-tracks">
          {tracks.map((track) => {
            const trackTopics = topics.filter((t) => t.track === track.id);
            return (
              <div key={track.id} className="footer-col">
                <h4 style={{ ["--track-accent" as string]: track.accent }}>
                  <span>{track.shortLabel}</span>
                  <span className="footer-track-range">{track.range}</span>
                </h4>
                <ul>
                  {trackTopics.map((t) => (
                    <li key={t.href}>
                      <Link href={t.href}>
                        <span className="footer-topic-num">{t.num}</span>
                        <span>{t.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="footer-bottom">
        <span>{"// © Ashutosh Rana 2026 · ScrapyBytes"}</span>
        <span className="footer-levels-legend">
          <span style={{ color: "var(--neon-lime)" }}>● Beginner</span>
          <span style={{ color: "var(--neon-cyan)" }}>● Intermediate</span>
          <span style={{ color: "var(--neon-magenta)" }}>● Advanced</span>
        </span>
      </div>
    </footer>
  );
}
