import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import { Outlet } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarTrigger,
} from "./components/ui/sidebar.tsx";
import {
  IconChevronDown,
  IconChevronRight,
  IconPlus,
} from "@tabler/icons-react";

function App() {
  return (
    <div style={{ flexDirection: "row", display: "flex", gap: 8 }}>
      <Sidebar collapsible="icon">
        {/* <SidebarHeader>Header</SidebarHeader> */}
        <SidebarContent>
          <SidebarGroup>
            {/* <SidebarGroupAction>
                <IconPlus />
              </SidebarGroupAction>
              <SidebarGroupLabel>The label</SidebarGroupLabel> */}
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Collections</SidebarMenuButton>
                {/** Action (collapsible) would be for desktop, mobile uses a badge and has no collapsing section*/}
                {/* <SidebarMenuAction>
                    <IconChevronDown />
                  </SidebarMenuAction> */}
                <SidebarMenuBadge>
                  <IconChevronRight />
                </SidebarMenuBadge>
                {/* <SidebarMenuSub>
                  <SidebarMenuItem>Collection 1</SidebarMenuItem>
                </SidebarMenuSub> */}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div style={{ width: "100%" }}>
        <Outlet />
      </div>
    </div>
  );
}

export default App;
