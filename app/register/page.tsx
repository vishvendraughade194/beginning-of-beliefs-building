import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { currentUser } from "@/lib/auth";

export default async function RegisterPage() {
  const user = await currentUser();
  if (user?.role === "parent") redirect("/parent");
  if (user?.role === "child") redirect("/play");

  return (
    <section className="mx-auto grid max-w-xl gap-4">
      <div className="card grid gap-4 p-6">
        <h1 className="font-display text-5xl">Start a family</h1>
        <p>You will get a family code. Then add a hero, and they can build their character and start missions.</p>
        <RegisterForm />
        <Link className="font-bold text-teal" href="/login">Already registered? Log in.</Link>
      </div>
    </section>
  );
}
