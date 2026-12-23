import { useContext } from "react";
import { AdminAuthContext } from "../context/AuthContext";

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AuthProvider");
  }
  return ctx;
};

export default useAdminAuth;
