import { Audio } from 'expo-av';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { NewsItem } from '@/utils/rssParser';

const VIDEOS = [
  require('../../assets/videos/video1.mp4'),
  require('../../assets/videos/video2.mp4'),
  require('../../assets/videos/video3.mp4'),
];

const FALLBACK_TICKER =
  'BREAKING: Israels parlament stemmer om opløsning  ·  Dansk økonomi vokser 2,3%  ·  Klimatopmøde indledes i Bruxelles  ·  Ny kulturminister udpeget  ·  ';

const date = new Date().toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' });

const BRIEF_TEXT = `Godmorgen. Velkommen til din Politiken Daily. Det er ${date}.

Først: Israel. Israels parlament stemmer i dag om sin egen opløsning. Koalitionsforhandlingerne brød sammen i nat, og landet kan nu stå over for et nyt valg – det femte på bare seks år. Situationen beskrives som dybt alvorlig af internationale observatører.

Herhjemme – godt nyt fra erhvervslivet. Ny statistik viser, at dansk eksport er vokset med to komma tre procent i første kvartal. Det er det stærkeste resultat i tre år – drevet af Novo Nordisk og den grønne sektor. Økonomiministeren kalder det historisk stærkt.

Og til sidst – fra kulturen. En ny dansk film har vundet en stor pris ved filmfestivalen i Cannes. Instruktøren modtager prisen i dag, og distributionsaftaler er allerede på plads i fyrre lande.

Det var din Politiken Daily. Læs de fulde artikler i appen – og hav en god dag.`;

function buildBriefText(_headlines: NewsItem[]): string {
  return BRIEF_TEXT;
}

const FIXED_TICKER =
  'Israels parlament stemmer om opløsning  ·  Dansk eksport slår rekord med 2,3%  ·  Dansk film vinder pris i Cannes  ·  ';

function buildTicker(_headlines: NewsItem[]): string {
  return FIXED_TICKER;
}

// Politiken search URL for a given headline
function politikenSearchUrl(title: string): string {
  return `https://politiken.dk/s?q=${encodeURIComponent(title)}`;
}

type State = 'idle' | 'playing' | 'finished';

interface Props {
  headlines?: NewsItem[];
  onReadPress?: (item?: NewsItem) => void;
}

export default function VideoSimulation({ headlines = [], onReadPress }: Props) {
  const [state, setState] = useState<State>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [videoIndex, setVideoIndex] = useState(0);
  const [containerW, setContainerW] = useState(600);

  const BRIEF_TEXT = buildBriefText(headlines);
  const TICKER = buildTicker(headlines);
  const currentItem = headlines[currentIdx];

  const tickerX   = useRef(new Animated.Value(0)).current;
  const progressW = useRef(new Animated.Value(0)).current;

  const tickerAnim   = useRef<Animated.CompositeAnimation | null>(null);
  const progressAnim = useRef<Animated.CompositeAnimation | null>(null);
  const soundRef     = useRef<Audio.Sound | null>(null);

  // expo-video player — muted background loop
  const player = useVideoPlayer(VIDEOS[videoIndex], p => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  // Swap video source when index changes
  useEffect(() => {
    player.replace(VIDEOS[videoIndex]);
    player.loop = true;
    player.muted = true;
    player.play();
  }, [videoIndex]);

  function stopAnims() {
    tickerAnim.current?.stop();
    progressAnim.current?.stop();
  }

  async function stopAudio() {
    if (soundRef.current) {
      await soundRef.current.stopAsync().catch(() => {});
      await soundRef.current.unloadAsync().catch(() => {});
      soundRef.current = null;
    }
  }

  async function startPlaying(width: number) {
    setState('playing');

    // Rotate to next video
    setVideoIndex(i => (i + 1) % VIDEOS.length);

    // Ticker
    tickerX.setValue(width);
    tickerAnim.current = Animated.loop(
      Animated.timing(tickerX, {
        toValue: -(TICKER.length * 8.5),
        duration: 22000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    tickerAnim.current.start();

    // Load and play brief.mp3
    try {
      await stopAudio();
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const { sound, status } = await Audio.Sound.createAsync(
        require('../../assets/brief.mp3'),
        { shouldPlay: true, volume: 1.0 }
      );
      soundRef.current = sound;

      // Sync progress bar to actual audio duration
      const duration = (status as any).durationMillis ?? 20000;
      progressW.setValue(0);
      progressAnim.current = Animated.timing(progressW, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: false,
      });
      progressAnim.current.start(({ finished }) => {
        if (finished) {
          stopAnims();
          setState('finished');
        }
      });

      sound.setOnPlaybackStatusUpdate(s => {
        if ((s as any).didJustFinish) {
          stopAnims();
          setState('finished');
        }
      });
    } catch (e) {
      // Fallback: just run progress bar over 20s if audio fails
      progressW.setValue(0);
      progressAnim.current = Animated.timing(progressW, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: false,
      });
      progressAnim.current.start(({ finished }) => {
        if (finished) { stopAnims(); setState('finished'); }
      });
    }
  }

  function handlePlay() {
    startPlaying(containerW);
  }

  function handlePause() {
    stopAnims();
    stopAudio();
    progressW.setValue(0);
    setState('idle');
  }

  function handleReplay() {
    progressW.setValue(0);
    startPlaying(containerW);
  }

  useEffect(() => () => {
    stopAnims();
    stopAudio();
  }, []);

  const barWidth = progressW.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View
      style={styles.container}
      onLayout={e => setContainerW(e.nativeEvent.layout.width)}
    >
      {/* Background video */}
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
      />

      {/* Dark overlay */}
      <View style={styles.overlay} pointerEvents="none" />

      {/* Top row: LIVE + timecode */}
      <View style={styles.topRow}>
        <View style={styles.liveBadge}>
          <View style={[styles.liveDot, state === 'playing' && styles.liveDotActive]} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
        <Text style={styles.timecode}>Politiken Daily</Text>
      </View>

      {/* Play / Pause / Replay */}
      <View style={styles.controlOverlay} pointerEvents="box-none">
        {state === 'idle' && (
          <TouchableOpacity style={styles.playCircle} onPress={handlePlay} activeOpacity={0.85}>
            <Text style={styles.playIcon}>▶</Text>
          </TouchableOpacity>
        )}
        {state === 'playing' && (
          <TouchableOpacity style={[styles.playCircle, styles.pauseCircle]} onPress={handlePause} activeOpacity={0.85}>
            <Text style={styles.playIcon}>⏸</Text>
          </TouchableOpacity>
        )}
        {state === 'finished' && (
          <TouchableOpacity style={[styles.playCircle, styles.replayCircle]} onPress={handleReplay} activeOpacity={0.85}>
            <Text style={styles.playIcon}>↺</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Ticker bar */}
      {state !== 'idle' && (
        <View style={styles.tickerBar}>
          <View style={styles.breakingTag}>
            <Text style={styles.breakingText}>BREAKING</Text>
          </View>
          <View style={styles.tickerTrack}>
            <Animated.Text
              style={[styles.tickerText, { transform: [{ translateX: tickerX }] }]}
              numberOfLines={1}
            >
              {TICKER}
            </Animated.Text>
          </View>
        </View>
      )}

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: barWidth }]} />
      </View>

      {/* Read article button */}
      {headlines.length > 0 && (
        <TouchableOpacity style={styles.readBtn} onPress={() => onReadPress?.(currentItem)} activeOpacity={0.85}>
          <Text style={styles.readText}>Læs på Politiken.dk →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#0A0A0A',
    borderRadius: 8,
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },

  topRow: {
    position: 'absolute', top: 12, left: 12, right: 12,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    zIndex: 10,
  },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 4,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#6B7280' },
  liveDotActive: { backgroundColor: Colors.primary },
  liveText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  timecode: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },

  controlOverlay: {
    position: 'absolute', top: 0, bottom: 40, left: 0, right: 0,
    alignItems: 'center', justifyContent: 'center', zIndex: 5,
  },
  playCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  pauseCircle: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  replayCircle: { backgroundColor: 'rgba(255,255,255,0.18)', borderColor: '#fff' },
  playIcon: { color: '#fff', fontSize: 22, marginLeft: 3 },

  tickerBar: {
    position: 'absolute', bottom: 16, left: 0, right: 0,
    height: 28, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    overflow: 'hidden', zIndex: 6,
  },
  breakingTag: {
    backgroundColor: Colors.primary, paddingHorizontal: 8,
    height: '100%', alignItems: 'center', justifyContent: 'center', minWidth: 82,
  },
  breakingText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  tickerTrack: { flex: 1, overflow: 'hidden', height: '100%', justifyContent: 'center' },
  tickerText: { color: '#fff', fontSize: 12, fontWeight: '500', letterSpacing: 0.2, paddingLeft: 10 } as any,

  progressTrack: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 3, backgroundColor: 'rgba(255,255,255,0.15)', zIndex: 7,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary },

  readBtn: {
    position: 'absolute', bottom: 22, right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 4, zIndex: 8,
  },
  readText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
