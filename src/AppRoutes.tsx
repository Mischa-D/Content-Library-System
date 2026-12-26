import { Navigate, Route, Routes, useParams } from "react-router";
import App from "./App.tsx";
import { routes } from "./routes.ts";
import { NotFound } from "./pages/NotFound.tsx";
import { CollectionItems } from "./pages/collections/CollectionItems.tsx";
import { Home } from "./pages/Home.tsx";
import { Collections } from "./pages/collections/Collections.tsx";

export const AppRoutes = () => {
  return (
    <Routes>
      {/* shared parent layout */}
      <Route path="/" element={<App />}>
        <Route index element={<Home />} />
        <Route path={routes.Collections} element={<Collections />}></Route>
        <Route path={routes.Collection} element={<RedirectToItems />} />
        <Route path={routes.CollectionItems} element={<CollectionItems />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

const RedirectToItems = () => {
  const { collectionId } = useParams();

  return <Navigate to={`/collections/${collectionId}/items`} replace />;
};
