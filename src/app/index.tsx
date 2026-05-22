import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PolitikenLogo from '@/components/PolitikenLogo';
import { Colors } from '@/constants/colors';

const TOPICS = ['Klima', 'Kultur', 'Politik', 'Tech', 'Sport', 'Økonomi', 'Udland', 'Videnskab'];

function TypingDots() {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];
  useEffect(() => {
    dots.forEach((dot, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(dot, { toValue: 1, duration: 280, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 280, useNativeDriver: true }),
          Animated.delay(500),
        ])
      ).start();
    });
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 5, paddingVertical: 4 }}>
      {dots.map((dot, i) => (
        <Animated.View key={i} style={{
          width: 7, height: 7, borderRadius: 2,
          backgroundColor: 'rgba(255,255,255,0.5)',
          opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
          transform: [{ translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
        }} />
      ))}
    </View>
  );
}

function BotAvatar({ size = 36 }: { size?: number }) {
  return (
    <View style={{
      width: size, height: size, borderRadius: 4,
      backgroundColor: '#111111', alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ color: '#fff', fontFamily: 'Georgia', fontSize: size * 0.44, fontWeight: '700', letterSpacing: 1 }}>P</Text>
    </View>
  );
}

export default function ChatbotScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [phase, setPhase] = useState<'typing' | 'message' | 'chips'>('typing');

  const msgAnim     = useRef(new Animated.Value(0)).current;
  const chipsAnim   = useRef(new Animated.Value(0)).current;
  const confirmAnim = useRef(new Animated.Value(0)).current;
  const btnPulse    = useRef(new Animated.Value(1)).current;

  const chipScales = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(TOPICS.map(t => [t, new Animated.Value(1)]))
  ).current;

  useEffect(() => {
    const t1 = setTimeout(() => {
      setPhase('message');
      Animated.spring(msgAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 9 }).start();
    }, 1600);
    const t2 = setTimeout(() => {
      setPhase('chips');
      Animated.spring(chipsAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 9 }).start();
    }, 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  function toggleTopic(topic: string) {
    if (confirmed) return;
    Animated.sequence([
      Animated.timing(chipScales[topic], { toValue: 0.93, duration: 70, useNativeDriver: true }),
      Animated.timing(chipScales[topic], { toValue: 1.04, duration: 70, useNativeDriver: true }),
      Animated.timing(chipScales[topic], { toValue: 1,    duration: 60, useNativeDriver: true }),
    ]).start();
    setSelected(prev => prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]);
  }

  function handleConfirm() {
    if (selected.length < 2 || selected.length > 4) return;
    Animated.sequence([
      Animated.timing(btnPulse, { toValue: 1.02, duration: 100, useNativeDriver: true }),
      Animated.timing(btnPulse, { toValue: 1,    duration: 100, useNativeDriver: true }),
    ]).start(() => {
      setConfirmed(true);
      Animated.spring(confirmAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 9 }).start();
    });
  }

  async function handleStart() {
    await AsyncStorage.setItem('selectedTopics', JSON.stringify(selected));
    router.replace('/politiken-login');
  }

  const canConfirm = selected.length >= 2 && selected.length <= 4;
  const progressPct = `${(Math.min(selected.length, 4) / 4) * 100}%`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Bold red hero — the newspaper first impression */}
      <SafeAreaView style={styles.hero} edges={['top']}>
        <View style={styles.heroInner}>
          <PolitikenLogo size="lg" light />
          <Text style={styles.heroTagline}>Din personlige daglige brief</Text>
        </View>
      </SafeAreaView>

      {/* Cream content area */}
      <View style={styles.content}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Chat */}
          <View style={styles.chat}>
            {phase === 'typing' && (
              <View style={styles.bubbleRow}>
                <BotAvatar />
                <View style={[styles.bubble, styles.botBubble]}><TypingDots /></View>
              </View>
            )}
            {phase !== 'typing' && (
              <Animated.View style={[styles.bubbleRow, {
                opacity: msgAnim,
                transform: [{ translateY: msgAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
              }]}>
                <BotAvatar />
                <View style={[styles.bubble, styles.botBubble]}>
                  <Text style={styles.botName}>Politiken Daily</Text>
                  <Text style={styles.bubbleText}>
                    Hej! Hvad interesserer dig?{'\n'}Vælg 2–4 emner, så finder vi de rigtige nyheder til dig.
                  </Text>
                </View>
              </Animated.View>
            )}
            {confirmed && (
              <Animated.View style={[styles.bubbleRow, {
                marginTop: 12, opacity: confirmAnim,
                transform: [{ translateY: confirmAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
              }]}>
                <BotAvatar />
                <View style={[styles.bubble, styles.confirmBubble]}>
                  <Text style={[styles.bubbleText, { color: '#111' }]}>
                    Perfekt valg!{' '}
                    <Text style={styles.boldRed}>{selected.join(' · ')}</Text>
                    {'\n'}Din daglige brief er klar.
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>

          {/* Topic Grid */}
          {phase === 'chips' && (
            <Animated.View style={{
              opacity: chipsAnim,
              transform: [{ translateY: chipsAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
            }}>
              <View style={styles.chipsGrid}>
                {TOPICS.map(topic => {
                  const isSel = selected.includes(topic);
                  return (
                    <Animated.View key={topic} style={{ transform: [{ scale: chipScales[topic] }], width: '47.5%' }}>
                      <Pressable
                        style={[styles.chip, isSel && styles.chipOn]}
                        onPress={() => toggleTopic(topic)}
                      >
                        {isSel && (
                          <View style={styles.chipCheck}>
                            <Text style={styles.chipCheckText}>✓</Text>
                          </View>
                        )}
                        <Text style={[styles.chipText, isSel && styles.chipTextOn]}>{topic}</Text>
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>

              {/* Progress */}
              <View style={styles.progressArea}>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: progressPct as any }]} />
                </View>
                <Text style={styles.progressLabel}>
                  {selected.length === 0 ? 'Vælg mindst 2 emner'
                    : selected.length === 1 ? '1 valgt – vælg 1 mere'
                    : selected.length <= 4 ? `${selected.length} emner valgt`
                    : 'Max 4 emner'}
                </Text>
              </View>

              {/* CTA */}
              <View style={{ marginTop: 28 }}>
                {!confirmed ? (
                  <Animated.View style={{ transform: [{ scale: btnPulse }] }}>
                    <TouchableOpacity
                      style={[styles.btn, !canConfirm && styles.btnOff]}
                      onPress={handleConfirm}
                      disabled={!canConfirm}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.btnText, !canConfirm && styles.btnTextOff]}>
                        BEKRÆFT VALG
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                ) : (
                  <TouchableOpacity style={styles.btn} onPress={handleStart} activeOpacity={0.85}>
                    <Text style={styles.btnText}>ÅBN MIN DAGLIGE BRIEF →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.primary },

  hero: { backgroundColor: Colors.primary },
  heroInner: {
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 28,
    gap: 8,
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    letterSpacing: 0.3,
  },

  content: { flex: 1, backgroundColor: Colors.background, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
  scroll: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 48 },

  chat: { gap: 12, marginBottom: 28 },
  bubbleRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  bubble: { flex: 1, borderRadius: 14, borderTopLeftRadius: 3, padding: 16 },

  botBubble: {
    backgroundColor: '#111111',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 4,
  },
  confirmBubble: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1, borderColor: Colors.primaryBorder,
  },

  botName: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.4)', letterSpacing: 2, marginBottom: 7, textTransform: 'uppercase' },
  bubbleText: { fontSize: 15, color: '#FFFFFF', lineHeight: 24 },
  boldRed: { fontWeight: '700', color: Colors.primary },

  chipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20, justifyContent: 'space-between' },
  chip: {
    height: 54,
    borderWidth: 1.5, borderColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.white,
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 12,
  },
  chipOn: {
    backgroundColor: Colors.primary, borderWidth: 0,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 4,
  },
  chipCheck: {
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  chipCheckText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  chipText: { fontSize: 14, color: Colors.primary, fontWeight: '700' },
  chipTextOn: { color: '#fff' },

  progressArea: { gap: 8 },
  progressTrack: { height: 3, backgroundColor: Colors.border, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  progressLabel: { fontSize: 12, color: Colors.textSecondary, letterSpacing: 0.3 },

  btn: {
    backgroundColor: Colors.primary, borderRadius: 4,
    paddingVertical: 18, alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  btnOff: { backgroundColor: '#DCDAD7', shadowOpacity: 0 },
  btnText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 2, fontFamily: 'Georgia' },
  btnTextOff: { color: '#B0ADA8' },
});
