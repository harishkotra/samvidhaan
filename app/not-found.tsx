import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-3xl flex-col justify-center px-5 sm:px-8">
      <p className="eyebrow eyebrow-saffron">Not in the archive</p>
      <h1 className="mt-3 text-5xl">404</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        This page has not been written, or the Article is not part of the exhibit
        yet. Article 21 is the journey that exists.
      </p>
      <div className="mt-8 flex gap-6 text-sm">
        <Link href="/" className="link-underline">
          Return home
        </Link>
        <Link href="/article/21" className="link-underline text-saffron">
          Explore Article 21 →
        </Link>
      </div>
    </div>
  );
}
