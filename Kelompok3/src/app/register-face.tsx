/**
 * register-face.tsx
 * Pendaftaran wajah anggota HIMAFOR dengan verifikasi liveness + ekstraksi embedding wajah.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from '@/components/app-text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { HimaforHeader } from '@/components/himafor-header';
import { FaceCamera } from '@/components/face-camera';
import { useLivenessInference } from '@/services/liveness-inference';
import { apiFetch } from '@/constants/api';
import { getToken } from '@/services/auth.service';

const NAVY = '#101477';
const TEAL = '#39BFB7';
const MUTED = '#7183A2';
const BORDER = '#DCE5F0';
const TARGET_SAMPLES = 20;
const TARGET_EMBEDDINGS = 5;

interface LivenessResult {
  liveProbability: number;
  isLive: boolean;
}

export default function RegisterFaceScreen() {
  const router = useRouter();
  const { state: modelState, error: modelError, predict } = useLivenessInference();

  const [samples, setSamples] = useState<number[]>([]);
  const [embeddings, setEmbeddings] = useState<number[][]>([]);
  const [eyeReady, setEyeReady] = useState(false);
  const [latestEar, setLatestEar] = useState<number | null>(null);
  const [prediction, setPrediction] = useState<LivenessResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const lastSampleAt = useRef(0);
  const lastEmbeddingAt = useRef(0);
  const sampleCount = useRef(0);
  const hadFace = useRef(false);
  const predictionStarted = useRef(false);
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const scanning = !eyeReady || predicting || submitting;
    if (scanning) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.03,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
      );
      anim.start();
      return () => anim.stop();
    }
    pulse.setValue(1);
  }, [eyeReady, predicting, submitting, pulse]);

  const resetCapture = useCallback(() => {
    lastSampleAt.current = 0;
    lastEmbeddingAt.current = 0;
    sampleCount.current = 0;
    hadFace.current = false;
    predictionStarted.current = false;
    setSamples([]);
    setEmbeddings([]);
    setLatestEar(null);
    setPrediction(null);
    setFeedbackError(null);
    setStatusMessage(null);
  }, []);

  useEffect(() => {
    if (
      samples.length !== TARGET_SAMPLES ||
      modelState !== 'ready' ||
      predictionStarted.current
    ) {
      return;
    }

    predictionStarted.current = true;
    let active = true;
    setPredicting(true);
    setFeedbackError(null);

    void predict(samples)
      .then((result) => {
        if (!active) return;
        setPrediction(result);
        if (!result.isLive) {
          setFeedbackError(
            'Wajah belum terdeteksi LIVE. Pastikan wajah asli terlihat jelas dan kedipkan mata, lalu ulangi.',
          );
        } else if (embeddings.length === 0) {
          setFeedbackError(
            'Fitur geometri wajah belum tertangkap jelas. Hadapkan wajah lurus ke kamera lalu ulangi.',
          );
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setFeedbackError(
            err instanceof Error
              ? err.message
              : 'Gagal menjalankan analisis liveness.',
          );
        }
      })
      .finally(() => {
        if (active) setPredicting(false);
      });

    return () => {
      active = false;
    };
  }, [samples, modelState, predict, embeddings.length]);

  const handleEyeAspectRatio = useCallback(
    (value: number | null) => {
      if (prediction || submitting) return;

      if (value === null) {
        setEyeReady(false);
        if (hadFace.current) {
          resetCapture();
        }
        return;
      }

      hadFace.current = true;
      setEyeReady(true);
      const now = Date.now();
      if (
        now - lastSampleAt.current < 79 ||
        sampleCount.current >= TARGET_SAMPLES
      ) {
        return;
      }
      lastSampleAt.current = now;
      sampleCount.current += 1;
      setLatestEar(value);
      setSamples((prev) =>
        prev.length < TARGET_SAMPLES ? [...prev, value] : prev,
      );
    },
    [prediction, submitting, resetCapture],
  );

  const handleFaceEmbedding = useCallback(
  (vector: number[] | null) => {
    if (!vector || submitting) return;
    const now = Date.now();
    if (now - lastEmbeddingAt.current < 220) return;
    lastEmbeddingAt.current = now;

    setEmbeddings((prev) => {
      if (prev.length >= TARGET_EMBEDDINGS) return prev;
      return [...prev, vector];
    });
  },
  [submitting],
);

  const handleSimulateSample = useCallback(() => {
    if (prediction || submitting) return;
    setEyeReady(true);
    setFeedbackError(null);
    setSamples((prev) => {
      if (prev.length >= TARGET_SAMPLES) return prev;
      const nextIdx = prev.length + 1;
      const mockEar = nextIdx % 5 === 0 ? 0.16 : 0.29;
      setLatestEar(mockEar);
      sampleCount.current = nextIdx;
      return [...prev, mockEar];
    });
  }, [prediction, submitting]);

  const handleSaveFaceRegistration = async () => {
    if (!prediction?.isLive || embeddings.length === 0 || submitting) return;
    setSubmitting(true);
    setFeedbackError(null);
    setStatusMessage(null);

    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
      }

      const response = await apiFetch('/face/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          embeddings,
          modelVersion: 'mlkit-contour-128d-v1',
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || 'Gagal menyimpan data biometrik wajah.');
      }

      setStatusMessage(
        `Wajah berhasil didaftarkan (${embeddings.length} sampel vektor tersimpan).`,
      );
      setTimeout(() => {
        router.replace('/beranda' as any);
      }, 900);
    } catch (err: any) {
      setFeedbackError(
        err?.message || 'Gagal menyimpan pendaftaran wajah ke server.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    modelState === 'ready' &&
    Boolean(prediction?.isLive) &&
    embeddings.length > 0 &&
    !predicting &&
    !submitting;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.app}>
        <HimaforHeader />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <SymbolView
                name={{
                  ios: 'chevron.left',
                  android: 'arrow_back',
                  web: 'arrow_back',
                }}
                size={22}
                tintColor={NAVY}
              />
            </Pressable>
            <Text style={styles.pageTitle}>Daftar Wajah</Text>
          </View>

          <Text style={styles.subtitle}>
            Verifikasi keaslian wajah (liveness) dan perekaman profil geometri wajah.
          </Text>

          <View style={styles.ovalWrapper}>
            <Animated.View
              style={[styles.oval, { transform: [{ scale: pulse }] }]}>
              <FaceCamera
                onEyeAspectRatio={handleEyeAspectRatio}
                onFaceEmbedding={handleFaceEmbedding}
                onSimulateSample={handleSimulateSample}
              />
              {(predicting || submitting) && (
                <ActivityIndicator color={TEAL} style={styles.ovalSpinner} />
              )}
            </Animated.View>
          </View>

          <Text style={styles.measurement}>
            {eyeReady
              ? `EAR ${latestEar?.toFixed(3)} · Frame ${samples.length}/${TARGET_SAMPLES} · Vektor ${embeddings.length}/${TARGET_EMBEDDINGS}`
              : 'Mencari wajah dan kontur mata…'}
          </Text>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(samples.length / TARGET_SAMPLES) * 100}%` },
              ]}
            />
          </View>

          <View style={styles.infoCard}>
            <SymbolView
              name={{ ios: 'faceid', android: 'face', web: 'face' }}
              size={20}
              tintColor={NAVY}
            />
            <Text style={styles.infoText}>
              Hadapkan wajah lurus ke kamera dalam bingkai oval dan kedipkan mata secara natural.
            </Text>
          </View>

          <Text style={styles.helper}>
            {modelState === 'loading' && 'Memuat model liveness…'}
            {modelState === 'ready' && 'Model liveness & ekstraksi kontur siap digunakan.'}
            {modelState === 'error' &&
              `Model gagal dimuat: ${modelError ?? 'kesalahan tidak diketahui'}`}
            {modelState === 'unsupported' &&
              (modelError ??
                'Inferensi liveness tidak didukung di platform ini.')}
          </Text>

          {predicting && (
            <Text style={styles.measurement}>Menganalisis urutan EAR…</Text>
          )}

          {prediction && (
            <View style={styles.resultBox}>
              <Text style={styles.measurement}>
                Skor live: {(prediction.liveProbability * 100).toFixed(1)}% ·
                Status: {prediction.isLive ? 'LIVE (Lolos)' : 'SPOOF / Belum Lolos'}
              </Text>
            </View>
          )}

          {feedbackError ? (
            <Text style={styles.errorText}>{feedbackError}</Text>
          ) : null}

          {statusMessage ? (
            <Text style={styles.successText}>{statusMessage}</Text>
          ) : null}

          <Pressable
            onPress={resetCapture}
            disabled={submitting}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.resetLinkWrap,
              pressed && { opacity: 0.7 },
            ]}>
            <Text style={styles.resetLinkText}>Ulangi Pindai Wajah</Text>
          </Pressable>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={handleSaveFaceRegistration}
            disabled={!canSubmit}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryBtn,
              !canSubmit && styles.btnDisabled,
              pressed && canSubmit && { opacity: 0.85 },
            ]}>
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Simpan</Text>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, alignItems: 'center', backgroundColor: '#FFFFFF' },
  app: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
  },
  pageTitle: { fontSize: 26, fontWeight: '800', color: NAVY },
  subtitle: { fontSize: 13, color: MUTED, marginBottom: 20, lineHeight: 18 },
  ovalWrapper: { alignItems: 'center', marginBottom: 18 },
  oval: {
    width: 220,
    height: 270,
    borderRadius: 110,
    borderWidth: 2.5,
    borderColor: NAVY,
    borderStyle: 'dashed',
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ovalSpinner: { position: 'absolute', bottom: 18 },
  measurement: {
    marginBottom: 8,
    color: NAVY,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: BORDER,
    marginBottom: 16,
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: TEAL },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    fontWeight: '600',
    color: NAVY,
    flex: 1,
    lineHeight: 18,
  },
  helper: {
    fontSize: 12,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 12,
  },
  resultBox: {
    backgroundColor: '#F4F7FC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 18,
  },
  successText: {
    color: '#0F766E',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  resetLinkWrap: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginTop: 4,
  },
  resetLinkText: {
    color: NAVY,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  primaryBtn: {
    backgroundColor: NAVY,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  btnDisabled: { opacity: 0.45 },
});