import type { Avatar } from "@/lib/types";
import { HAIR_COLORS, SHOP_ITEMS, SKINS } from "@/lib/catalog";

export function HeroAvatar({ avatar, size = 180 }: { avatar: Avatar; size?: number }) {
  const skin = SKINS.find((item) => item.id === avatar.skin)?.color ?? "#f6d3b0";
  const hair = HAIR_COLORS.find((item) => item.id === avatar.hairColor)?.color ?? "#6b3e26";
  const outfit = SHOP_ITEMS.find((item) => item.id === avatar.outfit)?.swatch ?? "#14635c";
  const theme = SHOP_ITEMS.find((item) => item.id === avatar.theme)?.swatch ?? "#d7ead0";
  const shirt = avatar.outfit === "outfit-cape" ? "#fff8ee" : outfit;

  return (
    <svg viewBox="0 0 200 220" width={size} height={Math.round(size * 1.1)} role="img" aria-label="Hero portrait">
      <rect x="8" y="8" width="184" height="204" rx="36" fill={theme} />
      <circle cx="46" cy="46" r="16" fill="#fff8ee" opacity="0.45" />
      <ellipse cx="100" cy="198" rx="48" ry="8" fill="#1c2830" opacity="0.08" />
      {avatar.outfit === "outfit-cape" && <path d="M58 112 C40 150 38 186 62 190 L138 190 C162 186 160 150 142 112 Z" fill={outfit} />}
      <rect x="72" y="118" width="56" height="62" rx="22" fill={shirt} stroke="#1c2830" strokeWidth="3" />
      <circle cx="100" cy="132" r="6" fill={outfit} />
      <path d="M78 126 C70 150 74 168 86 170" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
      <path d="M122 126 C130 150 126 168 114 170" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
      <circle cx="100" cy="78" r="34" fill={skin} stroke="#1c2830" strokeWidth="3" />
      {avatar.hair === "crop" && <path d="M68 74 C70 46 130 46 132 74 C120 62 80 62 68 74 Z" fill={hair} />}
      {avatar.hair === "curls" && (
        <g fill={hair}>
          <circle cx="74" cy="62" r="14" />
          <circle cx="100" cy="52" r="16" />
          <circle cx="126" cy="62" r="14" />
          <circle cx="86" cy="68" r="10" />
          <circle cx="114" cy="68" r="10" />
        </g>
      )}
      {avatar.hair === "bob" && <path d="M66 78 C66 42 134 42 134 86 C134 98 126 92 120 86 C112 96 88 96 80 86 C74 94 66 98 66 78 Z" fill={hair} />}
      {avatar.hair === "bun" && (
        <g fill={hair}>
          <circle cx="100" cy="42" r="14" />
          <path d="M66 78 C66 46 134 46 134 82 C126 70 116 78 108 70 C100 80 90 68 78 76 C72 68 66 74 66 78 Z" />
        </g>
      )}
      <circle cx="88" cy="80" r="3.2" fill="#1c2830" />
      <circle cx="112" cy="80" r="3.2" fill="#1c2830" />
      <path d="M90 94 Q100 102 110 94" fill="none" stroke="#1c2830" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="80" cy="90" r="4" fill="#e15b4c" opacity="0.35" />
      <circle cx="120" cy="90" r="4" fill="#e15b4c" opacity="0.35" />
      {avatar.pet === "pet-sparrow" && <Sparrow />}
      {avatar.pet === "pet-pup" && <Pup />}
      {avatar.pet === "pet-kit" && <Kit />}
      {avatar.pet === "pet-owl" && <Owl />}
      {avatar.pet === "pet-turtle" && <Turtle />}
    </svg>
  );
}

function Sparrow() {
  return (
    <g transform="translate(146 150)">
      <ellipse cx="16" cy="18" rx="14" ry="9" fill="#e6a31a" stroke="#1c2830" strokeWidth="2" />
      <circle cx="26" cy="14" r="6" fill="#e6a31a" stroke="#1c2830" strokeWidth="2" />
      <path d="M31 14 L38 16 L31 18 Z" fill="#e15b4c" />
    </g>
  );
}

function Pup() {
  return (
    <g transform="translate(142 146)">
      <ellipse cx="20" cy="28" rx="16" ry="11" fill="#c47a45" stroke="#1c2830" strokeWidth="2" />
      <circle cx="30" cy="16" r="9" fill="#c47a45" stroke="#1c2830" strokeWidth="2" />
      <ellipse cx="22" cy="12" rx="4" ry="7" fill="#8a5430" stroke="#1c2830" strokeWidth="2" />
      <circle cx="33" cy="15" r="1.4" fill="#1c2830" />
    </g>
  );
}

function Kit() {
  return (
    <g transform="translate(146 148)">
      <ellipse cx="18" cy="26" rx="14" ry="10" fill="#e2b56a" stroke="#1c2830" strokeWidth="2" />
      <circle cx="28" cy="16" r="8" fill="#e2b56a" stroke="#1c2830" strokeWidth="2" />
      <path d="M22 10 L18 2 L26 10 Z M32 10 L36 2 L30 12 Z" fill="#e2b56a" stroke="#1c2830" strokeWidth="2" />
    </g>
  );
}

function Owl() {
  return (
    <g transform="translate(146 142)">
      <ellipse cx="18" cy="24" rx="14" ry="16" fill="#6d5a3a" stroke="#1c2830" strokeWidth="2" />
      <circle cx="13" cy="22" r="5" fill="#fff8ee" />
      <circle cx="23" cy="22" r="5" fill="#fff8ee" />
      <circle cx="13" cy="22" r="2" fill="#1c2830" />
      <circle cx="23" cy="22" r="2" fill="#1c2830" />
      <path d="M16 28 L18 32 L20 28 Z" fill="#e6a31a" />
    </g>
  );
}

function Turtle() {
  return (
    <g transform="translate(144 156)">
      <ellipse cx="18" cy="20" rx="16" ry="11" fill="#2d8a4e" stroke="#1c2830" strokeWidth="2" />
      <circle cx="32" cy="18" r="6" fill="#8fbf7a" stroke="#1c2830" strokeWidth="2" />
      <path d="M10 16 H26 M14 12 V24 M22 12 V24" stroke="#1c2830" strokeWidth="1.4" />
    </g>
  );
}
