import { Role } from "@/interface/lechan";
import { RootState } from "@/store";
import React from "react";
import { useStore } from "react-redux";

interface PermissionProps {
  requirement: Role[];
  children: React.ReactNode;
}

const Permission: React.FC<PermissionProps> = ({ requirement, children }) => {
  const store = useStore();
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;

  const canAccess = requirement?.includes(role);

  if (!role || !canAccess) {
    return null;
  }

  return <>{children}</>;
};

export default Permission;
