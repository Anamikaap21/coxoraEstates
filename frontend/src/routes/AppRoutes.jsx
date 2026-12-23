import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import PublicLayout from "../layouts/PublicLayout";
import { renderAccountRoutes } from "./AccountRoutes";
import { renderAdminRoutes } from "./AdminRoutes";
import { renderPublicRoutes } from "./PublicRoutes";

const NotFound = lazy(() => import("../pages/public/NotFound"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullScreen label="Loading Coxora Estates..." />}>
      <Routes>
        {renderPublicRoutes()}
        {renderAccountRoutes()}
        {renderAdminRoutes()}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
