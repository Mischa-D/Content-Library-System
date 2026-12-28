import "./App.css";
import { Outlet, useNavigate } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./components/ui/sidebar.tsx";
import { IconChevronRight, IconFolder, IconHome } from "@tabler/icons-react";
import { routes } from "./routes.ts";

function App() {
  const navigate = useNavigate();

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
                <SidebarMenuButton
                  style={{ gap: 12 }}
                  onClick={() => navigate(routes.Home)}
                >
                  <IconHome />
                  Home
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  style={{ gap: 12 }}
                  onClick={() => navigate(routes.Collections)}
                >
                  <IconFolder />
                  Collections
                </SidebarMenuButton>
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
      <div style={{ width: "100%", overflowY: "auto", height: "100dvh" }}>
        <Outlet />
      </div>
    </div>
  );
}

export default App;
