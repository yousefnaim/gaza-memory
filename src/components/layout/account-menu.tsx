"use client";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";

type AccountMenuProps = {
  name: string;
  isJournalist: boolean;
  signOutAction: () => Promise<void>;
  labels: { account: string; application: string; signOut: string; profile: string; saved: string; privacy: string };
};

/** Signed-in replacement for the header's sign-in / register buttons. */
export function AccountMenu({ name, isJournalist, signOutAction, labels }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 max-w-[180px] gap-2 px-2" aria-label={labels.account}>
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-full bg-solid-action text-xs-1 font-bold text-primary-foreground"
          >
            {[...name][0]}
          </span>
          <span className="hidden truncate text-xs-1 sm:inline">{name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">
            <Icon name="profile" size={18} />
            {labels.profile}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/account/saved">
            <Icon name="bookmark" size={18} />
            {labels.saved}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/account/privacy">
            <Icon name="shield-done" size={18} />
            {labels.privacy}
          </Link>
        </DropdownMenuItem>
        {isJournalist && (
          <DropdownMenuItem asChild>
            <Link href="/account/application">
              <Icon name="document" size={18} />
              {labels.application}
            </Link>
          </DropdownMenuItem>
        )}
        <form action={signOutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <Icon name="logout" size={18} />
              {labels.signOut}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
