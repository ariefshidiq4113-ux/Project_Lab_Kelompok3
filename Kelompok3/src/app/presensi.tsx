/**
 * presensi.tsx
 * Flow 3 langkah: Sesi Valid → Liveness → Cocokkan Wajah
 * Masing-masing step memiliki UI & logika berbeda.
 * Pratinjau kamera depan sudah nyata; deteksi kedip dan pencocokan wajah
 * masih berupa simulasi dan belum boleh dipakai mencatat presensi produksi.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { HimaforHeader } from '@/components/himafor-header';
import { FaceCamera } from '@/components/face-camera';
import { useLivenessInference } from '@/services/liveness-inference';

// ─── Constants ────────────────────────────────────────────────────────────────
const NAVY   = '#101477';
const TEAL   = '#39BFB7';
const MUTED  = '#7183A2';
const BORDER = '#DCE5F0';

// ─── Step definitions ─────────────────────────────────────────────────────────
type StepKey = 'sesi' | 'liveness' | 'cocokkan';

const STEPS: { key: StepKey; label: string }[] = [
  { key: 'sesi',     label: 'Sesi valid'    },
  { key: 'liveness', label: 'Liveness'      },
  { key: 'cocokkan', label: 'Cocokkan wajah'},
];

// ─── Step Indicator ───────────────────────────────────────────────────────────
type StepState = 'pending' | 'active' | 'done';

function StepIndicator({ current }: { current: StepKey }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <View style={stepStyles.row}>
      {STEPS.map((step, i) => {
        const state: StepState =
          i < idx ? 'done' : i === idx ? 'active' : 'pending';
        return (
          <View key={step.key} style={stepStyles.chipWrap}>
            <View style={[
              stepStyles.chip,
              state === 'active'  && stepStyles.chipActive,
              state === 'done'    && stepStyles.chipDone,
              state === 'pending' && stepStyles.chipPending,
            ]}>
              {state === 'done' ? (
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={11}
                  tintColor="#FFFFFF"
                />
              ) : null}
              <Text style={[
                stepStyles.chipText,
                state === 'active'  && stepStyles.chipTextActive,
                state === 'done'    && stepStyles.chipTextDone,
                state === 'pending' && stepStyles.chipTextPending,
              ]}>
                {step.label}
              </Text>
            </View>
            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <View style={[stepStyles.connector, i < idx && stepStyles.connectorDone]} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const stepStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  chipWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1.5,
  },
  chipActive:  { backgroundColor: NAVY,  borderColor: NAVY  },
  chipDone:    { backgroundColor: TEAL,  borderColor: TEAL  },
  chipPending: { backgroundColor: '#FFF',borderColor: BORDER },
  chipText: { fontSize: 12, fontWeight: '600' },
  chipTextActive:  { color: '#FFF'  },
  chipTextDone:    { color: '#FFF'  },
  chipTextPending: { color: MUTED   },
  connector: { flex: 1, height: 2, backgroundColor: BORDER, marginHorizontal: 4 },
  connectorDone: { backgroundColor: TEAL },
});

// ─── Camera Oval ─────────────────────────────────────────────────────────────
const ignoreEyeMeasurement = () => {};

function CameraOval({
  scanning,
  onEyeAspectRatio = ignoreEyeMeasurement,
}: {
  scanning: boolean;
  onEyeAspectRatio?: (value: number | null) => void;
}) {
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (scanning) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.04, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1,    duration: 700, useNativeDriver: true }),
        ])
      );
      anim.start();
      return () => anim.stop();
    }
    pulse.setValue(1);
  }, [scanning, pulse]);

  return (
    <View style={ovalStyles.wrapper}>
      <Animated.View style={[ovalStyles.oval, { transform: [{ scale: pulse }] }]}>
        <FaceCamera onEyeAspectRatio={onEyeAspectRatio} />
        {scanning && <ActivityIndicator color={TEAL} style={ovalStyles.indicator} />}
      </Animated.View>
    </View>
  );
}

const ovalStyles = StyleSheet.create({
  wrapper: { alignItems: 'center', marginBottom: 24 },
  oval: {
    width: 230, height: 280, borderRadius: 115,
    borderWidth: 2.5, borderColor: NAVY, borderStyle: 'dashed',
    backgroundColor: '#EEF2FF',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  label: { fontSize: 14, color: MUTED },
  indicator: { position: 'absolute', bottom: 20 },
});

// ─── STEP VIEWS ───────────────────────────────────────────────────────────────

/** Step 1: validasi sesi otomatis */
function StepSesi({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    // Simulasi pengecekan sesi — ganti dengan API call nyata
    const t = setTimeout(onDone, 1500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <View style={innerStyles.center}>
      <CameraOval scanning />
      <View style={innerStyles.statusBox}>
        <ActivityIndicator color={NAVY} />
        <Text style={innerStyles.statusText}>Memvalidasi sesi presensi…</Text>
      </View>
    </View>
  );
}

/** Step 2: deteksi liveness (kedip mata) */
function StepLiveness() {
  const { state: modelState, error: modelError, predict } = useLivenessInference();
  const [samples, setSamples] = useState<number[]>([]);
  const [eyeReady, setEyeReady] = useState(false);
  const [latestEar, setLatestEar] = useState<number | null>(null);
  const [prediction, setPrediction] = useState<{ liveProbability: number; isLive: boolean } | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);
  const lastSampleAt = useRef(0);
  const sampleCount = useRef(0);
  const hadFace = useRef(false);
  const predictionStarted = useRef(false);
  const TARGET = 20;

  useEffect(() => {
    if (samples.length !== TARGET || modelState !== 'ready' || predictionStarted.current) return;
    predictionStarted.current = true;
    let active = true;
    setPredicting(true);
    setPredictionError(null);
    void predict(samples)
      .then((result) => {
        if (active) setPrediction(result);
      })
      .catch((error: unknown) => {
        if (active) setPredictionError(error instanceof Error ? error.message : 'Prediksi liveness gagal.');
      })
      .finally(() => {
        if (active) setPredicting(false);
      });
    return () => { active = false; };
  }, [samples, modelState, predict]);

  const handleEyeAspectRatio = useCallback((value: number | null) => {
    if (value === null) {
      setEyeReady(false);
      if (hadFace.current) {
        hadFace.current = false;
        lastSampleAt.current = 0;
        sampleCount.current = 0;
        predictionStarted.current = false;
        setSamples([]);
        setLatestEar(null);
        setPrediction(null);
        setPredictionError(null);
      }
      return;
    }

    hadFace.current = true;
    setEyeReady(true);
    const now = Date.now();
    // 20 sampel selama sekitar 1,5 detik agar sesuai jendela training.
    if (now - lastSampleAt.current < 79 || sampleCount.current >= TARGET) return;
    lastSampleAt.current = now;
    sampleCount.current += 1;
    setLatestEar(value);
    setSamples((current) => current.length < TARGET ? [...current, value] : current);
  }, []);

  return (
    <View style={innerStyles.flex}>
      <CameraOval scanning={!eyeReady} onEyeAspectRatio={handleEyeAspectRatio} />

      <Text style={innerStyles.measurement}>
        {eyeReady ? `EAR ${latestEar?.toFixed(3)} · ${samples.length}/${TARGET} frame` : 'Mencari wajah dan kontur mata…'}
      </Text>
      <View style={innerStyles.progressTrack}>
        <View style={[innerStyles.progressFill, { width: `${(samples.length / TARGET) * 100}%` }]} />
      </View>

      {/* Instruction card */}
      <View style={innerStyles.instrCard}>
        <SymbolView
          name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
          size={20} tintColor={NAVY}
        />
        <Text style={innerStyles.instrText}>Arahkan wajah ke kamera</Text>
      </View>
      <Text style={innerStyles.helper}>
        {modelState === 'loading' && 'Memuat model liveness…'}
        {modelState === 'ready' && 'Model TFLite siap untuk demonstrasi inferensi.'}
        {modelState === 'error' && `Model gagal dimuat: ${modelError ?? 'kesalahan tidak diketahui'}`}
        {modelState === 'unsupported' && (modelError ?? 'Inferensi tidak tersedia pada platform ini.')}
      </Text>
      {predicting && <Text style={innerStyles.measurement}>Menganalisis urutan EAR…</Text>}
      {predictionError && <Text style={innerStyles.helper}>Prediksi gagal: {predictionError}</Text>}
      {prediction && (
        <View>
          <Text style={innerStyles.measurement}>
            Skor live: {(prediction.liveProbability * 100).toFixed(1)}% · model: {prediction.isLive ? 'LIVE' : 'SPOOF'}
          </Text>
          <Text style={innerStyles.helper}>
            Hasil ini untuk demonstrasi model. Belum digunakan untuk meloloskan presensi karena uji dataset masih menunjukkan banyak penolakan wajah live.
          </Text>
          <Pressable
            onPress={() => {
              lastSampleAt.current = 0;
              sampleCount.current = 0;
              predictionStarted.current = false;
              hadFace.current = false;
              setSamples([]);
              setPrediction(null);
              setPredictionError(null);
            }}
            accessibilityRole="button"
            style={[innerStyles.simBtn, innerStyles.simBtnPrimary]}>
            <Text style={[innerStyles.simBtnText, { color: '#FFF' }]}>Ulangi analisis</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

/** Step 3: pencocokan wajah */
function StepCocokkan({ onSuccess, onFail }: { onSuccess: () => void; onFail: () => void }) {
  const [matching, setMatching] = useState(false);

  const handleCocokkan = () => {
    setMatching(true);
    // Simulasi pencocokan 2 detik — ganti dengan API face-matching nyata
    setTimeout(() => {
      setMatching(false);
      onSuccess(); // ganti onFail() untuk simulasi kegagalan
    }, 2000);
  };

  return (
    <View style={innerStyles.flex}>
      <CameraOval scanning={matching} />

      <View style={innerStyles.instrCard}>
        <SymbolView
          name={{ ios: 'person.fill.viewfinder', android: 'face_retouching_natural', web: 'face_retouching_natural' }}
          size={20} tintColor={NAVY}
        />
        <Text style={innerStyles.instrText}>Posisikan wajah di dalam bingkai</Text>
      </View>
      <Text style={innerStyles.helper}>
        Pastikan pencahayaan cukup dan wajah terlihat jelas.
      </Text>

      <Pressable
        onPress={handleCocokkan}
        disabled={matching}
        accessibilityRole="button"
        style={({ pressed }) => [
          innerStyles.simBtn,
          innerStyles.simBtnPrimary,
          (pressed || matching) && { opacity: 0.75 },
        ]}>
        {matching
          ? <ActivityIndicator color="#FFF" />
          : <Text style={[innerStyles.simBtnText, { color: '#FFF' }]}>Cocokkan wajah</Text>}
      </Pressable>
    </View>
  );
}

const innerStyles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  statusBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 },
  statusText: { fontSize: 14, color: MUTED },
  measurement: { marginBottom: 8, color: NAVY, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  progressTrack: { height: 7, borderRadius: 4, overflow: 'hidden', backgroundColor: BORDER, marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: TEAL },
  instrCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: NAVY, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12,
  },
  instrText: { fontSize: 14, fontWeight: '600', color: NAVY, flex: 1 },
  helper: { fontSize: 12, color: MUTED, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  simBtn: {
    borderWidth: 1.5, borderColor: NAVY, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginBottom: 10,
  },
  simBtnPrimary: { backgroundColor: NAVY, borderColor: NAVY },
  simBtnText: { fontSize: 14, fontWeight: '700', color: NAVY },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function PresensiScreen() {
  const router = useRouter();
  const [step, setStep] = useState<StepKey>('sesi');

  const goNext = (from: StepKey) => {
    if (from === 'sesi')     setStep('liveness');
    if (from === 'liveness') setStep('cocokkan');
  };

  const handleSuccess = () => router.replace('/presensi-tercatat' as any);
  const handleFail    = () => router.replace('/presensi-ditolak'  as any);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.app}>
        <HimaforHeader />

        <View style={styles.content}>
          {/* Title row */}
          <View style={styles.titleRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={22} tintColor={NAVY}
              />
            </Pressable>
            <Text style={styles.pageTitle}>Presensi</Text>
          </View>

          {/* Session name */}
          <Text style={styles.sessionName}>Rapat Pengurus HIMAFOR</Text>

          {/* Step indicator */}
          <StepIndicator current={step} />

          {/* Step content */}
          {step === 'sesi' && (
            <StepSesi onDone={() => goNext('sesi')} />
          )}
          {step === 'liveness' && (
            <StepLiveness />
          )}
          {step === 'cocokkan' && (
            <StepCocokkan
              onSuccess={handleSuccess}
              onFail={handleFail}
            />
          )}
        </View>

        {/* Footer batal */}
        <View style={styles.footer}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Batal presensi"
            style={({ pressed }) => [styles.batalBtn, pressed && { opacity: 0.8 }]}>
            <Text style={styles.batalText}>Batal</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, alignItems: 'center', backgroundColor: '#FFFFFF' },
  app: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: '#FFFFFF' },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  pageTitle: { fontSize: 27, fontWeight: '800', color: NAVY },
  sessionName: { fontSize: 13, color: MUTED, marginBottom: 20 },
  footer: { paddingHorizontal: 20, paddingBottom: 28, paddingTop: 8 },
  batalBtn: { backgroundColor: NAVY, borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  batalText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
