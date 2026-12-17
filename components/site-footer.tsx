import Link from "next/link";
import manifest from "@/data/corpus/manifest.json";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";

const totalCharacters = manifest.documents.reduce(
  (total, document) => total + document.characters,
  0,
);
const totalPages = manifest.documents.reduce(
  (total, document) => total + document.pages,
  0,
);

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-night-rule bg-night text-night-text">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_0.8fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid h-8 w-8 place-items-center border border-brass/50 font-serif text-sm leading-none text-brass"
            >
              21
            </span>
            <p className="font-serif text-lg tracking-[0.18em]">SAMVIDHAN</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-night-muted">
            An interactive exhibit of how the Indian Constitution has been read,
            argued over and reinterpreted. Article 21 is the first journey.
          </p>
          <p className="mt-4 text-xs text-night-muted">
            A historical exhibit, not legal advice.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-night-muted">
            Built by{" "}
            <a
              href="https://harishkotra.me"
              target="_blank"
              rel="noreferrer"
              className="link-underline text-night-text"
            >
              Harish Kotra
            </a>
            {" · "}
            <a
              href="https://dailybuild.xyz"
              target="_blank"
              rel="noreferrer"
              className="link-underline text-night-text"
            >
              Checkout my other builds
            </a>
          </p>
        </div>

        <div className="text-sm">
          <p className="eyebrow text-brass">The exhibit</p>
          <ul className="mt-4 space-y-2.5 text-night-muted">
            <li>
              <Link href="/article/21" className="link-underline hover:text-night-text">
                Article 21
              </Link>
            </li>
            <li>
              <Link href="/about" className="link-underline hover:text-night-text">
                The method
              </Link>
            </li>
            <li>
              <Link href="/sources" className="link-underline hover:text-night-text">
                Sources & provenance
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-brass">One request</p>
          <p className="mt-4 font-serif text-3xl leading-none">
            {formatCompactNumber(totalCharacters)}
          </p>
          <p className="mono-label mt-1.5 text-night-muted">
            characters · {formatNumber(totalPages)} pages
          </p>
          <p className="mt-4 text-sm leading-relaxed text-night-muted">
            Savant 1.4 reads the complete curated Article 21 context pack in a
            single request. No retrieval step decides what it gets to see.
          </p>
          <p className="mt-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-brass">
            26 January 1950 → present
          </p>
        </div>
      </div>
    </footer>
  );
}
