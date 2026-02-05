import React from 'react';
import { View, Text, TouchableWithoutFeedback, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';

interface AnimatedRadioButtonProps {
    label: string;
    selected: boolean;
    onPress: () => void;
}

const AnimatedRadioButton: React.FC<AnimatedRadioButtonProps> = ({ label, selected, onPress }) => {
    const scale = useSharedValue(1);
    const borderColor = useSharedValue('#007AFF');
    const innerCircleColor = useSharedValue('transparent');

    const handlePress = () => {
        scale.value = withSpring(1.5, { damping: 2, stiffness: 100 });
        borderColor.value = withTiming('#F75F34', { duration: 100 });
        innerCircleColor.value = withTiming('#F75F34', { duration: 100 });

        setTimeout(() => {
            scale.value = withSpring(1);
        }, 100);

        onPress(); // Call the onPress function after the animation
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        borderColor: borderColor.value,
    }));

    const innerCircleStyle = useAnimatedStyle(() => ({
        backgroundColor: innerCircleColor.value,
    }));

    return (
        <TouchableWithoutFeedback onPress={handlePress}>
            <View style={styles.container}>
                <Animated.View style={[styles.circle, animatedStyle]}>
                    {selected && <Animated.View style={[styles.innerCircle, innerCircleStyle]} />}
                </Animated.View>
                <Text style={styles.label}>{label}</Text>
            </View>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
    },
    circle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    innerCircle: {
        width: 14,
        height: 14,
        borderRadius: 7,
    },
    label: {
        marginLeft: 10,
        fontSize: 16,
    },
});

export default AnimatedRadioButton;
