import React, { useState } from 'react';
import {
    LayoutChangeEvent,
    StyleProp,
    StyleSheet,
    TextInput,
    TextInputProps,
    TextStyle,
    View,
    ViewStyle,
    useColorScheme
} from 'react-native';
import { Colors } from '../constants/theme';

interface LinedPaperInputProps extends Omit<TextInputProps, 'style'> {
    style?: StyleProp<ViewStyle>;
    inputStyle?: StyleProp<TextStyle>;
    lineHeight?: number;
    paperColor?: string;
    lineColor?: string;
}

export function LinedPaperInput({
    style,
    lineHeight = 40,
    paperColor,
    lineColor,
    value = '',
    onChangeText,
    inputStyle,
    ...props
}: LinedPaperInputProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    // Default colors if not provided
    const bg = paperColor || (colorScheme === 'dark' ? '#1c1c1e' : '#FDFBF7');
    const line = lineColor || (colorScheme === 'dark' ? '#3a3a3c' : '#E5E5E5');

    const [contentHeight, setContentHeight] = useState(0);
    const [containerHeight, setContainerHeight] = useState(0);

    const totalHeight = Math.max(containerHeight, contentHeight + lineHeight * 3);
    const numberOfLines = Math.ceil(totalHeight / lineHeight);

    return (
        <View
            style={[styles.container, { backgroundColor: bg }, style]}
            onLayout={(e: LayoutChangeEvent) => setContainerHeight(e.nativeEvent.layout.height)}
        >
            {/* Lines Layer */}
            <View style={[styles.linesContainer, { height: totalHeight }]}>
                {Array.from({ length: numberOfLines }).map((_, i) => (
                    <View
                        key={i}
                        style={[
                            styles.line,
                            {
                                top: (i + 1) * lineHeight, // Position each line exactly at multiples of lineHeight
                                borderBottomColor: line,
                            }
                        ]}
                    />
                ))}
            </View>

            {/* Text Input Layer */}
            <TextInput
                {...props}
                value={value}
                onChangeText={onChangeText}
                multiline
                style={[
                    styles.input,
                    {
                        color: theme.text,
                        lineHeight: lineHeight,
                        fontSize: 18,
                        minHeight: '100%',
                        // Remove all padding to ensure text starts exactly at top
                        paddingTop: 0,
                        paddingBottom: 0,
                        paddingVertical: 0,
                        // Adjust text position slightly to sit on line
                        // (lineHeight - fontSize) / 2 is usually the centering offset
                        // We want baseline to be at lineHeight.
                        // This might need a tiny tweak depending on font, but 0 is the most robust start.
                        marginTop: 4, // Small offset to push text down slightly for visual balance
                    },
                    inputStyle,
                ]}
                onContentSizeChange={(e) => setContentHeight(e.nativeEvent.contentSize.height)}
                textAlignVertical="top"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
        borderRadius: 8,
    },
    linesContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    line: {
        position: 'absolute', // Absolute positioning for precise control
        left: 0,
        right: 0,
        borderBottomWidth: 1,
    },
    input: {
        flex: 1,
        paddingHorizontal: 20,
        backgroundColor: 'transparent',
    },
});
