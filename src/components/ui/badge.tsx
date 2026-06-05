import styled, { CSSObject } from "@emotion/styled";
import { ComponentProps } from "react";

const BadgeSpan = styled("span")<{ variant: BadgeVariant }>(({ variant }) => ({
  ...badgeStyles,
  ...variantStyles[variant],
}));

const badgeStyles: CSSObject = {
  display: "inline-flex",
  height: "1.25rem", // h-5
  width: "fit-content",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  gap: "0.25rem", // gap-1
  overflow: "hidden",
  borderRadius: "9999px", // rounded-4xl
  border: "1px solid transparent",
  padding: "0.125rem 0.5rem", // py-0.5 px-2
  fontSize: "0.75rem", // text-xs
  fontWeight: 500,
  whiteSpace: "nowrap",
  transition: "all",

  "&:focus-visible": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px rgb(var(--ring) / 0.5)",
  },

  '&[aria-invalid="true"]': {
    borderColor: "var(--destructive)",
    boxShadow: "0 0 0 3px rgb(var(--destructive) / 0.2)",
  },

  "@media (prefers-color-scheme: dark)": {
    '&[aria-invalid="true"]': {
      boxShadow: "0 0 0 3px rgb(var(--destructive) / 0.4)",
    },
  },

  '&:has([data-icon="inline-end"])': {
    paddingRight: "0.375rem", // pr-1.5
  },

  '&:has([data-icon="inline-start"])': {
    paddingLeft: "0.375rem", // pl-1.5
  },

  "& > svg": {
    "pointerEvents": "none",
    width: "1rem",
    height: "1rem",
  },
};

const variantStyles: Record<BadgeVariant, CSSObject> = {
  default: {
    backgroundColor: "var(--primary)",
    color: "var(--primary-foreground)",

    "& a:hover": {
      backgroundColor: "rgb(var(--primary) / 0.8)",
    },
  },
  secondary: {
    backgroundColor: "var(--secondary)",
    color: "var(--secondary-foreground)",

    "& a:hover": {
      backgroundColor: "rgb(var(--secondary) / 0.8)",
    },
  },
  destructive: {
    backgroundColor: "rgb(var(--destructive) / 0.1)",
    color: "var(--destructive)",

    "&:focus-visible": {
      boxShadow: "0 0 0 3px rgb(var(--destructive) / 0.2)",
    },

    "@media (prefers-color-scheme: dark)": {
      backgroundColor: "rgb(var(--destructive) / 0.2)",
      "&:focus-visible": {
        boxShadow: "0 0 0 3px rgb(var(--destructive) / 0.4)",
      },
    },

    "& a:hover": {
      backgroundColor: "rgb(var(--destructive) / 0.2)",
    },
  },
  outline: {
    borderColor: "var(--border)",
    backgroundColor: "rgb(var(--input) / 0.3)",
    color: "var(--foreground)",

    "& a:hover": {
      backgroundColor: "var(--muted)",
      color: "var(--muted-foreground)",
    },
  },
  ghost: {
    "&:hover": {
      backgroundColor: "var(--muted)",
      color: "var(--muted-foreground)",
    },

    "@media (prefers-color-scheme: dark)": {
      "&:hover": {
        backgroundColor: "rgb(var(--muted) / 0.5)",
      },
    },
  },
  link: {
    color: "var(--primary)",
    textUnderlineOffset: "4px",

    "&:hover": {
      textDecoration: "underline",
    },
  },
};

enum BadgeVariant {
  Default = "default",
  Secondary = "secondary",
  Destructive = "destructive",
  Outline = "outline",
  Ghost = "ghost",
  Link = "link",
}

function Badge({
  className,
  variant = BadgeVariant.Default,
  ...props
}: ComponentProps<"span"> & {
  variant?: BadgeVariant;
}) {
  return <BadgeSpan variant={variant} {...props} />;
}

export { Badge };
