import { View } from "react-native";
import { PlanStatusConfig } from "./const";
import { getNextStatus, PlanStatusType } from "./type";
import PlanStep from "./PlanStep";
import { LinearGradient } from "expo-linear-gradient";

type PlanStepPropsType = {
  planType: string;
  planStatus: PlanStatusType;
  onShowCamera?: () => void;
  onSubmit?: (images: string[]) => void;
  data: Record<PlanStatusType, any>;
  onUpdateImage?: (images: string[]) => void;
  onDeleteImage?: (image: string) => void;
  activeStep?: PlanStatusType;
  onOpen?: (step: PlanStatusType) => void;
  isSubmiting?: boolean;
  limitedImage?: any;
};

const PlanStepList = ({
  planType,
  planStatus: planStatusProp,
  onShowCamera,
  onSubmit,
  data,
  onUpdateImage,
  onDeleteImage,
  activeStep,
  onOpen,
  isSubmiting,
  limitedImage 
}: PlanStepPropsType) => {
  const planStatus = getNextStatus(planStatusProp || "received_order");

  return (
    <View className="p-2">
      <LinearGradient
        colors={["#6EAEE7", "#6875E0"]}
        className="absolute bottom-0 left-0 right-0 top-0 "
        style={{ borderRadius: 10 }}
      />
      {Object.entries(data).map(([status, config]) => {
        return (
          <PlanStep
            planType={planType}
            planStatus={status as PlanStatusType}
            currentStatus={planStatus}
            config={config}
            key={status}
            onShowCamera={onShowCamera}
            onSubmit={onSubmit}
            isSubmiting = {isSubmiting}
            images={config?.images}
            onUpdateImage={onUpdateImage}
            isActive={activeStep === status}
            onOpen={onOpen}
            onDeleteImage={onDeleteImage}
            limitedImage = {limitedImage}
          />
        );
      })}
    </View>
  );
};

export default PlanStepList;
