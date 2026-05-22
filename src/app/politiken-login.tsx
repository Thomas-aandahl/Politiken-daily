import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PolitikenLogo from '@/components/PolitikenLogo';
import { Colors } from '@/constants/colors';
import { markPolitikenLoggedIn } from '@/utils/politikenAuth';

export default function PolitikenLoginScreen() {
  const router = useRouter();
  const [opened, setOpened] = useState(false);

  function handleOpenLogin() {
    setOpened(true);
    Linking.openURL('https://politiken.dk/log-ind').catch(() => {});
  }

  async function handleConfirmLoggedIn() {
    await markPolitikenLoggedIn();
    router.replace('/brief');
  }

  function handleSkip() {
    router.replace('/brief');
  }

  return (
    <View style={styles.root}>
      {/* Red hero */}
      <SafeAreaView style={styles.hero} edges={['top']}>
        <View style={styles.heroInner}>
          <PolitikenLogo size="lg" light />
          <Text style={styles.heroTagline}>Log ind for adgang til dit abonnement</Text>
        </View>
      </SafeAreaView>

      {/* Content */}
      <SafeAreaView style={styles.content} edges={['bottom']}>
        <View style={styles.body}>
          <Text style={styles.heading}>Forbind med Politiken</Text>
          <Text style={styles.description}>
            Log ind på din Politiken-konto for at hente rigtige overskrifter fra dit abonnement direkte i appen.
          </Text>

          <View style={styles.steps}>
            <View style={styles.step}>
              <View style={styles.stepNum}><Text style={styles.stepNumText}>1</Text></View>
              <Text style={styles.stepText}>Tryk på "Åbn Politiken.dk" nedenfor</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNum}><Text style={styles.stepNumText}>2</Text></View>
              <Text style={styles.stepText}>Log ind med din Politiken-konto</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNum}><Text style={styles.stepNumText}>3</Text></View>
              <Text style={styles.stepText}>Vend tilbage og tryk "Jeg er logget ind"</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleOpenLogin} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>Åbn Politiken.dk →</Text>
          </TouchableOpacity>

          {opened && (
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmLoggedIn} activeOpacity={0.85}>
              <Text style={styles.confirmBtnText}>✓  Jeg er logget ind</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} activeOpacity={0.7}>
            <Text style={styles.skipText}>Spring over – brug demo-indhold</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.primary },

  hero: { backgroundColor: Colors.primary },
  heroInner: {
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 28, gap: 8,
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13, fontFamily: 'Georgia', fontStyle: 'italic', letterSpacing: 0.3,
  },

  content: { flex: 1, backgroundColor: Colors.background },

  body: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },

  heading: {
    fontFamily: 'Georgia',
    fontSize: 24, fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
    lineHeight: 32,
  },
  description: {
    fontSize: 15, color: Colors.textSecondary, lineHeight: 23, marginBottom: 32,
  },

  steps: { gap: 16 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  stepNum: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1, borderColor: Colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { fontSize: 12, fontWeight: '800', color: Colors.primary },
  stepText: { flex: 1, fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },

  actions: {
    paddingHorizontal: 24, paddingBottom: 16, gap: 10,
  },

  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 4, paddingVertical: 18, alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  primaryBtnText: {
    color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.5,
  },

  confirmBtn: {
    backgroundColor: '#1B5E20',
    borderRadius: 4, paddingVertical: 16, alignItems: 'center',
  },
  confirmBtnText: {
    color: '#fff', fontSize: 15, fontWeight: '700',
  },

  skipBtn: {
    paddingVertical: 14, alignItems: 'center',
  },
  skipText: {
    fontSize: 13, color: Colors.textSecondary, textDecorationLine: 'underline',
  },
});
