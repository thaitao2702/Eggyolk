import { useMemo } from "react";
import { curveBasis, line } from "d3-shape";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SCREEN_WIDTH } from "../constants/Screen";
import { parse } from "react-native-redash";

type GenerateTabShapePath = (
  position: number,
  adjustedHeight: number,
  numberOfTabs: number
) => string;

const NUM_TABS = 4;
const SCALE = 0.7;
const TAB_BAR_HEIGHT = 64;

const generateTabShapePath: GenerateTabShapePath = (
  position,
  adjustedHeight,
  numberOfTabs
) => {
  const adjustedWidth = SCREEN_WIDTH / numberOfTabs;
  const tabX = adjustedWidth * position;

  const lineGenerator = line().curve(curveBasis);
  const tab = lineGenerator([
    [tabX - 150 * SCALE, 0],
    [tabX - (65 + 35) * SCALE, 0],
    [tabX - (55 - 10) * SCALE, -2 * SCALE],
    [tabX - (50 - 15) * SCALE, adjustedHeight * SCALE],
    [tabX + (50 - 15) * SCALE, adjustedHeight * SCALE],
    [tabX + (55 - 10) * SCALE, -2 * SCALE],
    [tabX + (65 + 35) * SCALE, 0],
    [tabX + 143 * SCALE, 0],
  ]);

  return `${tab}`;
};

const usePath = ({ numberOfTabs = 4 }: { numberOfTabs?: number }) => {
  const insets = useSafeAreaInsets();
  const tHeight = TAB_BAR_HEIGHT + insets.bottom;
  const adjustedHeight = tHeight - insets.bottom;

  const containerPath = useMemo(() => {
    return `M0,0L${SCREEN_WIDTH},0L${SCREEN_WIDTH},0L${SCREEN_WIDTH},${tHeight}L0,${tHeight}L0,0`;
  }, [tHeight]);

  const curvedPaths = useMemo(() => {
    return Array.from({ length: numberOfTabs }, (_, index) => {
      const tabShapePath = generateTabShapePath(index + 0.5, adjustedHeight, numberOfTabs);
      return parse(`${tabShapePath}`);
    });
  }, [adjustedHeight]);

  return { containerPath, curvedPaths, tHeight };
};

export default usePath;
