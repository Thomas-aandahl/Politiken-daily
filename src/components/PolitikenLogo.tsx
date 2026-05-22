import { StyleSheet, Text, View } from 'react-native';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean; // white wordmark for use on colored backgrounds
}

const SIZE   = { sm: 18, md: 24, lg: 30 } as const;
const SQUARE = { sm: 8,  md: 11, lg: 14 } as const;

export default function PolitikenLogo({ size = 'md', light = false }: Props) {
  const fs = SIZE[size];
  const sq = SQUARE[size];

  return (
    <View style={styles.row}>
      <Text style={[styles.wordmark, { fontSize: fs, color: light ? '#FFFFFF' : '#111111' }]}>
        POLITIKEN
      </Text>
      <View style={[
        styles.square,
        { width: sq, height: sq },
        light ? { backgroundColor: 'rgba(255,255,255,0.9)' } : { backgroundColor: '#C8002D' },
      ]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: 0,
    fontFamily: 'Georgia',
  },
  square: {
    marginBottom: 1,
  },
});
