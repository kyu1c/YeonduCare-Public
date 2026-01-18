import { IconSymbol } from '@/components/ui/icon-symbol';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { Leaf } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { supabase } from '../../lib/supabase';

const { width, height } = Dimensions.get('window');

// Create animated Circle component
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const LeafParticle = ({ delay, startX }: { delay: number, startX: number }) => {
  const translateY = useSharedValue(-50);
  const rotate = useSharedValue(Math.random() * 360);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(delay, withTiming(height + 100, { duration: 4000, easing: Easing.out(Easing.quad) }));
    rotate.value = withDelay(delay, withRepeat(withSequence(
      withTiming(rotate.value + 180, { duration: 2000 }),
      withTiming(rotate.value + 360, { duration: 2000 })
    ), -1, true));
    opacity.value = withDelay(delay + 3000, withTiming(0, { duration: 1000 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: startX + Math.sin(translateY.value / 100) * 40 }, // Swaying effect
        { rotate: `${rotate.value}deg` }
      ],
      opacity: opacity.value,
      position: 'absolute',
      top: 0,
      left: 0,
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <Leaf size={24} color="#4CAF50" fill="#81C784" />
    </Animated.View>
  );
};

const QUOTES = [
  "작은 진전이 모여 큰 변화를 만듭니다.",
  "오늘의 한 걸음이 내일의 기적을 만듭니다.",
  "당신의 노력을 연두가 항상 응원해요.",
  "천천히 가도 괜찮아요, 멈추지 않는다면요.",
  "매일 조금씩 나아지고 있어요."
];

const QUOTE_DURATION = 6000; // 6 seconds per quote

const QuoteBanner = () => {
  const [index, setIndex] = useState(0);
  const opacity = useSharedValue(1);
  const progress = useSharedValue(0);

  useEffect(() => {
    // Start progress animation
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: QUOTE_DURATION,
      easing: Easing.linear
    });

    // Schedule fade out before quote changes
    const fadeOutTimer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 500, easing: Easing.in(Easing.ease) });
    }, QUOTE_DURATION - 500);

    // Schedule quote change
    const changeTimer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % QUOTES.length);
    }, QUOTE_DURATION);

    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(changeTimer);
    };
  }, [index]);

  // Fade in when index changes
  useEffect(() => {
    opacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.ease) });
  }, [index]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: opacity.value
  }));

  const animatedCircleStyle = useAnimatedStyle(() => ({
    opacity: 1
  }));

  // Calculate circle stroke dashoffset for progress
  const radius = 10;
  const circumference = 2 * Math.PI * radius;

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value)
  }));

  return (
    <LinearGradient
      colors={['rgba(76, 175, 80, 0.1)', 'rgba(76, 175, 80, 0.05)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.quoteContainer}
    >
      <View style={styles.quoteBannerContent}>
        {/* Donut Progress Timer */}
        <Svg width={28} height={28} style={styles.timerIcon}>
          {/* Background circle */}
          <Circle
            cx={14}
            cy={14}
            r={radius}
            stroke="rgba(76, 175, 80, 0.2)"
            strokeWidth={3}
            fill="none"
          />
          {/* Progress circle */}
          <AnimatedCircle
            cx={14}
            cy={14}
            r={radius}
            stroke="#4CAF50"
            strokeWidth={3}
            fill="none"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
            strokeLinecap="round"
            rotation="-90"
            origin="14, 14"
          />
        </Svg>

        {/* Quote Text */}
        <Animated.Text style={[styles.quoteText, animatedTextStyle]}>
          {QUOTES[index]}
        </Animated.Text>
      </View>
    </LinearGradient>
  );
};

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const [firstName, setFirstName] = useState('');
  const [daysUsed, setDaysUsed] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchUserData();
      }
    }, [user])
  );

  const fetchUserData = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, full_name, created_at')
        .eq('id', user.id)
        .single();

      if (data) {
        // Name Logic
        if (data.first_name) {
          setFirstName(data.first_name);
        } else if (data.full_name) {
          setFirstName(data.full_name);
        }

        // Days Used Logic
        if (data.created_at) {
          const startDate = new Date(data.created_at);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - startDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysUsed(diffDays);
        }
      }
    } catch (e) {
      console.log('Error fetching user data:', e);
    }
  };

  const handleCelebration = () => {
    setShowCelebration(true);
    // Auto close after animation
    setTimeout(() => {
      setShowCelebration(false);
    }, 5000);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return "상쾌한 아침이에요,";
    if (hour >= 11 && hour < 17) return "활기찬 오후예요,";
    if (hour >= 17 && hour < 22) return "편안한 저녁 되세요,";
    return "오늘 하루도 수고 많으셨어요,";
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image - Top 1/3 of screen */}
        <ExpoImage
          source={{ uri: 'https://plus.unsplash.com/premium_photo-1669613233557-1676c121fe73?q=80&w=2342&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }}
          style={styles.heroImage}
          contentFit="cover"
        />

        {/* Update Banner - Full Width */}
        <View style={styles.updateBannerFullWidth}>
          <View style={styles.updateBannerContent}>
            <Text style={styles.updateIcon}>📢</Text>
            <Text style={styles.updateText}>
              마지막 업데이트: {new Date().toLocaleDateString('ko-KR', {
                year: '2-digit',
                month: '2-digit',
                day: '2-digit'
              }).replace(/\. /g, '.')} {new Date().toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              })}
            </Text>
          </View>
        </View>

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* Header Section */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: theme.text }]}>{getGreeting()}</Text>
              <Text style={[styles.name, { color: theme.text }]}>{firstName || '연두'}님!</Text>
            </View>

            <TouchableOpacity
              style={[styles.dayButton, { backgroundColor: theme.yeonduLight }]}
              onPress={handleCelebration}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayLabel, { color: theme.yeondu }]}>연두와 함께한 지</Text>
              <View style={styles.dayValueRow}>
                <IconSymbol name="calendar" size={14} color={theme.yeondu} style={{ marginRight: 4 }} />
                <Text style={[styles.dayValue, { color: theme.yeondu }]}>
                  {daysUsed > 0 ? `${daysUsed}일째` : '첫 만남'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Main Action Card */}
          <TouchableOpacity
            style={[styles.mainCard, { backgroundColor: theme.yeondu }]}
            onPress={() => router.push('/diary/write')}
          >
            <View style={styles.mainCardContent}>
              <View>
                <Text style={styles.mainCardTitle}>오늘의 재활 일기</Text>
                <Text style={styles.mainCardSubtitle}>하루를 기록하고{'\n'}연두와 이야기해요</Text>
              </View>
              <View style={styles.mainCardIcon}>
                <IconSymbol name="pencil" size={32} color="#FFFFFF" />
              </View>
            </View>
          </TouchableOpacity>

          {/* Recent Conversations Button */}
          <TouchableOpacity
            style={[styles.secondaryCard, { backgroundColor: theme.systemGray6, borderColor: theme.systemGray4, borderWidth: 1 }]}
            onPress={() => router.push('/diary/recent')}
          >
            <View style={styles.secondaryCardContent}>
              <View style={styles.secondaryCardTextContainer}>
                <Text style={[styles.secondaryCardTitle, { color: theme.text }]}>최근 대화 보기</Text>
                <Text style={[styles.secondaryCardSubtitle, { color: theme.systemGray }]}>
                  어제와 오늘의 이야기
                </Text>
              </View>
              <IconSymbol name="chevron.right" size={20} color={theme.systemGray} />
            </View>
          </TouchableOpacity>

          {/* Daily Quote Banner */}
          <QuoteBanner />
        </View>
      </ScrollView>

      {/* Celebration Modal */}
      <Modal
        transparent={true}
        visible={showCelebration}
        animationType="fade"
        onRequestClose={() => setShowCelebration(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCelebration(false)}
        >
          <View style={[styles.celebrationCard, { backgroundColor: 'rgba(255, 255, 255, 0.95)' }]}>
            <Text style={[styles.celebrationTitle, { color: theme.yeondu }]}>
              함께한 지 {daysUsed}일째!
            </Text>
            <Text style={[styles.celebrationSubtitle, { color: theme.text }]}>
              꾸준한 여정을 응원합니다 🌱
            </Text>
          </View>

          {/* Falling Leaves */}
          {Array.from({ length: 20 }).map((_, i) => (
            <LeafParticle
              key={i}
              delay={Math.random() * 2000}
              startX={Math.random() * width}
            />
          ))}
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  heroImage: {
    width: '100%',
    height: height / 3,
  },
  contentContainer: {
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '400',
    marginBottom: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
    opacity: 0.9,
  },
  dayValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  continueCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  continueContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  continueTextContainer: {
    flex: 1,
  },
  continueTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  continueSubtitle: {
    fontSize: 14,
  },
  continueIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  mainCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  mainCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mainCardTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  mainCardSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    lineHeight: 24,
  },
  mainCardIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyState: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
  },
  quoteContainer: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    minHeight: 56,
  },
  quoteBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  timerIcon: {
    flexShrink: 0,
  },
  quoteText: {
    flex: 1,
    fontSize: 15,
    fontStyle: 'italic',
    textAlign: 'center',
    color: '#333',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationCard: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 10,
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  celebrationSubtitle: {
    fontSize: 16,
  },
  secondaryCard: {
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 12,
  },
  secondaryCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondaryCardTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  secondaryCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryCardSubtitle: {
    fontSize: 13,
  },
  updateBannerFullWidth: {
    backgroundColor: '#E8F5E9',
    width: '100%',
    paddingVertical: 12,
  },
  updateBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  updateIcon: {
    fontSize: 16,
  },
  updateText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2E7D32',
  },
});
