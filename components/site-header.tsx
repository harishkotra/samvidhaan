import Link from "next/link";
import manifest from "@/data/corpus/manifest.json";
import { formatCompactNumber } from "@/lib/context/types";

const totalCharacters = manifest.documents.reduce(
  (total, document) => total + document.characters,
  0,
);

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule/70 bg-paper/85 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/70">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center border border-saffron/60 bg-saffron-wash/40 font-serif text-sm leading-none text-saffron transition-colors group-hover:bg-saffron group-hover:text-paper-raised"
          >
            21
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-base leading-none tracking-[0.2em] text-ink sm:text-lg">
              SAMVIDHAN
            </span>
            <span className="mt-1 hidden text-[0.55rem] font-semibold uppercase tracking-[0.17em] text-ink-faint sm:block">
              The Constitution Time Machine
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-xs sm:gap-6 sm:text-[0.78rem]">
          <Link href="/article/21" className="link-underline font-medium">
            Article 21
          </Link>
          <Link
            href="/about"
            className="link-underline hidden text-ink-soft sm:inline"
          >
            The method
          </Link>
          <Link
            href="/sources"
            className="link-underline hidden text-ink-soft sm:inline"
          >
            Sources
          </Link>
          <Link
            href="/sources"
            className="hidden items-center gap-2 border border-rule bg-paper-raised/60 px-2.5 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:border-saffron hover:text-saffron md:inline-flex"
            title="The complete context pack sent to Savant in one request"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
            {formatCompactNumber(totalCharacters)} chars · 1 request
          </Link>
        </nav>
      </div>
    </header>
  );
}
