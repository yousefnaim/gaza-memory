import Image from "next/image";

/** Faint background leaf (Figma "Container", nodes 175:1838 / 175:1842 / 175:1845): 180px at 7% opacity. */
export function Leaf({ className }: { className: string }) {
  return (
    <Image
      src="/home/icons/leaf.svg"
      alt=""
      width={180}
      height={180}
      className={`pointer-events-none absolute hidden opacity-[0.07] select-none lg:block ${className}`}
    />
  );
}
