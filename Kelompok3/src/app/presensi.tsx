/**
 * presensi.tsx
 * Flow 3 langkah: Sesi Valid → Liveness → Cocokkan Wajah & Simpan Kehadiran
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { HimaforHeader } from '@/components/himafor-header';
import { FaceCamera } from '@/components/face-camera';
import { useLivenessInference } from '@/services/liveness-inference';
import { apiFetch } from '@/constants/api';
import { getMember, getToken } from '@/services/auth.service';
import { getAttendanceStatus } from '@/utils/attendence-status';

const NAVY = '#101477';
const TEAL = '#39BFB7';
const MUTED = '#7183A2';
const BORDER = '#DCE5F0';

type StepKey = 'sesi' | 'liveness' | 'cocokkan';

const STEPS: { key: StepKey; label: string }[] = [
  { key: 'sesi', label: 'Sesi valid' },
  { key: 'liveness', label: 'Liveness' },
  { key: 'cocokkan', label: 'Cocokkan wajah' },
];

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
            <View
              style={[
                stepStyles.chip,
                state === 'active' && stepStyles.chipActive,
                state === 'done' && stepStyles.chipDone,
                state === 'pending' && stepStyles.chipPending,
              ]}>
              {state === 'done' ? (
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={11}
                  tintColor="#FFFFFF"
                />
              ) : null}
              <Text
                style={[
                  stepStyles.chipText,
                  state === 'active' && stepStyles.chipTextActive,
                  state === 'done' && stepStyles.chipTextDone,
                  state === 'pending' && stepStyles.chipTextPending,
                ]}>
                {step.label}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View
                style={[
                  stepStyles.connector,
                  i < idx && stepStyles.connectorDone,
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

const stepStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  chipWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
  },
  chipActive: { backgroundColor: NAVY, borderColor: NAVY },
  chipDone: { backgroundColor: TEAL, borderColor: TEAL },
  chipPending: { backgroundColor: '#FFF', borderColor: BORDER },
  chipText: { fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#FFF' },
  chipTextDone: { color: '#FFF' },
  chipTextPending: { color: MUTED },
  connector: { flex: 1, height: 2, backgroundColor: BORDER, marginHorizontal: 4 },
  connectorDone: { backgroundColor: TEAL },
});

const ignoreEyeMeasurement = () => {};
const ignoreSimulateSample = () => {};

function CameraOval({
  scanning,
  onEyeAspectRatio = ignoreEyeMeasurement,
  onSimulateSample = ignoreSimulateSample,
  onFaceEmbedding,
}: {
  scanning: boolean;
  onEyeAspectRatio?: (value: number | null) => void;
  onSimulateSample?: () => void;
  onFaceEmbedding?: (vector: number[] | null) => void;
}) {
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (scanning) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.04,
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
  }, [scanning, pulse]);

  return (
    <View style={ovalStyles.wrapper}>
      <Animated.View
        style={[ovalStyles.oval, { transform: [{ scale: pulse }] }]}>
        <FaceCamera
          onEyeAspectRatio={onEyeAspectRatio}
          onSimulateSample={onSimulateSample}
          onFaceEmbedding={onFaceEmbedding}
        />
        {scanning && (
          <ActivityIndicator color={TEAL} style={ovalStyles.indicator} />
        )}
      </Animated.View>
    </View>
  );
}

const ovalStyles = StyleSheet.create({
  wrapper: { alignItems: 'center', marginBottom: 20 },
  oval: {
    width: 230,
    height: 280,
    borderRadius: 115,
    borderWidth: 2.5,
    borderColor: NAVY,
    borderStyle: 'dashed',
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  indicator: { position: 'absolute', bottom: 20 },
});

function StepSesi({
  eventId,
  onDone,
  onInvalid,
}: {
  eventId?: string;
  onDone: () => void;
  onInvalid: (reason: string) => void;
}) {
  useEffect(() => {
    let active = true;
    const validateSession = async () => {
      if (!eventId) {
        onInvalid('ID kegiatan tidak ditemukan. Kembali ke beranda dan pilih kegiatan.');
        return;
      }

      try {
        const res = await apiFetch(`/attendance/session/${eventId}`);
        const payload = await res.json();
        if (!active) return;

        if (!res.ok || !payload?.success) {
          onInvalid(payload?.message || 'Gagal memeriksa sesi presensi.');
          return;
        }

        if (!payload.session || payload.session.status !== 'dibuka') {
          onInvalid('Sesi presensi belum dibuka oleh admin.');
          return;
        }

        // Cek apakah user sudah pernah presensi pada kegiatan ini
        const token = await getToken();
        if (token) {
          const histRes = await apiFetch('/attendance/my-history', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const histPayload = await histRes.json().catch(() => ({}));
          if (!active) return;
          if (histRes.ok && Array.isArray(histPayload?.data)) {
            const alreadyDone = histPayload.data.some(
              (item: any) =>
                (item.status === 'Hadir' || item.status === 'Terlambat') &&
                String(item.eventId?.id || '') === String(eventId),
            );
            if (alreadyDone) {
              onInvalid('Anda sudah melakukan presensi pada kegiatan ini.');
              return;
            }
          }
        }

        setTimeout(() => {
          if (active) onDone();
        }, 700);
      } catch {
        if (active) {
          onInvalid('Tidak dapat terhubung ke server untuk validasi sesi.');
        }
      }
    };

    void validateSession();
    return () => {
      active = false;
    };
  }, [eventId, onDone, onInvalid]);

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

function StepLiveness({ onDone }: { onDone: () => void }) {
  const { state: modelState, error: modelError, predict } = useLivenessInference();
  const [samples, setSamples] = useState<number[]>([]);
  const [eyeReady, setEyeReady] = useState(false);
  const [latestEar, setLatestEar] = useState<number | null>(null);
  const [prediction, setPrediction] = useState<{
    liveProbability: number;
    isLive: boolean;
  } | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);
  const lastSampleAt = useRef(0);
  const sampleCount = useRef(0);
  const hadFace = useRef(false);
  const predictionStarted = useRef(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const TARGET = 20;

  const resetLiveness = useCallback(() => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    hadFace.current = false;
    lastSampleAt.current = 0;
    sampleCount.current = 0;
    predictionStarted.current = false;
    setSamples([]);
    setLatestEar(null);
    setPrediction(null);
    setPredictionError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) {
        clearTimeout(advanceTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      samples.length !== TARGET ||
      modelState !== 'ready' ||
      predictionStarted.current
    ) {
      return;
    }

    predictionStarted.current = true;
    let active = true;
    setPredicting(true);
    setPredictionError(null);

    void predict(samples)
      .then((result) => {
        if (!active) return;
        setPrediction(result);
        if (result.isLive) {
          advanceTimer.current = setTimeout(() => {
            if (active) onDone();
          }, 500);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setPredictionError(
            error instanceof Error ? error.message : 'Prediksi liveness gagal.',
          );
        }
      })
      .finally(() => {
        if (active) setPredicting(false);
      });

    return () => {
      active = false;
    };
  }, [samples, modelState, predict, onDone]);

  const handleEyeAspectRatio = useCallback(
    (value: number | null) => {
      if (prediction?.isLive || predictionStarted.current) return;

      if (value === null) {
        setEyeReady(false);
        if (hadFace.current) {
          resetLiveness();
        }
        return;
      }

      hadFace.current = true;
      setEyeReady(true);
      const now = Date.now();
      if (now - lastSampleAt.current < 79 || sampleCount.current >= TARGET) {
        return;
      }
      lastSampleAt.current = now;
      sampleCount.current += 1;
      setLatestEar(value);
      setSamples((current) =>
        current.length < TARGET ? [...current, value] : current,
      );
    },
    [prediction?.isLive, resetLiveness],
  );

  const handleSimulateSample = useCallback(() => {
    if (prediction?.isLive || predicting || predictionStarted.current) return;
    setEyeReady(true);
    setPredictionError(null);
    setSamples((current) => {
      if (current.length >= TARGET) return current;
      const nextIdx = current.length + 1;
      const mockEar = nextIdx % 5 === 0 ? 0.16 : 0.29;
      setLatestEar(mockEar);
      sampleCount.current = nextIdx;
      return [...current, mockEar];
    });
  }, [prediction?.isLive, predicting]);

  return (
    <View style={innerStyles.flex}>
      <CameraOval
        scanning={!eyeReady || predicting}
        onEyeAspectRatio={handleEyeAspectRatio}
        onSimulateSample={handleSimulateSample}
      />

      <Text style={innerStyles.measurement}>
        {eyeReady
          ? `EAR ${latestEar?.toFixed(3)} · ${samples.length}/${TARGET} frame`
          : 'Mencari wajah dan kontur mata…'}
      </Text>
      <View style={innerStyles.progressTrack}>
        <View
          style={[
            innerStyles.progressFill,
            { width: `${(samples.length / TARGET) * 100}%` },
          ]}
        />
      </View>

      <View style={innerStyles.instrCard}>
        <SymbolView
          name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
          size={20}
          tintColor={NAVY}
        />
        <Text style={innerStyles.instrText}>
          Arahkan wajah ke kamera dan kedipkan mata
        </Text>
      </View>

      <Text style={innerStyles.helper}>
        {modelState === 'loading' && 'Memuat model liveness…'}
        {modelState === 'ready' && 'Model TFLite siap untuk verifikasi liveness.'}
        {modelState === 'error' &&
          `Model gagal dimuat: ${modelError ?? 'kesalahan tidak diketahui'}`}
        {modelState === 'unsupported' &&
          (modelError ?? 'Inferensi tidak tersedia pada platform ini.')}
      </Text>

      {predicting && (
        <Text style={innerStyles.measurement}>Menganalisis urutan EAR…</Text>
      )}
      {predictionError && (
        <Text style={innerStyles.helper}>Prediksi gagal: {predictionError}</Text>
      )}

      {prediction && (
        <View>
          <Text style={innerStyles.measurement}>
            Skor live: {(prediction.liveProbability * 100).toFixed(1)}% · Status:{' '}
            {prediction.isLive ? 'LIVE (Melanjutkan…)' : 'SPOOF / Belum Lolos'}
          </Text>
          {!prediction.isLive && (
            <Pressable
              onPress={resetLiveness}
              accessibilityRole="button"
              style={[innerStyles.simBtn, innerStyles.simBtnPrimary]}>
              <Text style={[innerStyles.simBtnText, { color: '#FFF' }]}>
                Ulangi analisis
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

function StepCocokkan({
  eventId,
  eventDate,
  eventTime,
  onSuccess,
  onFail,
}: {
  eventId?: string;
  eventDate?: string;
  eventTime?: string;
  onSuccess: (status: 'hadir' | 'terlambat') => void;
  onFail: (reason?: string) => void;
}) {
  const [matching, setMatching] = useState(false);
  const [capturedEmbeddings, setCapturedEmbeddings] = useState<number[][]>([]);
  const [statusNote, setStatusNote] = useState(
    'Hadapkan wajah lurus ke kamera untuk pencocokan…',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const lastCaptureAt = useRef(0);
  const submittedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleCaptureEmbedding = useCallback(
    (vector: number[] | null) => {
      if (!vector || matching || submittedRef.current || !isMountedRef.current) return;
      const now = Date.now();
      if (now - lastCaptureAt.current < 220) return;
      lastCaptureAt.current = now;

      setCapturedEmbeddings((prev) => {
        if (prev.length >= 3) return prev;
        return [...prev, vector];
      });
    },
    [matching],
  );

  const runMatching = useCallback(
    async (probeEmbeddings: number[][]) => {
      if (matching || probeEmbeddings.length === 0) return;
      setMatching(true);
      setErrorMessage(null);
      setStatusNote('Mencocokkan wajah dengan data terdaftar…');

      try {
        const [member, token] = await Promise.all([getMember(), getToken()]);
        if (!isMountedRef.current) return;

        if (!member?.id || !token || !eventId) {
          setMatching(false);
          onFail('Sesi login atau data kegiatan tidak valid.');
          return;
        }

        // 1. Verifikasi kecocokan wajah ke backend (POST /face/verify)
        const verifyRes = await apiFetch('/face/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ embeddings: probeEmbeddings }),
        });

        const verifyPayload = await verifyRes.json().catch(() => ({}));
        if (!isMountedRef.current) return;

        if (!verifyRes.ok || !verifyPayload?.matched) {
          setMatching(false);
          onFail(
            `[POST /face/verify -> ${verifyRes.status}] ${
              verifyPayload?.message ||
              'Wajah tidak cocok dengan data yang terdaftar.'
            }`,
          );
          return;
        }

        // 2. Hitung status keterlambatan (> 15 menit dari jam mulai = 'terlambat')
        const statusPresensi =
          eventDate && eventTime
            ? getAttendanceStatus(eventDate, eventTime)
            : 'hadir';


        // 3. Wajah cocok -> Catat kehadiran (POST /attendance/submit)
        console.log('=== CEK KIRIM PRESENSI ===', {
          eventDate,
          eventTime,
          statusPresensi,
        });
        setStatusNote('Wajah cocok! Mencatat kehadiran…');
        const attendanceRes = await apiFetch('/attendance/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            eventId,
            memberId: member.id,
            status: statusPresensi,
          }),
        });

        const attendancePayload = await attendanceRes.json().catch(() => ({}));
        if (!isMountedRef.current) return;

        if (attendanceRes.ok && attendancePayload?.success) {
          setMatching(false);
          onSuccess(statusPresensi);
          return;
        }

        if (
          attendanceRes.status === 409 &&
          String(attendancePayload?.message || '')
            .toLowerCase()
            .includes('sudah tercatat hadir')
        ) {
          setMatching(false);
          onFail('Anda sudah melakukan presensi pada kegiatan ini.');
          return;
        }

        setMatching(false);
        onFail(
          `[POST /attendance/submit -> ${attendanceRes.status}] ${
            attendancePayload?.message || 'Gagal mencatat presensi.'
          }`,
        );
      } catch {
        if (!isMountedRef.current) return;
        setMatching(false);
        setErrorMessage('Gagal terhubung ke server.');
        setStatusNote('Terjadi gangguan jaringan. Tekan tombol untuk mengulang.');
      }
    },
    [eventId, eventDate, eventTime, matching, onFail, onSuccess],
  );

  useEffect(() => {
    if (capturedEmbeddings.length >= 3 && !submittedRef.current) {
      submittedRef.current = true;
      void runMatching(capturedEmbeddings);
    }
  }, [capturedEmbeddings, runMatching]);

  return (
    <View style={innerStyles.flex}>
      <CameraOval
        scanning={matching || capturedEmbeddings.length < 3}
        onFaceEmbedding={handleCaptureEmbedding}
      />

      <Text style={innerStyles.measurement}>
        Sampel wajah tertangkap: {capturedEmbeddings.length}/3
      </Text>

      <View style={innerStyles.instrCard}>
        <SymbolView
          name={{
            ios: 'person.fill.viewfinder',
            android: 'face_retouching_natural',
            web: 'face_retouching_natural',
          }}
          size={20}
          tintColor={NAVY}
        />
        <Text style={innerStyles.instrText}>{statusNote}</Text>
      </View>

      {errorMessage ? (
        <Text style={innerStyles.errorText}>{errorMessage}</Text>
      ) : (
        <Text style={innerStyles.helper}>
          Pastikan pencahayaan cukup dan wajah terlihat jelas.
        </Text>
      )}

      <Pressable
        onPress={() => {
          submittedRef.current = false;
          setCapturedEmbeddings([]);
          setErrorMessage(null);
          setStatusNote('Memindai ulang wajah…');
        }}
        disabled={matching}
        accessibilityRole="button"
        style={({ pressed }) => [
          innerStyles.simBtn,
          innerStyles.simBtnPrimary,
          (pressed || matching) && { opacity: 0.75 },
        ]}>
        {matching ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={[innerStyles.simBtnText, { color: '#FFF' }]}>
            Ulangi Pencocokan Wajah
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const innerStyles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
  },
  statusText: { fontSize: 14, color: MUTED },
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
  instrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  instrText: { fontSize: 14, fontWeight: '600', color: NAVY, flex: 1 },
  helper: {
    fontSize: 12,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  simBtn: {
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  simBtnPrimary: { backgroundColor: NAVY, borderColor: NAVY },
  simBtnText: { fontSize: 14, fontWeight: '700', color: NAVY },
});

export default function PresensiScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    eventId?: string;
    id?: string;
    eventName?: string;
    title?: string;
    date?: string;
    time?: string;
  }>();

  const [resolvedEventId, setResolvedEventId] = useState<string | undefined>(
    params.eventId || params.id,
  );
  const [resolvedEventName, setResolvedEventName] = useState<string>(
    params.eventName || params.title || 'Memuat kegiatan…',
  );
  const [resolvedEventDate, setResolvedEventDate] = useState<string | undefined>(
    params.date,
  );
  const [resolvedEventTime, setResolvedEventTime] = useState<string | undefined>(
    params.time,
  );
  const [resolvingActivity, setResolvingActivity] = useState<boolean>(
    !(params.eventId || params.id),
  );

  const [step, setStep] = useState<StepKey>('sesi');
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    const paramId = params.eventId || params.id;
    if (paramId) {
      setResolvedEventId(paramId);
      setResolvedEventName(params.eventName || params.title || 'Kegiatan HIMAFOR');
      if (params.date) setResolvedEventDate(params.date);
      if (params.time) setResolvedEventTime(params.time);
      setResolvingActivity(false);
      return;
    }

    let active = true;
    const fetchOpenActivity = async () => {
      try {
        const res = await apiFetch('/activities');
        const payload = await res.json();
        if (!active) return;

        const list = Array.isArray(payload?.data) ? payload.data : [];
        const openActivity = list.find((act: any) => act.status === 'dibuka');
        if (openActivity?.id) {
          setResolvedEventId(String(openActivity.id));
          setResolvedEventName(openActivity.nama || 'Kegiatan HIMAFOR');
          setResolvedEventDate(openActivity.tanggal);
          setResolvedEventTime(openActivity.jam);
        } else {
          setSessionError('Tidak ada kegiatan dengan sesi presensi yang sedang dibuka.');
        }
      } catch {
        if (active) {
          setSessionError('Gagal memuat daftar kegiatan aktif dari server.');
        }
      } finally {
        if (active) setResolvingActivity(false);
      }
    };

    void fetchOpenActivity();
    return () => {
      active = false;
    };
  }, [params.eventId, params.id, params.eventName, params.title, params.date, params.time]);

  const goNext = useCallback((from: StepKey) => {
    if (from === 'sesi') setStep('liveness');
    if (from === 'liveness') setStep('cocokkan');
  }, []);

  const handleSuccess = useCallback(
    (status: 'hadir' | 'terlambat') =>
      router.replace({
        pathname: '/presensi-tercatat' as any,
        params: {
          eventId: resolvedEventId || '',
          eventName: resolvedEventName,
          status,
        },
      }),
    [router, resolvedEventId, resolvedEventName],
  );

  const handleFail = useCallback(
    (reason?: string) =>
      router.replace({
        pathname: '/presensi-ditolak' as any,
        params: {
          reason: reason || 'Verifikasi wajah tidak cocok.',
          eventId: resolvedEventId || '',
          eventName: resolvedEventName,
        },
      }),
    [router, resolvedEventId, resolvedEventName],
  );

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
            <Text style={styles.pageTitle}>Presensi</Text>
          </View>

          <Text style={styles.sessionName}>{resolvedEventName}</Text>

          <StepIndicator current={step} />

          {resolvingActivity ? (
            <View style={innerStyles.center}>
              <ActivityIndicator color={NAVY} />
              <Text style={[innerStyles.statusText, { marginTop: 10 }]}>
                Mencari sesi kegiatan aktif…
              </Text>
            </View>
          ) : sessionError ? (
            <View style={styles.sessionErrorCard}>
              <Text style={styles.sessionErrorText}>{sessionError}</Text>
            </View>
          ) : (
            <>
              {step === 'sesi' && (
                <StepSesi
                  eventId={resolvedEventId}
                  onDone={() => goNext('sesi')}
                  onInvalid={(reason) => setSessionError(reason)}
                />
              )}
              {step === 'liveness' && (
                <StepLiveness onDone={() => goNext('liveness')} />
              )}
              {step === 'cocokkan' && (
                <StepCocokkan
                  eventId={resolvedEventId}
                  eventDate={resolvedEventDate}
                  eventTime={resolvedEventTime}
                  onSuccess={handleSuccess}
                  onFail={handleFail}
                />
              )}
            </>
          )}
        </ScrollView>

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

const styles = StyleSheet.create({
  safeArea: { flex: 1, alignItems: 'center', backgroundColor: '#FFFFFF' },
  app: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
  },
  pageTitle: { fontSize: 27, fontWeight: '800', color: NAVY },
  sessionName: { fontSize: 13, color: MUTED, marginBottom: 20 },
  sessionErrorCard: {
    borderWidth: 1.5,
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  sessionErrorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: { paddingHorizontal: 20, paddingBottom: 28, paddingTop: 8 },
  batalBtn: {
    backgroundColor: NAVY,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  batalText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});