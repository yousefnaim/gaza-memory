import Image from "next/image";
import { BrandLockup } from "@/components/shared/brand-lockup";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  /** The site header (desktop only, as in Figma). */
  header: React.ReactNode;
  /** Journalist form: the form column needs room for the 715px card. */
  wide?: boolean;
  children: React.ReactNode;
};

/**
 * Layout of every auth screen (Figma page "ui login").
 *
 * - ≥1024px (desktop frames, 1728): header, then the photo panel on the end
 *   side (948/1728 of the width, diagonal scrim, decorative leaves) and the
 *   card centred in the start column.
 * - <1024px (mobile frames, 390): the photo fills the screen behind a flat
 *   scrim; the white brand lockup sits 60px from the top and the card floats
 *   below it with a 26px gutter.
 */
export function AuthShell({ header, wide, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="hidden lg:contents">{header}</div>

      <main className="relative isolate flex flex-1 flex-col lg:flex-row">
        <div
          aria-hidden
          className="fixed inset-0 -z-10 overflow-hidden auth-photo lg:sticky lg:inset-auto lg:top-20 lg:z-0 lg:order-last lg:h-[calc(100dvh-5rem)] lg:w-[54.86%] lg:shrink lg:self-start"
        >
          <div className="absolute inset-0 bg-scrim lg:bg-transparent lg:bg-scrim-gradient" />
          {/* Figma "Container" leaves (nodes 99:10249, 73:2243): 152×157 at 20%. */}
          <Leaf className="-end-[18px] top-3.5" />
          <Leaf className="start-[16.9%] -bottom-[22px]" />
        </div>

        <section
          className={cn(
            "relative flex flex-1 flex-col items-center px-6.5 pb-8 lg:justify-center lg:overflow-hidden lg:py-10",
            // Figma: the 735px journalist card sits 22px from the photo; the 569px card is centred.
            wide ? "lg:min-w-[779px] lg:px-[22px]" : "lg:min-w-[601px] lg:px-8",
          )}
        >
          {/* Figma node 73:2246: 180px leaf at 7%, tucked under the header corner. */}
          <Image
            unoptimized
            src="/auth/leaf-large.svg"
            alt=""
            aria-hidden
            width={180}
            height={180}
            className="pointer-events-none absolute -start-5 -top-2.5 hidden size-45 opacity-[0.07] select-none lg:block"
          />
          <BrandLockup variant="inverse" className="mt-15 mb-4 lg:hidden" />
          <div className="flex w-full flex-1 items-center justify-center lg:-mt-6">{children}</div>
        </section>
      </main>
    </div>
  );
}

function Leaf({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute hidden h-[157px] w-[152px] opacity-20 lg:block", className)}>
      <Image
        unoptimized
        src="/auth/leaf.svg"
        alt=""
        width={134}
        height={139}
        className="absolute start-[11.84%] top-[6.71%] h-[139px] w-[134px] select-none"
      />
    </div>
  );
}
