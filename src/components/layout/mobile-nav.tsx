"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type MobileNavProps = {
  signedIn: boolean;
  labels: {
    menu: string;
    close: string;
    login: string;
    register: string;
    items: { href: string; label: string }[];
  };
};

/** Below 1280px the header nav (and, on phones, the auth buttons) live in this sheet. */
export function MobileNav({ signedIn, labels }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon-xs" className="size-9 xl:hidden" aria-label={labels.menu}>
          <Icon name="category" size={22} />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content className="fixed inset-y-0 end-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-6 bg-background p-6 shadow-dropdown outline-none data-open:animate-in data-open:slide-in-from-end data-closed:animate-out data-closed:slide-out-to-end">
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="text-display-lg font-bold">{labels.menu}</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon-xs" className="size-9" aria-label={labels.close}>
                <Icon name="close-square" size={22} />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="sr-only">{labels.menu}</DialogPrimitive.Description>
          <nav className="flex flex-col">
            {labels.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-muted py-3 text-base text-nav-foreground outline-none hover:text-primary focus-visible:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {!signedIn && (
            <div className="mt-auto flex flex-col gap-3 sm:hidden">
              <Button asChild>
                <Link href="/login" onClick={() => setOpen(false)}>
                  {labels.login}
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/register" onClick={() => setOpen(false)}>
                  {labels.register}
                </Link>
              </Button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
