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
  labels: { account: string; application: string; signOut: string };
};

/** Signed-in replacement for the header's sign-in / register buttons. */
export function AccountMenu({ name, isJournalist, signOutAction, labels }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-9 max-w-[180px] gap-2 px-3" aria-label={labels.account}>
          <Icon name="profile" size={20} />
          <span className="truncate text-sm">{name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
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
