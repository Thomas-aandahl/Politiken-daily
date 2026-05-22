import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';

interface QuizQuestion {
  spørgsmål: string;
  svar: string[];
  korrekt: number;
}

interface QuizData {
  spørgsmål: QuizQuestion[];
}

const QUIZZES: Record<string, QuizData> = {
  'story-1': {
    spørgsmål: [
      {
        spørgsmål: 'Hvad er målet for Danmarks nye havvindmølleplan?',
        svar: ['5 GW inden 2030', '10 GW inden 2035', '20 GW inden 2040'],
        korrekt: 1,
      },
      {
        spørgsmål: 'Hvor mange grønne arbejdspladser forventes planen at skabe?',
        svar: ['10.000', '40.000', '100.000'],
        korrekt: 1,
      },
      {
        spørgsmål: 'Hvad kalder energiministeren planen?',
        svar: [
          'Den største grønne satsning i dansk historie',
          'Et vigtigt skridt i den rigtige retning',
          'En nødvendig investering i fremtiden',
        ],
        korrekt: 0,
      },
    ],
  },
  'story-2': {
    spørgsmål: [
      {
        spørgsmål: 'Hvad var dansk eksport i første kvartal 2026?',
        svar: ['112 mia. kr.', '142 mia. kr.', '178 mia. kr.'],
        korrekt: 1,
      },
      {
        spørgsmål: 'Hvad driver primært væksten i eksporten?',
        svar: [
          'Landbrugsprodukter og møbler',
          'Farmaceutisk industri og grøn teknologi',
          'Shipping og IT-services',
        ],
        korrekt: 1,
      },
      {
        spørgsmål: 'Hvor stor en eksportvækst forventes for hele 2026?',
        svar: ['4 %', '8 %', '12 %'],
        korrekt: 1,
      },
    ],
  },
  'story-3': {
    spørgsmål: [
      {
        spørgsmål: 'Hvad hedder den danske film der vandt i Cannes?',
        svar: ['"Stilhed"', '"Bornholm"', '"Det lange lys"'],
        korrekt: 0,
      },
      {
        spørgsmål: 'Hvad er filmens handling?',
        svar: [
          'En kriminalhistorie fra København',
          'En kvindes forsoning med sin fortid på Bornholm',
          'Et drama om dansk fiskeri',
        ],
        korrekt: 1,
      },
      {
        spørgsmål: 'Hvilken pris vandt filmen?',
        svar: ['Palme d\'Or', 'Jury-prisen', 'Bedste instruktør'],
        korrekt: 1,
      },
    ],
  },
};

const FALLBACK_QUIZ: QuizData = {
  spørgsmål: [
    {
      spørgsmål: 'Hvad handler denne artikel primært om?',
      svar: ['Dansk økonomi', 'International politik', 'Klimaforandringer'],
      korrekt: 1,
    },
    {
      spørgsmål: 'Hvor hurtigt læste du artiklen?',
      svar: ['Under 1 minut', '1–2 minutter', 'Mere end 2 minutter'],
      korrekt: 0,
    },
    {
      spørgsmål: 'Vil du følge med i denne nyhed fremover?',
      svar: ['Ja, absolut', 'Måske', 'Nej tak'],
      korrekt: 0,
    },
  ],
};

interface Props {
  articleId?: string;
  accentColor?: string;
}

type AnswerState = 'unanswered' | 'correct' | 'wrong';

export default function ArticleQuiz({ articleId, accentColor = Colors.primary }: Props) {
  const quiz = (articleId ? QUIZZES[articleId] : undefined) ?? FALLBACK_QUIZ;

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const shakeX    = useRef(new Animated.Value(0)).current;
  const successS  = useRef(new Animated.Value(0)).current;
  const fadeScore = useRef(new Animated.Value(0)).current;

  const q = quiz.spørgsmål[current];

  function handleAnswer(idx: number) {
    if (answerState !== 'unanswered') return;
    setSelected(idx);

    if (idx === q.korrekt) {
      setAnswerState('correct');
      setScore(s => s + 1);
      Animated.spring(successS, { toValue: 1, tension: 120, friction: 7, useNativeDriver: true }).start();
    } else {
      setAnswerState('wrong');
      Animated.sequence([
        Animated.timing(shakeX, { toValue: 8,  duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 5,  duration: 50, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -5, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 0,  duration: 50, useNativeDriver: true }),
      ]).start();
    }

    setTimeout(() => {
      if (current + 1 < quiz.spørgsmål.length) {
        setCurrent(c => c + 1);
        setSelected(null);
        setAnswerState('unanswered');
        successS.setValue(0);
        shakeX.setValue(0);
      } else {
        setDone(true);
        Animated.timing(fadeScore, { toValue: 1, duration: 500, useNativeDriver: true }).start();
      }
    }, 1200);
  }

  function optionBg(idx: number) {
    if (answerState === 'unanswered') return Colors.white;
    if (idx === q.korrekt) return accentColor;
    if (idx === selected && answerState === 'wrong') return '#C8002D';
    return Colors.cardBackground;
  }

  function optionBorder(idx: number) {
    if (answerState === 'unanswered') return Colors.border;
    if (idx === q.korrekt) return accentColor;
    if (idx === selected && answerState === 'wrong') return '#C8002D';
    return Colors.border;
  }

  function optionTextColor(idx: number) {
    if (answerState === 'unanswered') return Colors.textPrimary;
    if (idx === q.korrekt) return '#fff';
    if (idx === selected && answerState === 'wrong') return '#fff';
    return Colors.textSecondary;
  }

  const scoreEmoji = score === 3 ? '🏆' : score === 2 ? '🎉' : score === 1 ? '👍' : '📖';
  const scoreMsg   = score === 3
    ? 'Perfekt! Du fulgte godt med.'
    : score === 2
    ? 'Godt klaret! Du fik det meste med.'
    : score === 1
    ? 'Ikke dårligt. Prøv at læse artiklen igen.'
    : 'Hmm – prøv at læse artiklen en gang til.';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.labelRow}>
          <View style={[styles.labelBar, { backgroundColor: accentColor }]} />
          <Text style={styles.quizLabel}>TEST DIG SELV</Text>
        </View>
        {!done && (
          <Text style={[styles.progressText, { color: accentColor }]}>
            {current + 1}&thinsp;/&thinsp;{quiz.spørgsmål.length}
          </Text>
        )}
      </View>

      {!done ? (
        <>
          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <View style={[
              styles.progressFill,
              { width: `${((current) / quiz.spørgsmål.length) * 100}%` as any, backgroundColor: accentColor },
            ]} />
          </View>

          {/* Question */}
          <Animated.View style={{ transform: [{ translateX: shakeX }], marginTop: 20 }}>
            <Text style={styles.question}>{q.spørgsmål}</Text>
          </Animated.View>

          {/* Options */}
          <View style={styles.options}>
            {q.svar.map((svar, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.option,
                  { backgroundColor: optionBg(idx), borderColor: optionBorder(idx) },
                ]}
                onPress={() => handleAnswer(idx)}
                activeOpacity={0.8}
                disabled={answerState !== 'unanswered'}
              >
                <View style={styles.optionInner}>
                  <View style={[
                    styles.bullet,
                    answerState !== 'unanswered' && (idx === q.korrekt || (idx === selected && answerState === 'wrong'))
                      ? { backgroundColor: 'rgba(255,255,255,0.25)', borderColor: 'rgba(255,255,255,0.4)' }
                      : { borderColor: Colors.border },
                  ]}>
                    <Text style={[
                      styles.bulletText,
                      answerState !== 'unanswered' && (idx === q.korrekt || (idx === selected && answerState === 'wrong'))
                        ? { color: '#fff' }
                        : { color: Colors.textSecondary },
                    ]}>
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={[styles.optionText, { color: optionTextColor(idx) }]}>{svar}</Text>
                </View>

                {answerState !== 'unanswered' && idx === q.korrekt && (
                  <Animated.Text style={[styles.resultIcon, { transform: [{ scale: successS }] }]}>✓</Animated.Text>
                )}
                {answerState === 'wrong' && idx === selected && (
                  <Text style={styles.resultIcon}>✗</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : (
        <Animated.View style={[styles.scoreBox, { opacity: fadeScore }]}>
          <Text style={styles.scoreEmoji}>{scoreEmoji}</Text>
          <Text style={[styles.scoreNum, { color: accentColor }]}>
            {score} / {quiz.spørgsmål.length}
          </Text>
          <Text style={styles.scoreSubLabel}>rigtige svar</Text>
          <Text style={styles.scoreMsg}>{scoreMsg}</Text>
          <View style={styles.scoreBar}>
            <View style={[
              styles.scoreFill,
              { width: `${(score / quiz.spørgsmål.length) * 100}%` as any, backgroundColor: accentColor },
            ]} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  labelBar: { width: 3, height: 14, borderRadius: 1 },
  quizLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 2.5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  progressTrack: {
    height: 2,
    backgroundColor: Colors.border,
    borderRadius: 1,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 1 },

  question: {
    fontFamily: 'Georgia',
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 26,
    marginBottom: 18,
  },

  options: { gap: 9 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    borderWidth: 1.5,
    padding: 14,
  },
  optionInner: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  bullet: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  bulletText: { fontSize: 11, fontWeight: '800' },
  optionText: { fontSize: 14, fontWeight: '500', flex: 1, lineHeight: 20 },
  resultIcon: { fontSize: 16, color: '#fff', fontWeight: '800' },

  scoreBox: { alignItems: 'center', paddingVertical: 12, gap: 6 },
  scoreEmoji: { fontSize: 44, marginBottom: 4 },
  scoreNum: { fontSize: 32, fontWeight: '900', fontFamily: 'Georgia' },
  scoreSubLabel: { fontSize: 12, color: Colors.textSecondary, letterSpacing: 0.5, marginTop: -2 },
  scoreMsg: {
    fontSize: 14, color: Colors.textSecondary, textAlign: 'center',
    lineHeight: 21, marginTop: 8,
  },
  scoreBar: {
    width: '100%', height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2, marginTop: 12,
    overflow: 'hidden',
  },
  scoreFill: { height: '100%', borderRadius: 2 },
});
