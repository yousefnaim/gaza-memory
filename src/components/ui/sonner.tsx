"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

import { Icon } from "@/components/icons/icon";
import { Spinner } from "@/components/ui/spinner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <Icon name="tick-square" size={20} className="text-success" />,
        info: <Icon name="info-square" size={20} className="text-info" />,
        warning: <Icon name="danger-triangle" size={20} className="text-warning-foreground" />,
        error: <Icon name="danger-circle" size={20} className="text-destructive" />,
        loading: <Spinner className="size-5" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-md)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast font-sans",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
