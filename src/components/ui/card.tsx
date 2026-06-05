"use client";

import styled, { CSSObject } from "@emotion/styled";

type CardSize = "default" | "sm";

interface CardProps {
  size?: CardSize;
}

const cardStyles: CSSObject = {
  display: "flex",
  flexDirection: "column",
  gap: 24,

  overflow: "hidden",

  borderRadius: "1rem", // rounded-2xl

  background: "var(--card)",
  color: "var(--card-foreground)",

  paddingBlock: 24,

  fontSize: "0.875rem",

  boxShadow:
    "0 0 0 1px color-mix(in oklch, var(--foreground) 10%, transparent)",

  "&:has(> img:first-child)": {
    paddingTop: 0,
  },

  '&[data-size="sm"]': {
    gap: 16,
    paddingBlock: 16,
  },

  "& * img:first-child": {
    borderTopLeftRadius: "0.75rem", // rounded-t-xl
    borderTopRightRadius: "0.75rem",
  },

  "& * img:last-child": {
    borderBottomLeftRadius: "0.75rem", // rounded-b-xl
    borderBottomRightRadius: "0.75rem",
  },
};

const sizeStyles: Record<CardSize, CSSObject> = {
  default: {},

  sm: {
    gap: 16,
    paddingBlock: 16,
  },
};

const Card = styled.div<CardProps>(({ size = "default" }) => ({
  ...cardStyles,
  ...sizeStyles[size],
}));

const headerBaseStyles = {
  display: "grid",
  gridAutoRows: "min-content",

  alignItems: "start",
  gap: 8,

  borderTopLeftRadius: "0.75rem", // rounded-t-xl
  borderTopRightRadius: "0.75rem",

  paddingInline: 24,

  "@container card-header": {},

  '&:has([data-slot="card-action"])': {
    gridTemplateColumns: "1fr auto",
  },

  '&:has([data-slot="card-description"])': {
    gridTemplateRows: "auto auto",
  },

  "& .border-b": {
    paddingBottom: 24,
  },
} satisfies CSSObject;

const headerSizeStyles: Record<CardSize, CSSObject> = {
  default: {},

  sm: {
    paddingInline: 16,

    "& .border-b": {
      paddingBottom: 16,
    },
  },
};

const CardHeader = styled.div<CardProps>(({ size = "default" }) => ({
  ...headerBaseStyles,
  ...headerSizeStyles[size],
}));

const CardTitle = styled.h3({
  fontFamily: "var(--font-heading)",
  fontSize: "1rem",
  fontWeight: 500,
});

const CardDescription = styled.p({
  fontSize: "0.875rem",
  color: "var(--muted-foreground)",
});

const CardAction = styled.div({
  gridColumnStart: 2,
  gridRowStart: 1,
  gridRowEnd: "span 2",
  alignSelf: "start",
  justifySelf: "end",
});

const CardContent = styled.div<{ size?: CardSize }>(({ size = "default" }) => {
  return size == "default" ? { paddingInline: 24 } : { paddingInline: 16 };
});

const CardFooter = styled.div({
  display: "flex",
  alignItems: "center",

  borderBottomLeftRadius: "0.75rem",
  borderBottomRightRadius: "0.75rem",

  paddingInline: 24,

  ".border-t &": {
    paddingTop: 24,
  },

  '[data-size="sm"] &': {
    paddingInline: 16,
  },

  '[data-size="sm"] .border-t &': {
    paddingTop: 16,
  },
});

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
