import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { NewsItem } from '@/utils/rssParser';

const TOPIC_BG: Record<string, string> = {
  Klima: '#1B4332', Kultur: '#4A0E5E', Politik: '#0D3B76',
  Tech: '#01579B', Sport: '#7F1D1D', Økonomi: '#14532D',
  Udland: '#3B0764', Videnskab: '#164E63',
};
const TOPIC_ACCENT: Record<string, string> = {
  Klima: '#4ADE80', Kultur: '#E879F9', Politik: '#60A5FA',
  Tech: '#38BDF8', Sport: '#FB923C', Økonomi: '#86EFAC',
  Udland: '#A78BFA', Videnskab: '#22D3EE',
};

const SLIDE_MS = 7000;

interface Props { items: NewsItem[]; height?: number; live?: boolean; onItemPress?: (item: NewsItem) => void }

export default function NewsReel({ items, height = 300, live = false, onItemPress }: Props) {
  const max = Math.min(items.length, 6);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Animations
  const progress   = useRef(new Animated.Value(0)).current;
  const titleY     = useRef(new Animated.Value(20)).current;
  const titleOp    = useRef(new Animated.Value(0)).current;
  const badgeScale = useRef(new Animated.Value(0.8)).current;
  const bgPulse    = useRef(new Animated.Value(0)).current;

  const progressAnim = useRef<Animated.CompositeAnimation | null>(null);
  const slideTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idxRef       = useRef(0);

  const item   = items[idx] ?? items[0];
  const bg     = TOPIC_BG[item?.emne]    ?? '#0F172A';
  const accent = TOPIC_ACCENT[item?.emne] ?? Colors.primary;

  // Animate text in whenever idx changes
  useEffect(() => {
    titleY.setValue(24);
    titleOp.setValue(0);
    badgeScale.setValue(0.8);
    Animated.parallel([
      Animated.spring(titleY,    { toValue: 0, useNativeDriver: true, tension: 70, friction: 11 }),
      Animated.timing(titleOp,   { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.spring(badgeScale,{ toValue: 1, useNativeDriver: true, tension: 120, friction: 8 }),
    ]).start();
  }, [idx]);

  // Subtle background pulse
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bgPulse, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bgPulse, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  function startSlideTimer(fromIdx: number) {
    slideTimer.current && clearTimeout(slideTimer.current);
    progressAnim.current?.stop();
    progress.setValue(0);
    progressAnim.current = Animated.timing(progress, {
      toValue: 1, duration: SLIDE_MS, useNativeDriver: false,
    });
    progressAnim.current.start(({ finished }) => {
      if (!finished) return;
      const next = (fromIdx + 1) % max;
      idxRef.current = next;
      setIdx(next);
      if (voiceRef.current) speakItem(items[next]);
      startSlideTimer(next);
    });
  }

  const voiceRef = useRef(false);

  function speakItem(it?: NewsItem) {
    if (!it) return;
    try { Speech.stop(); Speech.speak(it.title, { language: 'da-DK', rate: 1.05 }); }
    catch { /* no TTS */ }
  }

  function handlePlayPause() {
    if (!playing) {
      setPlaying(true);
      voiceRef.current = true;
      speakItem(item);
      startSlideTimer(idxRef.current);
    } else {
      setPlaying(false);
      voiceRef.current = false;
      slideTimer.current && clearTimeout(slideTimer.current);
      progressAnim.current?.stop();
      try { Speech.stop(); } catch { /* no-op */ }
    }
  }

  function jumpTo(i: number) {
    idxRef.current = i;
    setIdx(i);
    if (playing) {
      if (voiceRef.current) speakItem(items[i]);
      startSlideTimer(i);
    }
  }

  useEffect(() => () => {
    slideTimer.current && clearTimeout(slideTimer.current);
    try { Speech.stop(); } catch { /* no-op */ }
  }, []);

  if (!item) return null;

  const bgOpacity = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const progressW = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={[styles.root, { height, backgroundColor: bg }]}>
      {/* Animated bg overlay */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: bgOpacity, backgroundColor: bg }]} />

      {/* Accent glow top-right */}
      <View style={[styles.glow, { backgroundColor: accent }]} />

      {/* Progress bars */}
      <View style={styles.bars}>
        {Array.from({ length: max }).map((_, i) => (
          <Pressable key={i} style={styles.barTrack} onPress={() => jumpTo(i)} hitSlop={6}>
            {i < idx
              ? <View style={[styles.barFill, { width: '100%', backgroundColor: '#fff' }]} />
              : i === idx && playing
              ? <Animated.View style={[styles.barFill, { width: progressW, backgroundColor: accent }]} />
              : <View style={[styles.barFill, { width: i === idx ? '4%' : '0%', backgroundColor: 'rgba(255,255,255,0.5)' }]} />
            }
          </Pressable>
        ))}
      </View>

      {/* Source row */}
      <View style={styles.sourceRow}>
        <View style={styles.sourcePill}>
          {live && <View style={styles.liveDot} />}
          <Text style={styles.sourceText}>{live ? 'LIVE · DR Nyheder' : 'DR Nyheder'}</Text>
        </View>
        <Text style={styles.timeText}>{item.timeAgo}</Text>
      </View>

      {/* Center content */}
      <View style={styles.center}>
        <Animated.View style={{ transform: [{ scale: badgeScale }], alignSelf: 'center' }}>
          <View style={[styles.topicBadge, { backgroundColor: accent + '30', borderColor: accent }]}>
            <Text style={[styles.topicText, { color: accent }]}>{item.emne.toUpperCase()}</Text>
          </View>
        </Animated.View>

        <Animated.Text
          style={[styles.headline, { opacity: titleOp, transform: [{ translateY: titleY }] }]}
          numberOfLines={4}
        >
          {item.title}
        </Animated.Text>
      </View>

      {/* Big center play button */}
      <TouchableOpacity
        style={[styles.playBtn, playing && styles.playBtnActive]}
        onPress={handlePlayPause}
        activeOpacity={0.85}
      >
        <Text style={styles.playIcon}>{playing ? '⏸' : '▶'}</Text>
      </TouchableOpacity>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {/* Dots */}
        <View style={styles.dots}>
          {Array.from({ length: max }).map((_, i) => (
            <Pressable key={i} onPress={() => jumpTo(i)} hitSlop={8}>
              <View style={[
                styles.dot,
                i === idx && { backgroundColor: accent, width: 16, borderRadius: 3 },
              ]} />
            </Pressable>
          ))}
        </View>

        {/* Read link */}
        <TouchableOpacity
          style={[styles.readBtn, { borderColor: accent }]}
          onPress={() => onItemPress?.(item)}
          activeOpacity={0.8}
        >
          <Text style={[styles.readText, { color: accent }]}>Læs artikel →</Text>
        </TouchableOpacity>
      </View>

      {/* AI label */}
      <Text style={styles.aiLabel}>✦ AI-animeret nyhedsbriefing · tryk ▶ for stemme</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: 14, overflow: 'hidden', padding: 14, justifyContent: 'space-between' },

  glow: {
    position: 'absolute', top: -60, right: -60,
    width: 160, height: 160, borderRadius: 80, opacity: 0.15,
  },

  bars: { flexDirection: 'row', gap: 3, zIndex: 2 },
  barTrack: {
    flex: 1, height: 2.5, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 2 },

  sourceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  sourcePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF3B30' },
  sourceText: { color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  timeText: { color: 'rgba(255,255,255,0.45)', fontSize: 10 },

  center: { flex: 1, justifyContent: 'center', paddingVertical: 10, gap: 12 },
  topicBadge: {
    alignSelf: 'flex-start', borderRadius: 6, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  topicText: { fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  headline: {
    fontFamily: 'Georgia', fontSize: 22, fontWeight: '700',
    color: '#FFFFFF', lineHeight: 30,
  },

  playBtn: {
    position: 'absolute', alignSelf: 'center',
    bottom: 52,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  playBtnActive: {
    backgroundColor: Colors.primary, borderColor: Colors.primary,
  },
  playIcon: { color: '#fff', fontSize: 18, marginLeft: 2 },

  bottomBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  dots: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },

  readBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
  },
  readText: { fontSize: 12, fontWeight: '700' },

  aiLabel: {
    color: 'rgba(255,255,255,0.35)', fontSize: 9,
    textAlign: 'center', marginTop: 6, letterSpacing: 0.3,
  },
});
