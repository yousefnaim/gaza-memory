import Image from "next/image";

/** Colors the `<accent>…</accent>` part of a rich message in brand green (Figma section titles). */
export function accent(chunks: React.ReactNode) {
  return <span className="text-primary">{chunks}</span>;
}

const SIZES = {
  /** 49px ("من نحن", node 127:11931; "شارك شهادتك عن غزة" on home, node 55:6477). */
  lg: "text-display-2xl lg:text-display-4xl",
  /** 31px ("شارك شهادتك عن غزة" on the about page, node 192:3144). */
  md: "text-display-xl lg:text-display-2xl",
} as const;

/** Figma section title: bold, centered, with the 28px sprout mark at the start. */
export function SectionHeading({
  children,
  sprout = true,
  size = "lg",
}: {
  children: React.ReactNode;
  sprout?: boolean;
  size?: keyof typeof SIZES;
}) {
  return (
    <h2 className={`flex items-center justify-center gap-2.5 text-center font-bold text-foreground ${SIZES[size]}`}>
      {sprout && <Image src="/home/icons/sprout.svg" alt="" width={28} height={28} className="shrink-0" />}
      <span>{children}</span>
    </h2>
  );
}
