"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAvatar } from "@/app/actions";
import { HAIR_COLORS, HAIR_STYLES, SHOP_ITEMS, SKINS } from "@/lib/catalog";
import type { Avatar } from "@/lib/types";
import { HeroAvatar } from "./HeroAvatar";

export function AvatarStudio({ initial, owned, heroName }: { initial: Avatar; owned: string[]; heroName: string }) {
  const router = useRouter();
  const [avatar, setAvatar] = useState(initial);
  const [name, setName] = useState(heroName);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const ownedItems = SHOP_ITEMS.filter((item) => owned.includes(item.id));

  function patch(partial: Partial<Avatar>) {
    setAvatar((current) => ({ ...current, ...partial }));
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
      <div className="card grid justify-items-center gap-3 p-5">
        <HeroAvatar avatar={avatar} size={210} />
        <p className="font-display text-3xl">{name || "Hero"}</p>
      </div>
      <form
        className="card grid gap-5 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          start(async () => {
            const result = await saveAvatar(avatar, name);
            if (result.error) {
              setError(result.error);
              return;
            }
            router.push("/play");
            router.refresh();
          });
        }}
      >
        <label className="grid gap-1 text-sm font-bold">
          Hero name
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <Picker label="Skin">
          {SKINS.map((skin) => (
            <Swatch key={skin.id} label={skin.label} color={skin.color} selected={avatar.skin === skin.id} onClick={() => patch({ skin: skin.id })} />
          ))}
        </Picker>
        <Picker label="Hair">
          {HAIR_STYLES.map((style) => (
            <Choice key={style.id} label={style.label} selected={avatar.hair === style.id} onClick={() => patch({ hair: style.id })} />
          ))}
        </Picker>
        <Picker label="Hair color">
          {HAIR_COLORS.map((color) => (
            <Swatch key={color.id} label={color.label} color={color.color} selected={avatar.hairColor === color.id} onClick={() => patch({ hairColor: color.id })} />
          ))}
        </Picker>
        <Picker label="Outfit">
          {ownedItems.filter((item) => item.kind === "outfit").map((item) => (
            <Choice key={item.id} label={item.name} selected={avatar.outfit === item.id} onClick={() => patch({ outfit: item.id })} />
          ))}
        </Picker>
        <Picker label="Pet">
          {ownedItems.filter((item) => item.kind === "pet").map((item) => (
            <Choice key={item.id} label={item.name} selected={avatar.pet === item.id} onClick={() => patch({ pet: item.id })} />
          ))}
        </Picker>
        <Picker label="Backdrop">
          {ownedItems.filter((item) => item.kind === "theme").map((item) => (
            <Choice key={item.id} label={item.name} selected={avatar.theme === item.id} onClick={() => patch({ theme: item.id })} />
          ))}
        </Picker>
        {error && <p className="rounded-2xl bg-coral/15 px-3 py-2 text-sm font-bold">{error}</p>}
        <button className="btn btn-primary" disabled={pending} type="submit">
          {pending ? "Saving..." : "This is my hero"}
        </button>
      </form>
    </div>
  );
}

function Picker({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Choice({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`btn min-h-10 px-3 py-2 ${selected ? "btn-primary" : "btn-cream"}`}>
      {label}
    </button>
  );
}

function Swatch({ label, color, selected, onClick }: { label: string; color: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="h-11 w-11 rounded-full border-2 border-ink"
      style={{ background: color, outline: selected ? "3px solid #e6a31a" : "none", outlineOffset: 2 }}
    />
  );
}
