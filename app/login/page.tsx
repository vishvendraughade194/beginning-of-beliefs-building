import Link from "next/link";
import { redirect } from "next/navigation";
import { ChildLoginForm, ParentLoginForm } from "@/components/AuthForms";
import { currentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await currentUser();
  if (user?.role === "parent") redirect("/parent");
  if (user?.role === "child") redirect(user.avatarReady ? "/play" : "/avatar");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card grid gap-4 p-6">
        <h1 className="font-display text-4xl">Hero gate</h1>
        <p>Use the name, family code, and secret word from your grown-up.</p>
        <ChildLoginForm />
        <p className="text-sm">Demo hero: Asha · code HEROES · secret hero123</p>
      </section>
      <section className="card grid gap-4 p-6">
        <h1 className="font-display text-4xl">Parent desk</h1>
        <p>Approve quests, add chores, and watch which values are growing.</p>
        <ParentLoginForm />
        <p className="text-sm">Demo parent: parent@beliefs.local · hero123</p>
        <Link className="font-bold text-teal" href="/register">Need a family? Start one.</Link>
      </section>
    </div>
  );
}
