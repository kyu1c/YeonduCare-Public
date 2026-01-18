import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Layout } from '@/constants/theme';
import { DISABILITY_DATA, DisabilityCategory, DisabilityDetail, SeverityLevel } from '@/types/disability';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type DisabilitySelection = {
    category: string;
    detail: string;
    severityLevel: number | string;
    severityLabel: string;
};

interface DisabilityWizardProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (selection: DisabilitySelection | null) => void;
}

export default function DisabilityWizard({ visible, onClose, onSelect }: DisabilityWizardProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [step, setStep] = useState<0 | 1 | 2>(0);
    const [selectedCategory, setSelectedCategory] = useState<DisabilityCategory | null>(null);
    const [selectedDetail, setSelectedDetail] = useState<DisabilityDetail | null>(null);

    const handleCategorySelect = (category: DisabilityCategory) => {
        setSelectedCategory(category);
        setStep(1);
    };

    const handleDetailSelect = (detail: DisabilityDetail) => {
        setSelectedDetail(detail);
        setStep(2);
    };

    const handleSeveritySelect = (level: SeverityLevel) => {
        if (selectedCategory && selectedDetail) {
            onSelect({
                category: selectedCategory.category,
                detail: selectedDetail.name,
                severityLevel: level.value,
                severityLabel: level.label
            });
            resetAndClose();
        }
    };

    const handleBack = () => {
        if (step === 2) {
            setStep(1);
            setSelectedDetail(null);
        } else if (step === 1) {
            setStep(0);
            setSelectedCategory(null);
        } else {
            onClose();
        }
    };

    const handleSkip = () => {
        onSelect(null);
        resetAndClose();
    };

    const resetAndClose = () => {
        onClose();
        // Reset state after a small delay to avoid UI flicker during modal close
        setTimeout(() => {
            setStep(0);
            setSelectedCategory(null);
            setSelectedDetail(null);
        }, 300);
    };

    const renderHeader = () => {
        let title = "불편한 곳이 어디인가요?";
        let subtitle = "해당하는 항목을 선택해주세요.";

        if (step === 1) {
            title = selectedCategory?.category || "";
            subtitle = "구체적으로 어떤 어려움이 있으신가요?";
        } else if (step === 2) {
            title = selectedDetail?.name || "";
            subtitle = "현재 상태를 알려주세요.";
        }

        return (
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={32} color={theme.text} />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>{title}</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.systemGray }]}>{subtitle}</Text>
                </View>
            </View>
        );
    };

    const renderOptionCard = (label: string, onPress: () => void, isSelected: boolean = false) => (
        <TouchableOpacity
            style={[
                styles.card,
                {
                    backgroundColor: isSelected ? theme.yeonduLight : (colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF'),
                    borderColor: isSelected ? theme.yeondu : 'transparent',
                    borderWidth: isSelected ? 2 : 0,
                }
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text style={[
                styles.cardText,
                { color: isSelected ? theme.yeondu : theme.text, fontWeight: isSelected ? '700' : '500' }
            ]}>
                {label}
            </Text>
            <IconSymbol
                name="chevron.right"
                size={24}
                color={isSelected ? theme.yeondu : theme.systemGray3}
            />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
                {renderHeader()}

                <ScrollView contentContainerStyle={styles.content}>
                    {step === 0 && DISABILITY_DATA.map((item, index) => (
                        <View key={index}>
                            {renderOptionCard(
                                item.category,
                                () => handleCategorySelect(item),
                                selectedCategory?.category === item.category
                            )}
                        </View>
                    ))}

                    {step === 1 && selectedCategory?.details.map((item, index) => (
                        <View key={index}>
                            {renderOptionCard(
                                item.name,
                                () => handleDetailSelect(item),
                                selectedDetail?.name === item.name
                            )}
                        </View>
                    ))}

                    {step === 2 && selectedDetail?.levels.map((item, index) => (
                        <View key={index}>
                            {renderOptionCard(
                                item.label,
                                () => handleSeveritySelect(item),
                                false
                            )}
                        </View>
                    ))}
                </ScrollView>

                <View style={[styles.footer, { borderTopColor: theme.systemGray5 }]}>
                    <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                        <Text style={[styles.skipButtonText, { color: theme.systemGray }]}>
                            잘 모르겠어요 / 나중에 할게요
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: Layout.spacing.m,
        paddingVertical: Layout.spacing.l,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
    },
    content: {
        padding: Layout.spacing.m,
        paddingBottom: 40,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        marginBottom: 16,
        borderRadius: 16,
        minHeight: 80, // A11y: Large touch target
        // Shadow
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    cardText: {
        fontSize: 18,
        flex: 1,
        marginRight: 16,
        lineHeight: 26,
    },
    footer: {
        padding: Layout.spacing.l,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    skipButton: {
        padding: 16,
    },
    skipButtonText: {
        fontSize: 16,
        textDecorationLine: 'underline',
    },
});
