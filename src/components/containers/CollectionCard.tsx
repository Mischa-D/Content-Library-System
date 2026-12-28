import { CollectionDto } from "@/bindings.ts";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card.tsx";
import { Button, ButtonVariant } from "../ui/button.tsx";
import { useTheme } from "@/providers/theme.tsx";
import { IconChevronRight } from "@tabler/icons-react";
import { useNavigate } from "react-router";
import { routes } from "@/routes.ts";

interface CollectionProps {
  collection: CollectionDto;
}

export const CollectionCard = ({ collection }: CollectionProps) => {
  const { breakpoints } = useTheme();
  const navigate = useNavigate();

  return (
    <Card
      style={{ gap: 12, minWidth: "70%", maxWidth: "800px" }}
      onClick={() => navigate(`${routes.Collections}/${collection.id}`)}
    >
      <CardHeader style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            display: "flex",
            flexDirection: breakpoints.sm ? "row" : "column",
            width: "100%",
            justifyContent: "space-between",
            alignItems: breakpoints.sm ? "center" : "flex-start",
            gap: breakpoints.sm ? 8 : 0,
          }}
        >
          <CardTitle style={{ fontSize: "1.5rem" }}>
            {collection.name}
          </CardTitle>

          <Button
            variant={ButtonVariant.Outline}
            onClick={() => navigate(`${routes.Collections}/${collection.id}`)}
            style={{ alignContent: "center" }}
          >
            View <IconChevronRight />
          </Button>
        </div>
      </CardHeader>
      <CardContent>{collection.description}</CardContent>
      <CardFooter>
        <i>Contains {collection.item_count} items </i>
      </CardFooter>
    </Card>
  );
};
