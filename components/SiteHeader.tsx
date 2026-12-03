import Link from "next/link";
import { logout } from "@/app/actions";
import type { PublicUser } from "@/lib/types";

export function SiteHeader({ user }: { user: PublicUser | null }) {
  const home = user?.role === "parent" ? "/parent" : user ? "/play" : "/";
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5">
      <Link href={home} className="flex items-center gap-3 no-underline">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-teal text-lg text-cream shadow-[3px_3px_0_#1c2830]">
          B
        </span>
        <span>
          <span className="block font-display text-xl leading-none">Beginning of Beliefs</span>
          <span className="text-sm text-ink/70">Building heroes under 10</span>
        </span>
      </Link>
      <nav className="flex flex-wrap items-center gap-2 text-sm font-bold">
        {user?.role === "child" && (
          <>
            <Link className="btn btn-cream min-h-10 px-3 py-2" href="/play">Academy</Link>
            <Link className="btn btn-cream min-h-10 px-3 py-2" href="/missions">Missions</Link>
            <Link className="btn btn-cream min-h-10 px-3 py-2" href="/avatar">Avatar</Link>
            <Link className="btn btn-cream min-h-10 px-3 py-2" href="/shop">Shop</Link>
          </>
        )}
        {user?.role === "parent" && (
          <Link className="btn btn-cream min-h-10 px-3 py-2" href="/parent">Parent desk</Link>
        )}
        {!user && (
          <>
            <Link className="btn btn-cream min-h-10 px-3 py-2" href="/login">Log in</Link>
            <Link className="btn btn-primary min-h-10 px-3 py-2" href="/register">Start a family</Link>
          </>
        )}
        {user && (
          <form action={logout}>
            <button className="btn btn-quiet min-h-10 px-3 py-2" type="submit">Log out</button>
          </form>
        )}
      </nav>
    </header>
  );
}
