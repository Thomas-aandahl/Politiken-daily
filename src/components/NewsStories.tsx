import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import PolitikenWebView from '@/components/PolitikenWebView';
import { Colors } from '@/constants/colors';

const { width: SCREEN_W } = Dimensions.get('window');

const STORIES = [
  {
    id: 'israel',
    kategori: 'UDLAND',
    emoji: '🇮🇱',
    overskrift: 'Israels parlament stemmer om opløsning',
    fakta: [
      { label: 'Hvad sker der?', tekst: 'Koalitionsforhandlingerne brød sammen i nat. Parlamentet stemmer i dag om sin egen opløsning.' },
      { label: 'Hvor alvorligt?', tekst: 'Det ville være Israels 5. valg på bare 6 år. Internationale observatører kalder situationen dybt alvorlig.' },
    ],
    tal: '5.',
    talLabel: 'valg på 6 år',
    farve: '#1565C0',
    politikenUrl: 'https://politiken.dk/s?q=Israels+parlament+opl%C3%B8sning',
  },
  {
    id: 'eksport',
    kategori: 'ØKONOMI',
    emoji: '📈',
    overskrift: 'Dansk eksport slår rekord for 3. kvartal i træk',
    fakta: [
      { label: 'Hvad viser tallene?', tekst: 'Dansk eksport voksede med 2,3% i første kvartal – det stærkeste resultat i tre år.' },
      { label: 'Hvem driver væksten?', tekst: 'Novo Nordisk og den grønne sektor. Økonomiministeren kalder det historisk stærkt.' },
    ],
    tal: '142',
    talLabel: 'mia. kr. i eksport Q1',
    farve: '#1B5E20',
    politikenUrl: 'https://politiken.dk/s?q=dansk+eksport+rekord+2026',
  },
  {
    id: 'cannes',
    kategori: 'KULTUR',
    emoji: '🎬',
    overskrift: 'Dansk film vinder stor pris i Cannes',
    fakta: [
      { label: 'Hvad er historien?', tekst: 'Filmen "Stilhed" har vundet Jury-prisen ved Cannes Film Festival. Instruktøren modtager prisen i dag.' },
      { label: 'Hvorfor er det stort?', tekst: 'Det er kun 4. gang i historien at en dansk film vinder en af festivalens store priser. Aftaler i 40 lande.' },
    ],
    tal: '4.',
    talLabel: 'gang Danmark vinder',
    farve: '#7B2D8B',
    politikenUrl: 'https://politiken.dk/s?q=dansk+film+Cannes+pris+2026',
  },
];

const STORY_DURATION = 6000;

interface Props {
  onDone?: () => void;
}

export default function NewsStories({ onDone }: Props) {
  const [current, setCurrent] = useState(0);
  const [webViewUrl, setWebViewUrl] = useState<string | null>(null);

  const progAnims = useRef(STORIES.map(() => new Animated.Value(0))).current;
  const progRef   = useRef<Animated.CompositeAnimation | null>(null);
  const slideX    = useRef(new Animated.Value(0)).current;
  const fadeIn    = useRef(new Animated.Value(0)).current;

  function startStory(idx: number) {
    progAnims[idx].setValue(0);
    progRef.current?.stop();
    fadeIn.setValue(0);
    Animated.timing(fadeIn, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    progRef.current = Animated.timing(progAnims[idx], {
      toValue: 1, duration: STORY_DURATION, useNativeDriver: false,
    });
    progRef.current.start(({ finished }) => { if (finished) advance(idx); });
  }

  function advance(idx: number) {
    const next = idx + 1;
    if (next < STORIES.length) {
      Animated.timing(slideX, { toValue: -SCREEN_W, duration: 250, useNativeDriver: true }).start(() => {
        slideX.setValue(SCREEN_W);
        setCurrent(next);
        Animated.timing(slideX, { toValue: 0, duration: 250, useNativeDriver: true }).start();
        startStory(next);
      });
    } else {
      onDone?.();
    }
  }

  function goBack(idx: number) {
    progRef.current?.stop();
    progAnims[idx].setValue(0);
    const prev = Math.max(0, idx - 1);
    progAnims[prev].setValue(0);
    setCurrent(prev);
    Animated.timing(slideX, { toValue: SCREEN_W, duration: 200, useNativeDriver: true }).start(() => {
      slideX.setValue(-SCREEN_W);
      Animated.timing(slideX, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      startStory(prev);
    });
  }

  useEffect(() => {
    slideX.setValue(0);
    startStory(0);
    return () => progRef.current?.stop();
  }, []);

  const story = STORIES[current];

  return (
    <>
      <View style={styles.container}>
        {/* Progress bars */}
        <View style={styles.progressRow}>
          {STORIES.map((_, i) => (
            <View key={i} style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, {
                width: i < current ? '100%'
                  : i === current ? progAnims[i].interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] })
                  : '0%',
              }]} />
            </View>
          ))}
        </View>

        {/* Story card */}
        <Animated.View style={[styles.card, { transform: [{ translateX: slideX }] }]}>
          <View style={[styles.kategoriPill, { backgroundColor: story.farve }]}>
            <Text style={styles.kategoriText}>{story.emoji}  {story.kategori}</Text>
          </View>

          <Animated.View style={[styles.talBox, { opacity: fadeIn }]}>
            <Text style={[styles.talNum, { color: story.farve }]}>{story.tal}</Text>
            <Text style={styles.talLabel}>{story.talLabel}</Text>
          </Animated.View>

          <Animated.Text style={[styles.overskrift, { opacity: fadeIn }]}>
            {story.overskrift}
          </Animated.Text>

          <Animated.View style={[styles.faktaContainer, { opacity: fadeIn }]}>
            {story.fakta.map((f, i) => (
              <View key={i} style={[styles.faktaBox, { borderLeftColor: story.farve }]}>
                <Text style={[styles.faktaLabel, { color: story.farve }]}>{f.label}</Text>
                <Text style={styles.faktaTekst}>{f.tekst}</Text>
              </View>
            ))}
          </Animated.View>

          {/* Politiken link */}
          <TouchableOpacity
            style={[styles.readBtn, { borderColor: story.farve }]}
            onPress={() => setWebViewUrl(story.politikenUrl)}
            activeOpacity={0.85}
          >
            <Text style={[styles.readBtnText, { color: story.farve }]}>
              Læs artiklen på Politiken.dk →
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Tap zones */}
        <View style={styles.tapZones} pointerEvents="box-none">
          <TouchableOpacity style={styles.tapLeft}  activeOpacity={1} onPress={() => goBack(current)} />
          <TouchableOpacity style={styles.tapRight} activeOpacity={1} onPress={() => advance(current)} />
        </View>
      </View>

      {/* In-app Politiken browser */}
      {webViewUrl && (
        <PolitikenWebView url={webViewUrl} onClose={() => setWebViewUrl(null)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#0F0F0F',
    minHeight: 360,
  },
  progressRow: {
    flexDirection: 'row', gap: 4, padding: 10, paddingBottom: 6, zIndex: 10,
  },
  progressTrack: {
    flex: 1, height: 3, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 2, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 2 },

  card: { flex: 1, padding: 20, paddingTop: 8, gap: 12 },

  kategoriPill: {
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  kategoriText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },

  talBox: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 },
  talNum: { fontSize: 48, fontWeight: '900', lineHeight: 54, fontFamily: 'Georgia' },
  talLabel: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500', flexShrink: 1 },

  overskrift: {
    fontFamily: 'Georgia', fontSize: 19, fontWeight: '700', color: '#fff', lineHeight: 26,
  },

  faktaContainer: { gap: 8 },
  faktaBox: {
    backgroundColor: 'rgba(255,255,255,0.07)', borderLeftWidth: 3,
    borderRadius: 8, padding: 10, gap: 4,
  },
  faktaLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  faktaTekst: { fontSize: 12, color: 'rgba(255,255,255,0.85)', lineHeight: 18 },

  readBtn: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  readBtnText: { fontSize: 13, fontWeight: '700' },

  tapZones: {
    position: 'absolute', top: 28, left: 0, right: 0, bottom: 56,
    flexDirection: 'row',
  },
  tapLeft:  { flex: 1 },
  tapRight: { flex: 2 },
});
