import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import NewsStories from '@/components/NewsStories';
import PolitikenLogo from '@/components/PolitikenLogo';
import VideoSimulation from '@/components/VideoSimulation';
import { Colors } from '@/constants/colors';
import { Article, getArticlesByTopics } from '@/constants/mockData';
import { usePolitikenNews } from '@/hooks/usePolitikenNews';
import { buildArticleParams } from '@/utils/articleTemplate';
import { NewsItem } from '@/utils/rssParser';

function politikenUrl(title: string) {
  return `https://politiken.dk/s?q=${encodeURIComponent(title)}`;
}

const TOPIC_COLOR: Record<string, string> = {
  Klima: '#2D6A4F', Kultur: '#7B2D8B', Politik: '#1565C0',
  Tech: '#0277BD', Sport: '#E65100', Økonomi: '#1B5E20',
  Udland: '#4A148C', Videnskab: '#006064',
};

interface StoryCard {
  emne: string;
  overskrift: string;
  teaser: string;
  params: Record<string, string>;
}

const STORY_CARDS: StoryCard[] = [
  {
    emne: 'KLIMA',
    overskrift: 'Danmark går forrest med ny havvindmølleplan',
    teaser: 'Regeringen præsenterer en ambitiøs plan for 10 GW havvind inden 2035.',
    params: {
      id: 'story-1', emne: 'Klima',
      overskrift: 'Danmark går forrest med ny havvindmølleplan',
      resumé: 'Regeringen præsenterede tirsdag en ambitiøs plan for 10 GW havvind inden 2035, der kan gøre Danmark til Europas grønne kraftcenter. Planen indebærer investeringer for over 200 mia. kr. og forventes at skabe 40.000 nye grønne arbejdspladser. Energiministeren kalder det "den største grønne satsning i dansk historie". Industrien er begejstret, mens miljøorganisationer efterlyser stærkere beskyttelse af havmiljøet.',
      baggrund: 'Danmark har siden 1990\'erne ledet verden inden for vindenergi. Landet har et mål om at være klimaneutralt i 2045 og har allerede reduceret sine CO₂-udledninger med 67 pct. siden 1990.',
    },
  },
  {
    emne: 'ØKONOMI',
    overskrift: 'Dansk eksport slår rekord for tredje kvartal i træk',
    teaser: 'Eksporten nåede 142 mia. kr. – drevet af farmaceutisk industri og grøn teknologi.',
    params: {
      id: 'story-2', emne: 'Økonomi',
      overskrift: 'Dansk eksport slår rekord for tredje kvartal i træk',
      resumé: 'Danmarks eksport nåede 142 mia. kr. i første kvartal 2026 – det tredje rekordkvartal i træk. Væksten drives primært af den farmaceutiske industri, anført af Novo Nordisks succes med diabetesmedicin, samt grøn teknologi. Økonomiministeren kalder udviklingen "historisk stærk".',
      baggrund: 'Danmark er en lille, åben økonomi med en eksportandel på ca. 60 pct. af BNP. Farmaceutisk industri tegner sig for næsten en tredjedel af den samlede eksport.',
    },
  },
  {
    emne: 'KULTUR',
    overskrift: 'Ny dansk film vinder pris i Cannes',
    teaser: 'Instruktøren Laura Kjær modtog Jury-prisen for "Stilhed" – en fortælling om tab og forsoning.',
    params: {
      id: 'story-3', emne: 'Kultur',
      overskrift: 'Ny dansk film vinder pris i Cannes',
      resumé: 'Den danske instruktør Laura Kjær modtog Jury-prisen ved Cannes Film Festival for sin sort-hvide drama "Stilhed". Filmen, der foregår på Bornholm, blev hyldet af juryen for sin "sære og stille skønhed". Det er kun fjerde gang i historien, at en dansk film vinder en af festivalens store priser.',
      baggrund: 'Cannes Film Festival er verdens mest prestigefyldte filmfestival. Danmark har en stærk tradition for social realisme i filmkunsten med instruktører som Lars von Trier og Thomas Vinterberg.',
    },
  },
];

function SectionLabel({ label, source }: { label: string; source?: string }) {
  return (
    <View style={styles.sectionLabelRow}>
      <View style={styles.sectionLabelBar} />
      <Text style={styles.sectionLabel}>{label}</Text>
      {source && (
        <View style={styles.sourcePill}>
          <View style={styles.sourceDot} />
          <Text style={styles.sourceText}>{source}</Text>
        </View>
      )}
    </View>
  );
}

function TopicBadge({ emne }: { emne: string }) {
  const bg = TOPIC_COLOR[emne] ?? Colors.primary;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={styles.badgeText}>{emne.toUpperCase()}</Text>
    </View>
  );
}

function LiveNewsCard({ item, onPress }: { item: NewsItem; onPress: () => void }) {
  const accent = TOPIC_COLOR[item.emne] ?? Colors.primary;
  return (
    <TouchableOpacity style={styles.liveCard} onPress={onPress} activeOpacity={0.82}>
      <View style={[styles.cardAccent, { backgroundColor: accent }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardMeta}>
          <TopicBadge emne={item.emne} />
          {item.timeAgo ? <Text style={styles.cardTime}>{item.timeAgo}</Text> : null}
        </View>
        <Text style={styles.cardHeadline} numberOfLines={2}>{item.title}</Text>
        <Text style={[styles.cardReadMore, { color: accent }]}>Læs mere →</Text>
      </View>
    </TouchableOpacity>
  );
}

function MockArticleCard({ article, onPress }: { article: Article; onPress: () => void }) {
  const accent = TOPIC_COLOR[article.emne] ?? Colors.primary;
  return (
    <TouchableOpacity style={styles.mockCard} onPress={onPress} activeOpacity={0.82}>
      <View style={[styles.cardAccent, { backgroundColor: accent }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardMeta}>
          <TopicBadge emne={article.emne} />
          <Text style={styles.cardTime}>Politiken Daily</Text>
        </View>
        <Text style={styles.cardHeadline} numberOfLines={2}>{article.overskrift}</Text>
        <Text style={[styles.cardReadMore, { color: accent }]}>Læs mere →</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { news, source } = usePolitikenNews();
  const [articles, setArticles] = useState<Article[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem('selectedTopics').then(raw => {
      const topics: string[] = raw ? JSON.parse(raw) : [];
      setArticles(getArticlesByTopics(topics));
    });
    Animated.timing(headerAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, []);

  function openArticle(article: Article) {
    router.push({
      pathname: '/article',
      params: { id: article.id, emne: article.emne, overskrift: article.overskrift, resumé: article.resumé, baggrund: article.baggrund },
    });
  }

  const top3 = news.slice(0, 3);
  const today = new Date().toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' });
  const sourceLabel = source === 'politiken' ? 'POLITIKEN' : source === 'dr' ? 'DR NYHEDER' : 'DEMO';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Bold red masthead — avisforside-feeling */}
      <SafeAreaView style={styles.masthead} edges={['top']}>
        <Animated.View style={[styles.mastheadInner, { opacity: headerAnim }]}>
          <Text style={styles.mastheadDate}>{today}</Text>
          <PolitikenLogo size="lg" light />
        </Animated.View>
      </SafeAreaView>

      {/* Cream content */}
      <View style={styles.content}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
              onRefresh={() => setRefreshing(false)}
            />
          }
        >
          {/* Video brief */}
          <View style={styles.section}>
            <SectionLabel label="DAGENS BRIEF" source={sourceLabel} />
            <VideoSimulation
              headlines={top3}
              onReadPress={item => {
                if (item) {
                  const params = { ...buildArticleParams(item), politikenLink: politikenUrl(item.title) };
                  router.push({ pathname: '/article', params });
                }
              }}
            />
          </View>

          <View style={styles.rule} />

          {/* News Stories */}
          <View style={styles.section}>
            <SectionLabel label="DAGENS 3 HISTORIER" />
            <NewsStories />
          </View>

          <View style={styles.rule} />

          {/* Horizontal story cards */}
          <View style={styles.sectionNopad}>
            <View style={styles.sectionPad}>
              <SectionLabel label="UDVALGTE HISTORIER" />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={272}
              contentContainerStyle={styles.storyScroll}
            >
              {STORY_CARDS.map((card, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.storyCard}
                  activeOpacity={0.85}
                  onPress={() => router.push({ pathname: '/article', params: card.params })}
                >
                  <View style={styles.storyBadge}>
                    <Text style={styles.storyBadgeText}>{card.emne}</Text>
                  </View>
                  <Text style={styles.storyHeadline} numberOfLines={2}>{card.overskrift}</Text>
                  <Text style={styles.storyTeaser} numberOfLines={3}>{card.teaser}</Text>
                  <Text style={styles.storyReadMore}>Læs mere →</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.rule} />

          {/* Latest news */}
          {news.length > 3 && (
            <View style={styles.section}>
              <SectionLabel label="SENESTE NYHEDER" />
              {news.slice(3, 8).map((item, i) => (
                <LiveNewsCard
                  key={i}
                  item={item}
                  onPress={() => router.push({
                    pathname: '/article',
                    params: { ...buildArticleParams(item), politikenLink: politikenUrl(item.title) },
                  })}
                />
              ))}
            </View>
          )}

          {/* Curated */}
          {articles.length > 0 && (
            <>
              <View style={styles.rule} />
              <View style={styles.section}>
                <SectionLabel label="UDVALGT TIL DIG" />
                {articles.map(article => (
                  <MockArticleCard key={article.id} article={article} onPress={() => openArticle(article)} />
                ))}
              </View>
            </>
          )}

          <View style={{ height: 48 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.primary },

  masthead: { backgroundColor: Colors.primary },
  mastheadInner: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 4,
  },
  mastheadDate: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
  },

  content: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 24 },

  section: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 4 },
  sectionNopad: { paddingTop: 20, paddingBottom: 4 },
  sectionPad: { paddingHorizontal: 16 },

  sectionLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionLabelBar: { width: 3, height: 14, backgroundColor: Colors.primary, borderRadius: 1 },
  sectionLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 2.5, color: Colors.textSecondary, flex: 1 },
  sourcePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 4, borderWidth: 1, borderColor: Colors.primaryBorder,
  },
  sourceDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.primary },
  sourceText: { fontSize: 9, fontWeight: '800', color: Colors.primary, letterSpacing: 1 },

  rule: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16, marginTop: 12 },

  badge: { alignSelf: 'flex-start', borderRadius: 3, paddingHorizontal: 7, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 8, fontWeight: '800', letterSpacing: 1.5 },

  liveCard: {
    flexDirection: 'row', backgroundColor: Colors.white,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  mockCard: {
    flexDirection: 'row', backgroundColor: Colors.cardBackground,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
  },
  cardAccent: { width: 4 },
  cardBody: { flex: 1, padding: 13, gap: 7 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTime: { fontSize: 10, color: Colors.textSecondary },
  cardHeadline: { fontFamily: 'Georgia', fontSize: 15, fontWeight: '700', color: Colors.textPrimary, lineHeight: 21 },
  cardReadMore: { fontSize: 11, fontWeight: '700' },

  storyScroll: { paddingHorizontal: 16, paddingBottom: 4, gap: 10 },
  storyCard: {
    width: 260, backgroundColor: Colors.white, borderRadius: 10,
    padding: 16, gap: 9,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
    borderWidth: 1, borderColor: Colors.border,
  },
  storyBadge: {
    alignSelf: 'flex-start', backgroundColor: Colors.primary,
    borderRadius: 3, paddingHorizontal: 8, paddingVertical: 3,
  },
  storyBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  storyHeadline: { fontFamily: 'Georgia', fontSize: 16, fontWeight: '700', color: Colors.textPrimary, lineHeight: 22 },
  storyTeaser: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },
  storyReadMore: { fontSize: 12, fontWeight: '700', color: Colors.primary },
});
