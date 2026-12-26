import { ItemDto } from "@/bindings.ts";

import { Card, CardAction, CardHeader, CardTitle } from "../ui/card.tsx";
import { Button, ButtonVariant } from "../ui/button.tsx";
import { Badge } from "../ui/badge.tsx";
import { ContentPreview } from "./ContentPreview.tsx";
import { useTheme } from "@/providers/theme.tsx";
import { openUrl } from "@tauri-apps/plugin-opener";

interface ItemProps {
  item: ItemDto;
}

export const ItemCard = ({ item }: ItemProps) => {
  const { breakpoints } = useTheme();

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexDirection: breakpoints.md ? "row" : "column-reverse",
            width: "100%",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <CardTitle
            style={{ ...(!breakpoints.md && { alignSelf: "flex-start" }) }}
          >
            {item.title}
          </CardTitle>
          <CardAction
            style={{ ...(!breakpoints.md && { alignSelf: "flex-end" }) }}
          >
            <Button
              variant={ButtonVariant.Link}
              onClick={() => openUrl(item.url)}
            >
              View this on {URL.parse(item.url)?.hostname}
            </Button>
          </CardAction>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {...item.tags.map((tag) => <Badge>{tag.name}</Badge>)}
        </div>
      </CardHeader>
      <ContentPreview item={item} />
    </Card>
  );
};
