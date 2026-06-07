"use client";

import { IconLayoutSidebarLeftCollapse } from "@tabler/icons-react";

import { Button, ButtonSize, ButtonVariant } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  createContext,
  Fragment,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import styled from "@emotion/styled";
import {
  SidebarContainer,
  SidebarContentRoot,
  SidebarGap,
  SidebarGroupActionRoot,
  SidebarGroupLabelRoot,
  SidebarGroupRoot,
  SidebarHeaderFooterRoot,
  SidebarInner,
  SidebarInsetRoot,
  SidebarMenuActionProps,
  SidebarMenuActionRoot,
  SidebarMenuBadgeProps,
  SidebarMenuBadgeRoot,
  SidebarMenuButtonProps,
  SidebarMenuButtonRoot,
  SidebarMenuSubButtonProps,
  SidebarMenuSubButtonRoot,
  SidebarMenuSubRoot,
  SidebarRailButton,
  SidebarRoot,
  SidebarStatic,
  SidebarVariant,
  SidebarVisualProps,
  SidebarWrapper,
} from "./styledComponents/SidebarPrimitives.tsx";
import { useTheme } from "@/providers/theme.tsx";

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarContextProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  variant: SidebarVariant;
  collapsible: "offcanvas" | "icon" | "none";
  side: "left" | "right";
};

const SidebarContext = createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }

  return context;
}

function useSidebarStyleContext(): SidebarVisualProps {
  const { variant, collapsible, side, open } = useSidebar();

  return { variant, collapsible, side, collapsed: !open };
}

interface SidebarProps {
  side?: "left" | "right";
  variant?: SidebarVariant;
  collapsible?: "offcanvas" | "icon" | "none";
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function Sidebar({
  side = "left",
  variant = SidebarVariant.Sidebar,
  collapsible = "offcanvas",
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & SidebarProps) {
  const { breakpoints } = useTheme();

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [setOpenProp, open],
  );

  // Helper to toggle the sidebar.
  const toggleSidebar = useCallback(() => {
    return setOpen((open) => !open);
  }, [setOpen]);

  // Adds a keyboard shortcut to toggle the sidebar.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const contextValue = useMemo<SidebarContextProps>(
    () => ({
      open,
      setOpen,
      isMobile: !breakpoints.md,
      toggleSidebar,
      collapsible,
      variant,
      side,
    }),
    [open, setOpen, breakpoints.md, toggleSidebar],
  );

  let sidebarComp: ReactNode;
  if (collapsible === "none") {
    sidebarComp = <SidebarStatic {...props}>{children}</SidebarStatic>;
  } else {
    const Root = breakpoints.md ? SidebarRoot : Fragment; // Do not display root on small devices
    const Container = breakpoints.md ? SidebarContainer : Fragment;

    sidebarComp = (
      <Root>
        {/* This is what handles the sidebar gap on desktop */}
        <SidebarGap
          variant={variant}
          collapsible={collapsible}
          collapsed={!open}
          side={side}
        />
        <Container
          side={side}
          variant={variant}
          collapsible={collapsible}
          collapsed={!open}
        >
          <SidebarInner variant={variant}>{children}</SidebarInner>
        </Container>
      </Root>
    );
  }

  // TODO: not migrated
  // if (isMobile) {
  //   return (
  //     <Sheet open={open} onOpenChange={setOpen} {...props}>
  //       <SheetContent
  //         dir={dir}
  //         data-mobile="true"
  //         className="w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden"
  //         style={
  //           {
  //             "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
  //           } as React.CSSProperties
  //         }
  //         side={side}
  //       >
  //         <SheetHeader className="sr-only">
  //           <SheetTitle>Sidebar</SheetTitle>
  //           <SheetDescription>Displays the mobile sidebar.</SheetDescription>
  //         </SheetHeader>
  //         <div className="flex h-full w-full flex-col">{children}</div>
  //       </SheetContent>
  //     </Sheet>
  //   );
  // }

  return (
    <SidebarContext value={contextValue}>
      <SidebarWrapper variant={variant}>{sidebarComp}</SidebarWrapper>
    </SidebarContext>
  );
}

function SidebarTrigger({
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      variant={ButtonVariant.Ghost}
      size={ButtonSize.iconSm}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      aria-label="Toggle Sidebar"
      {...props}
    >
      <IconLayoutSidebarLeftCollapse /> // FIX: rtl flip
    </Button>
  );
}

function SidebarRail({ ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar, open, collapsible, variant, side } = useSidebar();
  const styleContext = { collapsible, variant, side };

  return (
    <SidebarRailButton
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      collapsed={!open}
      {...styleContext}
      {...props}
    />
  );
}

function SidebarInset({ ...props }: React.ComponentProps<"main">) {
  const styleContext = useSidebarStyleContext();

  return <SidebarInsetRoot {...styleContext} {...props} />;
}

const SidebarInput = styled(Input)({
  height: "2rem",
  width: "100%",

  background: "var(--background)",

  boxShadow: "none",
});

function SidebarHeader({ ...props }: React.ComponentProps<"div">) {
  return <SidebarHeaderFooterRoot {...props} />;
}

function SidebarFooter({ ...props }: React.ComponentProps<"div">) {
  return <SidebarHeaderFooterRoot {...props} />;
}

const SidebarSeparator = styled(Separator)({
  marginLeft: "0.5rem",
  marginRight: "0.5rem",

  width: "auto",

  background: "var(--sidebar-border)",
});

function SidebarContent({ ...props }: React.ComponentProps<"div">) {
  const styleContext = useSidebarStyleContext();

  return <SidebarContentRoot {...styleContext} {...props} />;
}

function SidebarGroup({ ...props }: React.ComponentProps<"div">) {
  return <SidebarGroupRoot {...props} />;
}

function SidebarGroupLabel({
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const { open, collapsible } = useSidebar();

  return (
    <SidebarGroupLabelRoot
      collapsed={!open && collapsible == "icon"}
      {...props}
    />
  );
}

function SidebarGroupAction({
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { open, collapsible } = useSidebar();

  return open && collapsible == "icon" && <SidebarGroupActionRoot {...props} />;
}

const SidebarGroupContent = styled.div({
  width: "100%",
  fontSize: "0.875rem",
});

const SidebarMenu = styled.ul({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  width: "100%",
  gap: 0,
  listStyle: "none",
});

const SidebarMenuItem = styled.li({
  position: "relative",

  listStyle: "none",
});

function SidebarMenuButton({
  active = false,
  variant = "default",
  size = "default",
  hasAction = false,
  ...props
}: React.ComponentProps<"button"> & {} & Partial<SidebarMenuButtonProps>) {
  const { open, collapsible } = useSidebar();
  const button = (
    <SidebarMenuButtonRoot
      collapsed={!open && collapsible == "icon"}
      size={size}
      variant={variant}
      active={active}
      hasAction={hasAction}
      {...props}
    />
  );

  return button;
}

function SidebarMenuAction({
  showOnHover = false,
  size = "default",
  hovered = false,
  ...props
}: React.ComponentProps<"button"> & {
  showOnHover?: boolean;
} & Partial<SidebarMenuActionProps>) {
  const { open, collapsible } = useSidebar();
  return (
    open &&
    collapsible == "icon" && (
      <SidebarMenuActionRoot
        size={size}
        hovered={hovered} // TODO: implement menu item hover state
        showOnHover={showOnHover}
        {...props}
      />
    )
  );
}

function SidebarMenuBadge({
  size = "default",
  active = false,
  ...props
}: React.ComponentProps<"div"> & Partial<SidebarMenuBadgeProps>) {
  const { open, collapsible } = useSidebar();

  return (
    open &&
    collapsible == "icon" && (
      <SidebarMenuBadgeRoot size={size} active={active} {...props} />
    )
  );
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  const { open, collapsible } = useSidebar();
  return open && collapsible == "icon" && <SidebarMenuSubRoot {...props} />;
}

function SidebarMenuSubButton({
  size = "default",
  active = false,
  ...props
}: React.ComponentProps<"a"> & SidebarMenuSubButtonProps) {
  const { open, collapsible } = useSidebar();
  return (
    open &&
    collapsible == "icon" && (
      <SidebarMenuSubButtonRoot size={size} active={active} {...props} />
    )
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
};
