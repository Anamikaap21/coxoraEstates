import { lazy } from "react";
import { Route } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import PublicLayout from "../layouts/PublicLayout";

const Home = lazy(() => import("../pages/public/Home"));
const Buy = lazy(() => import("../pages/public/Buy"));
const Sell = lazy(() => import("../pages/public/Sell"));
const Rent = lazy(() => import("../pages/public/Rent"));
const Properties = lazy(() => import("../pages/public/Properties"));
const PropertyDetails = lazy(() => import("../pages/public/PropertyDetails"));
const AboutUs = lazy(() => import("../pages/public/AboutUs"));
const ContactUs = lazy(() => import("../pages/public/ContactUs"));
const PrivacyPolicy = lazy(() => import("../pages/public/PrivacyPolicy"));
const TermsConditions = lazy(() => import("../pages/public/TermsConditions"));

const Login = lazy(() => import("../pages/auth/Login"));
const Signup = lazy(() => import("../pages/auth/Signup"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"));

export function renderPublicRoutes() {
  return (
    <>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/buy" element={<Buy />} />
        <Route path="/sell" element={<Sell />} />
        <Route path="/rent" element={<Rent />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:slug" element={<PropertyDetails />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>
    </>
  );
}
