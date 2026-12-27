import Link from "next/link";
import { numberedTopics } from "@/lib/nav-config";
import { XCard } from "@/components/x-card";
import { HomeHeroActions } from "@/components/home-hero-actions";
import { HomeCurriculum } from "@/components/home-curriculum";

export default function HomePage() {
  const first = numberedTopics[0];

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-text">
          <p className="home-eyebrow">Computing from the ground up</p>
          <h1 className="home-title">
            <span className="accent-lime">Scrapy</span>
            <br />
            <span className="accent-cyan">Bytes</span>
          </h1>
          <p className="home-tagline">
            A layered field guide from transistors to zero-knowledge proofs. Real{" "}
            <strong>Rust</strong> and <strong>C</strong> side by side, with interactive
            simulators and three depth levels on every page.
          </p>
          <HomeHeroActions />
        </div>
        <XCard />
      </section>

      <HomeCurriculum />

      <div className="stack-section">
        <div className="stack-grid">
          <div>
            <p className="stack-label">The abstraction stack (reading order)</p>
            <div className="stack-layers">
              <div className="stack-layer hl-violet">
                <div className="stack-layer-name">Cryptography</div>
                <div className="stack-layer-val">
                  ECC · Digital Signatures · SHA-256 · AES · ZK Proofs
                </div>
              </div>
              <div className="stack-layer hl-cyan">
                <div className="stack-layer-name">Networks</div>
                <div className="stack-layer-val">
                  TCP/IP · Distributed Systems · CAP · PACELC · Bitcoin
                </div>
              </div>
              <div className="stack-layer hl-amber">
                <div className="stack-layer-name">Structures</div>
                <div className="stack-layer-val">
                  Arrays · Linked Lists · Hashing · Trees · Graphs · Big O
                </div>
              </div>
              <div className="stack-layer hl-lime">
                <div className="stack-layer-name">Systems</div>
                <div className="stack-layer-val">
                  CPU · RAM &amp; Virtual Memory · OS · Pointers · Runtime
                </div>
              </div>
              <div className="stack-layer hl-magenta">
                <div className="stack-layer-name">Hardware</div>
                <div className="stack-layer-val">
                  Number Systems · Binary · ASCII &amp; UTF-8 · Logic Gates
                </div>
              </div>
            </div>
          </div>

          <div className="stack-guide-card">
            <p className="stack-label">How every page is structured</p>
            <div className="stack-tier-list">
              <div className="stack-tier-item">
                <span className="stack-tier-badge is-beginner">01 Beginner</span>
                <p>Intuition first. Physical analogies, live widgets, and zero assumed jargon.</p>
              </div>
              <div className="stack-tier-item">
                <span className="stack-tier-badge is-intermediate">02 Intermediate</span>
                <p>How the machine implements it, with runnable-style Rust &amp; C comparisons.</p>
              </div>
              <div className="stack-tier-item">
                <span className="stack-tier-badge is-advanced">03 Advanced</span>
                <p>Edge cases, failure modes, hardware realities, and real-world system tradeoffs.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="home-footer-cta">
        <Link
          className="start-btn"
          href={first.href}
          style={{ ["--card-accent" as string]: first.accent }}
        >
          Start with {first.label} →
        </Link>
        <span className="reading-time">
          {numberedTopics.length} topics &nbsp;·&nbsp; Beginner → Advanced each
        </span>
      </div>
    </>
  );
}
