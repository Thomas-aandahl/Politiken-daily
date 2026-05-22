import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ArticleQuiz from '@/components/ArticleQuiz';
import PolitikenWebView from '@/components/PolitikenWebView';
import { Colors } from '@/constants/colors';

const TOPIC_ACCENT: Record<string, string> = {
  Klima: '#2D6A4F',
  Kultur: '#7B2D8B',
  Politik: '#1565C0',
  Tech: '#0277BD',
  Sport: '#E65100',
  Økonomi: '#1B5E20',
  Udland: '#4A148C',
  Videnskab: '#006064',
};

export default function ArticleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    emne: string;
    overskrift: string;
    resumé: string;
    baggrund: string;
    politikenLink?: string;
  }>();

  const { id, emne, overskrift, resumé, baggrund, politikenLink } = params;
  const accentColor = TOPIC_ACCENT[emne ?? ''] ?? Colors.primary;
  const articleUrl = politikenLink ?? `https://politiken.dk/s?q=${encodeURIComponent(overskrift ?? '')}`;
  const [showWebView, setShowWebView] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: accentColor }}>
      <StatusBar barStyle="light-content" backgroundColor={accentColor} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Full-bleed colored hero — kategori + overskrift inde i farven */}
        <SafeAreaView style={[styles.hero, { backgroundColor: accentColor }]} edges={['top']}>
          {/* Nav row */}
          <View style={styles.heroNav}>
            <TouchableOpacity onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
              <Text style={styles.backText}>← Brief</Text>
            </TouchableOpacity>
            <Text style={styles.heroLogo}>POLITIKEN</Text>
            <View style={{ width: 56 }} />
          </View>

          {/* Category */}
          <View style={styles.categoryRow}>
            <View style={styles.categoryBar} />
            <Text style={styles.categoryLabel}>{emne?.toUpperCase()}</Text>
          </View>

          {/* Headline inside the color block */}
          <Text style={styles.heroHeadline}>{overskrift}</Text>

          {/* Meta */}
          <Text style={styles.heroMeta}>Politiken Daily  ·  2 min læsning</Text>
        </SafeAreaView>

        {/* Cream article body */}
        <View style={styles.body}>
          <View style={[styles.rulerAccent, { backgroundColor: accentColor }]} />
          <Text style={styles.bodyText}>{resumé}</Text>

          {/* Background box */}
          <View style={[styles.backgroundBox, { borderLeftColor: accentColor }]}>
            <Text style={[styles.backgroundLabel, { color: accentColor }]}>BAGGRUND</Text>
            <Text style={styles.backgroundText}>{baggrund}</Text>
          </View>
        </View>

        {/* Quiz */}
        <View style={styles.quizWrapper}>
          <ArticleQuiz articleId={id} accentColor={accentColor} />
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Fixed CTA */}
      <SafeAreaView style={styles.bottomBar} edges={['bottom']}>
        <TouchableOpacity
          style={[styles.ctaBtn, { backgroundColor: accentColor }]}
          onPress={() => setShowWebView(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaText}>Læs hele artiklen på Politiken.dk →</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {showWebView && (
        <PolitikenWebView url={articleUrl} onClose={() => setShowWebView(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  heroNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 28,
  },
  backBtn: { width: 56 },
  backText: { fontSize: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  heroLogo: {
    fontFamily: 'Georgia',
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 5,
  },

  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  categoryBar: { width: 3, height: 14, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 1 },
  categoryLabel: {
    fontSize: 10, fontWeight: '800', letterSpacing: 2.5,
    color: 'rgba(255,255,255,0.75)',
  },

  heroHeadline: {
    fontFamily: 'Georgia',
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 39,
    marginBottom: 16,
  },
  heroMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.3,
  },

  body: {
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
    paddingTop: 28,
  },

  rulerAccent: { width: 40, height: 2, borderRadius: 1, marginBottom: 22 },

  bodyText: {
    fontSize: 17,
    color: Colors.textPrimary,
    lineHeight: 29,
    marginBottom: 28,
    fontFamily: 'Georgia',
  },

  backgroundBox: {
    borderLeftWidth: 3,
    paddingLeft: 16,
    paddingVertical: 14,
    paddingRight: 12,
    backgroundColor: Colors.cardBackground,
    borderRadius: 4,
    gap: 8,
  },
  backgroundLabel: {
    fontSize: 9, fontWeight: '800', letterSpacing: 2.5,
  },
  backgroundText: {
    fontSize: 15, color: Colors.textSecondary, lineHeight: 24,
  },

  quizWrapper: {
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaBtn: {
    borderRadius: 4, paddingVertical: 17,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 4,
  },
  ctaText: { color: '#fff', fontSize: 14, fontWeight: '700', letterSpacing: 0.3 },
});
