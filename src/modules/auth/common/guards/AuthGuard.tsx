import React from "react";
import { useAuth } from "@/context/AuthContext";

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return <>{children}</>;
};

export default AuthGuard;

