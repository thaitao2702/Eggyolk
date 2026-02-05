import React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Role } from "@/interface/lechan";
import EOrderList from "./EOrder";

interface EOrderListWrapperProps {
  data: any;
  role: Role;
  onShowCamera: () => void;
  onSubmit: (data: any) => void;
  isSubmiting: boolean;
  isImportPlan?: boolean;
  isDepotSet?: boolean;
  control?: any;
}

const EOrderListWrapper: React.FC<EOrderListWrapperProps> = ({
  data,
  role,
  onShowCamera,
  onSubmit,
  isSubmiting,
  isImportPlan,
  isDepotSet,
  control
}) => {
  const [dem, det, storage_limit, doc, cy] = useWatch({
    control,
    name: ["dem", "det", "storage_limit", "doc", "cy"],
  });

  const isEditAble = role === Role.OPS  ;
  const isEnable = isDepotSet && (isImportPlan ? (dem && det && storage_limit ) : (doc && cy));

  return (
    <EOrderList
      data={data}
      onShowCamera={onShowCamera}
      onSubmit={onSubmit}
      isSubmiting={isSubmiting}
      isEditAble={!!isEditAble}
      isDisabled = {!isEnable}
    />
  );
};

export default EOrderListWrapper;
