import { useEffect, useState } from "react";
import { StyleProp, Text, TextStyle, View } from "react-native";

type LoadingTextProps = {
    timeInterval?: number;
    numberOfDots?: number;
    style?: StyleProp<TextStyle>;
    textColor?: string;
};

const LoadingText = ({
    timeInterval = 500,
    numberOfDots = 3,
    style,
    textColor = "black",
}: LoadingTextProps) => {
    const [activeDots, setActiveDots] = useState(1);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveDots((prev) => (prev < numberOfDots ? prev + 1 : 1));
        }, timeInterval);

        return () => clearInterval(interval);
    }, [numberOfDots, timeInterval]);

    return (
        <Text style={[{ flexDirection: "row", textAlign: "left" }, style]}>
            {Array.from({ length: numberOfDots }).map((_, index) => (
                <Text
                    key={index}
                    style={{
                        color: index < activeDots ? textColor : "transparent",
                    }}
                >
                    .
                </Text>
            ))}
        </Text>
    );
};

export default LoadingText;
