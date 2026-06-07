import styled, { CSSObject } from "@emotion/styled";


const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3rem";

export enum SidebarVariant {
  Sidebar = "sidebar",
  Floating = "floating",
  Inset = "inset",
}

export type SidebarVisualProps = {
  side: "left" | "right";
  variant: SidebarVariant;
  collapsible: "offcanvas" | "icon" | "none";
  collapsed: boolean;
};

export const SidebarWrapper = styled.div<{ variant: SidebarVariant }>(
  ({ variant }) => ({
    display: "flex",
    minHeight: "100svh",
    width: "100%",

    "--sidebar-width": `${SIDEBAR_WIDTH}`,
    "--sidebar-width-icon": `${SIDEBAR_WIDTH_ICON}`,

    ...(variant == "inset" && {
      background: "var(--sidebar)",
    }),
  }),
);

export const SidebarRoot = styled("div")({
  color: "var(--sidebar-foreground)",
  display: "block",
});

export const SidebarGap = styled.div<SidebarVisualProps>(
  ({ variant, collapsed, collapsible, side }) => {
    let width: string | number = "var(--sidebar-width)";

    if (collapsed) {
      if (collapsible === "offcanvas") {
        width = 0;
      } else if (collapsible === "icon") {
        width =
          variant === "floating" || variant === "inset"
            ? "calc(var(--sidebar-width-icon) + 1rem)"
            : "var(--sidebar-width-icon)";
      }
    }

    return {
      position: "relative",
      background: "transparent",
      width,
      transition: "width 200ms linear",

      ...(side === "right" && {
        transform: "rotate(180deg)",
      }),
    };
  },
);
export const SidebarContainer = styled.div<SidebarVisualProps>(
  ({ side, variant, collapsed, collapsible }) => {
    const styles: CSSObject = {
      position: "fixed",
      top: 0,
      bottom: 0,
      zIndex: 10,

      display: "flex",
      height: "100svh",

      transition: "left 200ms linear, right 200ms linear, width 200ms linear",

      width: "var(--sidebar-width)",
    };

    if (side === "left") {
      styles.left = 0;
    } else {
      styles.right = 0;
    }

    if (collapsed && collapsible === "offcanvas") {
      if (side === "left") {
        styles.left = "calc(var(--sidebar-width) * -1)";
      } else {
        styles.right = "calc(var(--sidebar-width) * -1)";
      }
    }

    if (collapsed && collapsible === "icon") {
      styles.width =
        variant === "floating" || variant === "inset"
          ? "calc(var(--sidebar-width-icon) + 1rem + 2px)"
          : "var(--sidebar-width-icon)";
    }

    if (variant === "floating" || variant === "inset") {
      styles.padding = "0.5rem";
    }

    if (variant === "sidebar") {
      if (side === "left") {
        styles.borderRight = "1px solid var(--sidebar-border)";
      } else {
        styles.borderLeft = "1px solid var(--sidebar-border)";
      }
    }

    return styles;
  },
);

export const SidebarInner = styled.div<{
  variant: "sidebar" | "floating" | "inset";
}>(({ variant }) => ({
  display: "flex",
  flexDirection: "column",

  width: "100%",
  height: "100%",

  background: "var(--sidebar)",

  ...(variant === "floating" && {
    borderRadius: "0.75rem",
    boxShadow: "var(--shadow-sm)",
    border: "1px solid var(--sidebar-border)",
  }),
}));

export const SidebarStatic = styled.div({
  display: "flex",
  flexDirection: "column",

  width: "var(--sidebar-width)",
  height: "100%",

  background: "var(--sidebar)",
  color: "var(--sidebar-foreground)",
});

export const SidebarRailButton = styled.button<SidebarVisualProps>(
  ({ side, collapsed, collapsible }) => {
    const styles: CSSObject = {
      position: "absolute",
      top: 0,
      bottom: 0,
      zIndex: 20,

      display: "flex",

      width: "1rem",

      transition: "all 200ms linear",

      background: "transparent",

      "&:hover::after": {
        background: "var(--sidebar-border)",
      },
    };

    const after: CSSObject = {
      content: '""',
      position: "absolute",
      top: 0,
      bottom: 0,
      width: "2px",
    };

    if (side === "left") {
      styles.right = "-1rem";
      styles.cursor = collapsed ? "e-resize" : "w-resize";

      after.left = "50%";
    }

    if (side === "right") {
      styles.left = 0;
      styles.cursor = collapsed ? "w-resize" : "e-resize";

      after.left = "50%";
    }

    if (collapsed && collapsible === "offcanvas") {
      if (side === "left") {
        styles.right = "-0.5rem";
      } else {
        styles.left = "-0.5rem";
      }

      styles.transform = "translateX(0)";

      styles["&:hover"] = {
        background: "var(--sidebar)",
      };

      after.left = "100%";
    }

    styles["&::after"] = after;

    return styles;
  },
);

export const SidebarInsetRoot = styled.main<SidebarVisualProps>(
  ({ variant, collapsed }) => ({
    position: "relative",

    display: "flex",
    flexDirection: "column",

    flex: 1,
    width: "100%",

    background: "var(--background)",

    ...(variant === "inset" && {
      margin: "0.5rem",
      marginLeft: collapsed ? "0.5rem" : 0,

      borderRadius: "0.75rem",
      boxShadow: "var(--shadow-sm)",
    }),
  }),
);

export const SidebarHeaderFooterRoot = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  padding: "0.5rem",
});

export const SidebarContentRoot = styled.div<SidebarVisualProps>(
  ({ collapsed, collapsible }) => ({
    display: "flex",
    flexDirection: "column",

    flex: 1,
    minHeight: 0,

    overflow: collapsed && collapsible === "icon" ? "hidden" : "auto",
  }),
);

export const SidebarGroupRoot = styled.div({
  position: "relative",

  display: "flex",
  flexDirection: "column",

  width: "100%",
  minWidth: 0,

  padding: "0.5rem",
});

export const SidebarGroupLabelRoot = styled.div<{
  collapsed: boolean;
}>(({ collapsed }) => ({
  display: "flex",
  alignItems: "center",

  height: "2rem",
  flexShrink: 0,

  paddingInline: "0.5rem",

  borderRadius: "0.375rem",

  fontSize: "0.75rem",
  fontWeight: 500,

  color: "color-mix(in srgb, var(--sidebar-foreground) 70%, transparent)",

  transition: "margin 200ms linear, opacity 200ms linear",

  ...(collapsed && {
    marginTop: "-2rem",
    opacity: 0,
  }),

  "& svg": {
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
  },
}));

export const SidebarGroupActionRoot = styled.button({
  position: "absolute",

  top: "0.875rem",
  right: "0.75rem",

  display: "flex",

  width: "1.25rem",
  aspectRatio: "1",

  alignItems: "center",
  justifyContent: "center",

  borderRadius: "0.375rem",

  "& svg": {
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
  },

  "&:hover": {
    background: "var(--sidebar-accent)",
    color: "var(--sidebar-accent-foreground)",
  },

  "&::after": {
    content: '""',
    position: "absolute",
    inset: "-0.5rem",
  },
});

type MenuButtonSize = "default" | "sm" | "lg";

type ActivatedMenuItemProps = {
  active: boolean;
};

type MenuItemProps = {
  size: MenuButtonSize;
};

export type SidebarMenuButtonProps = ActivatedMenuItemProps &
  MenuItemProps & {
    hasAction: boolean;
    variant: "default" | "outline";
  };

const menuButtonBaseStyles: CSSObject = {
  display: "flex", // sub is collapsed when collapsible == "icon"
  alignItems: "center",
  overflow: "hidden",
  borderRadius: "0.375rem",

  "& svg": {
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
  },

  "& > span:last-child": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  "&:hover": {
    background: "var(--sidebar-accent)",
    color: "var(--sidebar-accent-foreground)",
  },

  "&:active": {
    background: "var(--sidebar-accent)",
    color: "var(--sidebar-accent-foreground)",
  },
};

export const SidebarMenuButtonRoot = styled.button<
  { collapsed: boolean } & SidebarMenuButtonProps
>(({ collapsed, hasAction, active, size, variant }) => {
  const styles: CSSObject = {
    ...menuButtonBaseStyles,
    width: "100%",

    textAlign: "left",

    border: 0,
    background: "transparent",

    transition: "width 200ms, height 200ms, padding 200ms",

    "&:disabled": {
      opacity: 0.5,
      pointerEvents: "none",
    },
  };

  switch (size) {
    case "sm":
      styles.height = "1.75rem";
      styles.fontSize = "0.75rem";
      break;

    case "lg":
      styles.height = "3rem";
      styles.fontSize = "0.875rem";
      break;

    default:
      styles.height = "2rem";
      styles.fontSize = "0.875rem";
  }

  if (variant === "outline") {
    styles.background = "var(--background)";
    styles.boxShadow = "0 0 0 1px var(--sidebar-border)";
  }

  if (hasAction) {
    styles.paddingRight = "2rem";
  }

  if (active) {
    styles.background = "var(--sidebar-accent)";
    styles.color = "var(--sidebar-accent-foreground)";
    styles.fontWeight = 500;
  }

  if (collapsed) {
    styles.width = "2rem";
    styles.height = "2rem";
    styles.padding = "0.5rem";

    if (size === "lg") {
      styles.padding = 0;
    }
  } else {
    styles.padding = "0.5rem";
  }

  return styles;
});

export type SidebarMenuActionProps = MenuItemProps & {
  showOnHover: boolean;
  hovered: boolean;
};

export const SidebarMenuActionRoot = styled.button<SidebarMenuActionProps>(
  ({ showOnHover, hovered: visible, size }) => {
    const styles: CSSObject = {
      position: "absolute",

      right: "0.25rem",

      display: "flex",

      width: "1.25rem",
      aspectRatio: "1",

      alignItems: "center",
      justifyContent: "center",

      borderRadius: "0.375rem",

      "& svg": {
        width: "1rem",
        height: "1rem",
      },

      "&:hover": {
        background: "var(--sidebar-accent)",
        color: "var(--sidebar-accent-foreground)",
      },

      "&::after": {
        content: '""',
        position: "absolute",
        inset: "-0.5rem",
      },
    };

    switch (size) {
      case "sm":
        styles.top = "0.25rem";
        break;

      case "lg":
        styles.top = "0.625rem";
        break;

      default:
        styles.top = "0.375rem";
    }

    if (showOnHover && !visible) {
      styles.opacity = 0;
    }

    return styles;
  },
);

export type SidebarMenuBadgeProps = ActivatedMenuItemProps & MenuItemProps;

export const SidebarMenuBadgeRoot = styled.div<SidebarMenuBadgeProps>(
  ({ active, size }) => {
    const styles: CSSObject = {
      position: "absolute",

      right: "0.25rem",

      display: "flex",

      minWidth: "1.25rem",
      height: "1.25rem",

      alignItems: "center",
      justifyContent: "center",

      paddingInline: "0.25rem",

      borderRadius: "0.375rem",

      fontSize: "0.75rem",
      fontWeight: 500,

      fontVariantNumeric: "tabular-nums",
    };

    switch (size) {
      case "sm":
        styles.top = "0.25rem";
        break;

      case "lg":
        styles.top = "0.625rem";
        break;

      default:
        styles.top = "0.375rem";
    }

    if (active) {
      styles.color = "var(--sidebar-accent-foreground)";
    }

    return styles;
  },
);

export const SidebarMenuSubRoot = styled.ul({
  display: "flex",

  flexDirection: "column",

  minWidth: 0,

  gap: "0.25rem",

  marginLeft: "0.875rem",
  marginRight: "0.875rem",

  paddingLeft: "0.625rem",
  paddingRight: "0.625rem",

  paddingTop: "0.125rem",
  paddingBottom: "0.125rem",

  transform: "translateX(1px)",

  borderLeft: "1px solid var(--sidebar-border)",

  listStyle: "none",
});

export type SidebarMenuSubButtonProps = MenuItemProps & ActivatedMenuItemProps;

export const SidebarMenuSubButtonRoot = styled.a<SidebarMenuSubButtonProps>(
  ({ active, size }) => ({
    ...menuButtonBaseStyles,

    minWidth: 0,

    height: "1.75rem",

    paddingInline: "0.5rem",

    color: "var(--sidebar-foreground)",

    transform: "translateX(-1px)",

    textDecoration: "none",

    fontSize: size === "sm" ? "0.75rem" : "0.875rem",

    "& svg": {
      color: "var(--sidebar-accent-foreground)",
    },

    ...(active && {
      background: "var(--sidebar-accent)",

      color: "var(--sidebar-accent-foreground)",
    }),
  }),
);
