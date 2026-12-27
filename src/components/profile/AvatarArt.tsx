import React from "react";
import type { AvatarId } from "@/lib/avatars";

/*
 * Original drawings for the ready-made avatars, on a 64×64 square that the round avatar crops.
 * Like the category tiles these are illustrations, so their colours are fixed and look the same
 * in light and dark mode.
 */

const INK = "#2b2233";

/** Neck, ears and face. `shade` is the slightly darker skin used for the neck and nose. */
function Head({ skin, shade, ears = true, jaw = 14 }: { skin: string; shade: string; ears?: boolean; jaw?: number }) {
  return (
    <>
      <path d="M26 42h12v10q-6 6-12 0z" fill={shade} />
      {ears && (
        <>
          <circle cx="17.500" cy="34" r="3.400" fill={skin} />
          <circle cx="46.500" cy="34" r="3.400" fill={skin} />
        </>
      )}
      <path d={`M18 28c0-9 6-14 14-14s14 5 14 14v6c0 8-6 ${jaw}-14 ${jaw}s-14-${jaw - 8}-14-${jaw}z`} fill={skin} />
    </>
  );
}

function Eyes({ y = 34, x = 6.2, lashes = false }: { y?: number; x?: number; lashes?: boolean }) {
  return (
    <>
      {[-1, 1].map((side) => {
        const cx = 32 + side * x;
        return (
          <React.Fragment key={side}>
            <ellipse cx={cx} cy={y} rx="1.900" ry="2.300" fill={INK} />
            <circle cx={cx + 0.7} cy={y - 0.8} r="0.700" fill="#fff" />
            {lashes && (
              <path
                d={`M${cx - side * 2.2} ${y - 1.4}q${side * 2} -2.600 ${side * 4.6} 0.600`}
                fill="none"
                stroke={INK}
                strokeWidth="1.200"
                strokeLinecap="round"
              />
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}

function Brows({ y = 29, color, width = 1.5 }: { y?: number; color: string; width?: number }) {
  return (
    <path
      d={`M22.600 ${y + 1}q2.400-2.300 5.600-1.300M41.400 ${y + 1}q-2.400-2.300-5.600-1.300`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

function Nose({ color }: { color: string }) {
  return <path d="M31 38.500q1.200 0.900 2.300 0" fill="none" stroke={color} strokeWidth="1.300" strokeLinecap="round" />;
}

function Cheeks({ y = 38.5 }: { y?: number }) {
  return (
    <g fill="#f0657a" opacity="0.350">
      <circle cx="22.500" cy={y} r="2.400" />
      <circle cx="41.500" cy={y} r="2.400" />
    </g>
  );
}

function Lips({ color }: { color: string }) {
  return <path d="M28 42q2-1.300 4-0.300q2-1 4 0.300q-4 4.200-8 0z" fill={color} />;
}

const ART: Record<AvatarId, { background: string; art: React.ReactNode }> = {
  // Messy brown hair, big smile, striped T-shirt.
  boy: {
    background: "#bfe0ff",
    art: (
      <>
        <path d="M11 66c0-11 8-16 21-16s21 5 21 16z" fill="#facc15" />
        <path d="M13 58h38M11.500 63h41" stroke="#f97316" strokeWidth="2.600" />
        <Head skin="#f7c9a3" shade="#e0a47a" />
        <path d="M25.500 50q6.500 6 13 0" fill="none" stroke="#f97316" strokeWidth="2.200" strokeLinecap="round" />
        <path d="M16.500 31C13 20 19 9 30 10c2-3 6-3 8-1 7 0 12 8 9.500 22-1.500-4-3-6-5-7.500-2 1.500-4 2-6.500 1.500 1-1 1.500-2 1.500-3-4 3.500-9 4.500-13 3.500 1-.8 1.700-1.700 2-2.700-4 1.500-7.500 3.500-10 8.200z" fill="#6f4325" />
        <Brows color="#6f4325" />
        <Eyes />
        <Nose color="#e0a47a" />
        <path d="M26.500 41h11q-1 5.200-5.500 5.200T26.500 41z" fill="#8f2f3c" />
        <path d="M27.500 41h9l-.6 1.500h-7.800z" fill="#fff" />
        <Cheeks />
      </>
    ),
  },
  // Spiky blue hair, headphones, hoodie, cheeky one-sided grin.
  "funky-boy": {
    background: "#ffd9a8",
    art: (
      <>
        <path d="M10 66c0-12 9-17 22-17s22 5 22 17z" fill="#7c3aed" />
        <Head skin="#d99b6c" shade="#b97a4e" ears={false} />
        <path d="M20 51q12 11 24 0l2 4q-14 11-28 0z" fill="#5b21b6" />
        <path d="M28 57v6M36 57v6" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
        <path d="M17 31l-4.500-8 5.500.5L15 12l8.500 5L25 6l7 8 6-9 2.500 10L49 9l-2 11.500 5-1L47 31c-1.500-4-3-6-5-7l-3 3-3.500-3.500L32 27l-3.500-3.500L25 27l-3-3c-2 1-3.500 3-5 7z" fill="#0ea5e9" />
        <path d="M25 14l2 6M38 13l-1 6" stroke="#7dd3fc" strokeWidth="1.500" strokeLinecap="round" />
        <path d="M15.500 34C13 14 23 9.500 32 9.500S51 14 48.500 34" fill="none" stroke={INK} strokeWidth="2.800" />
        <rect x="12" y="29.500" width="6.500" height="11" rx="3.200" fill="#ef4444" />
        <rect x="45.500" y="29.500" width="6.500" height="11" rx="3.200" fill="#ef4444" />
        <path d="M23 29.200l5.400 0.600M41 28q-3-1.600-5.400-0.200" fill="none" stroke="#1e3a5f" strokeWidth="1.700" strokeLinecap="round" />
        <Eyes />
        <Nose color="#b97a4e" />
        <path d="M27.500 42.500q5 2.600 9.500-1.500" fill="none" stroke="#7a2e22" strokeWidth="1.800" strokeLinecap="round" />
      </>
    ),
  },
  // Side-parted hair, trimmed beard, glasses, suit and tie.
  gentleman: {
    background: "#cfe8dc",
    art: (
      <>
        <path d="M9 66c0-12 9-17 23-17s23 5 23 17z" fill="#26324d" />
        <path d="M24.500 49.500L32 60l7.500-10.500V66h-15z" fill="#fff" />
        <Head skin="#eab68c" shade="#cc9267" />
        <path d="M24.500 49.500L32 57l-5 4.500-5.500-10zM39.500 49.500L32 57l5 4.500 5.500-10z" fill="#f4f6fb" />
        <path d="M30 56.500h4l1.600 9.500h-7.200z" fill="#b91c3c" />
        <path d="M17.800 33c1.500 3 3.200 4.500 5.200 5 3-.8 5.500-1.200 9-1.200s6 .4 9 1.200c2-.5 3.700-2 5.200-5C46.500 44 41 49.500 32 49.500S17.500 44 17.800 33z" fill="#3b2a22" />
        <path d="M28 42.200q4-1.600 8 0q-4 3.400-8 0z" fill="#e8a08c" />
        <path d="M17 31c-2.500-12 4-20 15-20 12 0 17.500 8 15 20-1-4-2.500-6.500-4.500-8-7 .5-13-.5-17.500-4-1.500 4.500-5.500 7-8 12z" fill="#3b2a22" />
        <Brows color="#3b2a22" y={28.500} width={1.800} />
        <Eyes y={33.500} />
        <g fill="none" stroke="#20283b" strokeWidth="1.300">
          <circle cx="25.800" cy="33.500" r="4.600" />
          <circle cx="38.200" cy="33.500" r="4.600" />
          <path d="M30.400 33q1.600-1 3.200 0M21.200 33l-3.200-.8M42.800 33l3.200-.8" />
        </g>
      </>
    ),
  },
  // Two pigtails with bows, fringe, freckles.
  girl: {
    background: "#ffd3e0",
    art: (
      <>
        <path d="M16 24C5 24 5 40 9 47c5 0 9-6 9-13zM48 24c11 0 11 16 7 23-5 0-9-6-9-13z" fill="#a8572a" />
        <path d="M12 66c0-11 8-16 20-16s20 5 20 16z" fill="#22b8a6" />
        <Head skin="#fbd0b0" shade="#e6a98a" />
        <path d="M25 50.500q7 6 14 0l1.500 2.500q-8.500 7-17 0z" fill="#fff" />
        <path d="M16.800 32C13 18 20 9.500 32 9.500S51 18 47.200 32c-.8-3.500-2-6-3.700-8-7 2.500-16 2.500-23 0-1.700 2-2.900 4.500-3.700 8z" fill="#c0692f" />
        <path d="M26 23.500l1.500-6M32 24v-6.500M38 23.500l-1.500-6" stroke="#a8572a" strokeWidth="1.200" strokeLinecap="round" />
        <path d="M15.500 24l-6-4v8zM15.500 24l3.500-5 1 7zM48.500 24l6-4v8zM48.500 24l-3.500-5-1 7z" fill="#ec4899" />
        <Brows color="#a8572a" />
        <Eyes lashes />
        <Nose color="#e6a98a" />
        <path d="M27 41q5 4.800 10 0" fill="none" stroke="#b83256" strokeWidth="1.700" strokeLinecap="round" />
        <Cheeks />
        <g fill="#d08a63">
          <circle cx="21.500" cy="37" r="0.500" />
          <circle cx="23.800" cy="37.600" r="0.500" />
          <circle cx="40.200" cy="37.600" r="0.500" />
          <circle cx="42.500" cy="37" r="0.500" />
        </g>
      </>
    ),
  },
  // Pink and purple bob, round tinted sunglasses, star earring, denim jacket.
  "funky-girl": {
    background: "#d6f5b0",
    art: (
      <>
        <path d="M32 7c14 0 20 9 20 21 0 8 1 14 3 19-7 3-13 2-16 0H25c-3 2-9 3-16 0 2-5 3-11 3-19C12 16 18 7 32 7z" fill="#d946ef" />
        <path d="M10 66c0-11 9-16 22-16s22 5 22 16z" fill="#2563eb" />
        <path d="M24 50.500L32 62l8-11.500V66H24z" fill="#111827" />
        <Head skin="#b9774d" shade="#97592f" ears={false} />
        <path d="M16.500 34C14 18 21 10 32 10s18 8 15.500 24c-1.500-3-2.500-6-2.800-9C35 25 27 22 23 17c-1 6-4.500 9-6.500 17z" fill="#e879f9" />
        <path d="M23 17c4 5 12 8 21.700 8-.6-5-3-9-6.700-11.500C33 11 26 12 23 17z" fill="#8b5cf6" />
        <Brows color="#6b21a8" y={27.500} />
        <g stroke="#1f2937" strokeWidth="1.400">
          <circle cx="25.500" cy="34" r="5" fill="#fb7185" />
          <circle cx="38.500" cy="34" r="5" fill="#fb7185" />
          <path d="M30.500 33.500q1.500-1.200 3 0" fill="none" />
        </g>
        <path d="M22.800 33l2.400-2.400M35.800 33l2.400-2.400" stroke="#fff" strokeWidth="1.300" strokeLinecap="round" opacity="0.800" />
        <Nose color="#97592f" />
        <Lips color="#e11d74" />
        <path d="M47 41.500l1 2.200 2.400.3-1.800 1.600.5 2.400-2.100-1.200-2.100 1.200.5-2.400-1.800-1.600 2.400-.3z" fill="#fde047" />
      </>
    ),
  },
  // Hair in a bun, pearl earrings and necklace, burgundy dress.
  lady: {
    background: "#e3d8fb",
    art: (
      <>
        <circle cx="32" cy="9.500" r="7.500" fill="#33201c" />
        <path d="M11 66c0-11 8-16 21-16s21 5 21 16z" fill="#9f1239" />
        <path d="M23 50.500q9 13 18 0l-3-1.500H26z" fill="#eab28e" />
        <Head skin="#f3c3a0" shade="#d99f7c" />
        <path d="M16.800 33C13 19 20 10.500 32 10.500S51 19 47.200 33c-1-5-3-9-6.200-11.500C37 20 34 18.500 32 16c-2 2.500-5 4-9 5.500-3.200 2.500-5.200 6.500-6.200 11.500z" fill="#452a24" />
        <path d="M26 7q5-3.500 10 0" fill="none" stroke="#6b463c" strokeWidth="1.300" strokeLinecap="round" />
        <Brows color="#452a24" y={28.500} />
        <Eyes lashes />
        <Nose color="#d99f7c" />
        <Lips color="#c81e4a" />
        <Cheeks />
        <g fill="#fffdf6" stroke="#d8cfc0" strokeWidth="0.500">
          <circle cx="17" cy="39.500" r="1.800" />
          <circle cx="47" cy="39.500" r="1.800" />
          <circle cx="25.200" cy="51.500" r="1.400" />
          <circle cx="28" cy="53.800" r="1.400" />
          <circle cx="32" cy="54.800" r="1.600" />
          <circle cx="36" cy="53.800" r="1.400" />
          <circle cx="38.800" cy="51.500" r="1.400" />
        </g>
      </>
    ),
  },
};

/** One avatar drawing. Fills its parent; the parent crops it to a circle. */
export function AvatarArt({ id }: { id: AvatarId }) {
  const { background, art } = ART[id];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true" focusable="false">
      <rect width="64" height="64" fill={background} />
      {art}
    </svg>
  );
}
