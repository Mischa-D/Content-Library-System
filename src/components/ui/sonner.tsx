import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  IconCircleCheck,
  IconInfoCircle,
  IconAlertTriangle,
  IconAlertOctagon,
  IconLoader,
} from "@tabler/icons-react";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      icons={{
        success: <IconCircleCheck size={20} />,
        info: <IconInfoCircle size={20} />,
        warning: <IconAlertTriangle size={20} />,
        error: <IconAlertOctagon size={20} />,
        loading: (
          <IconLoader
            size={20}
            style={{ animation: "spin 1s linear infinite" }}
          />
        ),
      }}
      style={
        {
          "--snack-background": "var(--popover)",
          "--snack-color": "var(--foreground)",
          "--snack-border": "1px solid var(--border)",
          "--snack-radius": "var(--radius)",
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      toastOptions={{
        style: {
          background: "var(--popover)",
          color: "var(--foreground)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
