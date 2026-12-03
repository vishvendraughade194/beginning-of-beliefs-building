import { redirect } from "next/navigation";
import { ShopStand } from "@/components/ShopStand";
import { requireUser } from "@/lib/auth";
import { SHOP_ITEMS } from "@/lib/catalog";

export default async function ShopPage() {
  const user = await requireUser();
  if (user.role !== "child") redirect("/parent");
  if (!user.avatarReady) redirect("/avatar");
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-display text-5xl">Hero shop</h1>
        <p>Coins come from missions. Wear what you buy, or come back and switch.</p>
      </div>
      <ShopStand items={SHOP_ITEMS} owned={user.ownedItemIds} coins={user.coins} />
    </div>
  );
}
