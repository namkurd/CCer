import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-ink/10 bg-white/60">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-heading text-xl font-extrabold text-purple">
          🐛→🦋 Criticaller
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold"><Link href="/about" className="hover:text-purple">How scoring works</Link></nav>
      </div>
    </header>
  );
}
