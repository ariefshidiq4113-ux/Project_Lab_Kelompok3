import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { Camera as FaceDetectorCamera, type Face } from 'react-native-vision-camera-face-detector';
import { eyeAspectRatio } from '@/utils/eye-aspect-ratio';
import type { FaceCameraProps } from './face-camera';

type Point2D = { x: number; y: number };

function centroid(points?: Point2D[]): Point2D | null {
  if (!points || points.length === 0) return null;
  let sx = 0;
  let sy = 0;
  let count = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    if (p && typeof p.x === 'number' && typeof p.y === 'number') {
      sx += p.x;
      sy += p.y;
      count += 1;
    }
  }
  return count > 0 ? { x: sx / count, y: sy / count } : null;
}

/**
 * Mengekstrak vektor geometri wajah 128 dimensi dengan mengakses properti
 * JSI HostObject contours secara eksplisit serta menambahkan rasio biometrik struktural.
 */
function extractNormalizedContourEmbedding(face: Face): number[] | null {
  const c = face.contours as
    | {
        LEFT_EYE?: Point2D[];
        RIGHT_EYE?: Point2D[];
        FACE?: Point2D[];
        LEFT_EYEBROW_TOP?: Point2D[];
        RIGHT_EYEBROW_TOP?: Point2D[];
        NOSE_BRIDGE?: Point2D[];
        NOSE_BOTTOM?: Point2D[];
        UPPER_LIP_TOP?: Point2D[];
        LOWER_LIP_BOTTOM?: Point2D[];
      }
    | undefined;

  if (!c) return null;

  const leftEyeCenter = centroid(c.LEFT_EYE);
  const rightEyeCenter = centroid(c.RIGHT_EYE);
  if (!leftEyeCenter || !rightEyeCenter) return null;

  const dx = rightEyeCenter.x - leftEyeCenter.x;
  const dy = rightEyeCenter.y - leftEyeCenter.y;
  const eyeDist = Math.hypot(dx, dy);
  if (eyeDist < 0.0001) return null;

  const midX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
  const midY = (leftEyeCenter.y + rightEyeCenter.y) / 2;
  const angle = Math.atan2(dy, dx);
  const cosA = Math.cos(-angle);
  const sinA = Math.sin(-angle);

  const rawCoords: number[] = [];

  const appendPoints = (pts?: Point2D[]) => {
    if (!pts || pts.length === 0) return;
    for (let i = 0; i < pts.length; i += 1) {
      const pt = pts[i];
      if (!pt || typeof pt.x !== 'number' || typeof pt.y !== 'number') continue;
      const rx = (pt.x - midX) / eyeDist;
      const ry = (pt.y - midY) / eyeDist;
      rawCoords.push(rx * cosA - ry * sinA, rx * sinA + ry * cosA);
    }
  };

  appendPoints(c.LEFT_EYE);
  appendPoints(c.RIGHT_EYE);
  appendPoints(c.FACE);
  appendPoints(c.LEFT_EYEBROW_TOP);
  appendPoints(c.RIGHT_EYEBROW_TOP);
  appendPoints(c.NOSE_BRIDGE);
  appendPoints(c.NOSE_BOTTOM);
  appendPoints(c.UPPER_LIP_TOP);
  appendPoints(c.LOWER_LIP_BOTTOM);

  const dist2D = (a: Point2D | null, b: Point2D | null) =>
    a && b ? Math.hypot(a.x - b.x, a.y - b.y) / eyeDist : 0;

  const faceCenter = centroid(c.FACE);
  const noseBridgeCenter = centroid(c.NOSE_BRIDGE);
  const noseBottomCenter = centroid(c.NOSE_BOTTOM);
  const upperLipCenter = centroid(c.UPPER_LIP_TOP);
  const lowerLipCenter = centroid(c.LOWER_LIP_BOTTOM);
  const leftBrowCenter = centroid(c.LEFT_EYEBROW_TOP);
  const rightBrowCenter = centroid(c.RIGHT_EYEBROW_TOP);

  let minFx = Infinity;
  let maxFx = -Infinity;
  let minFy = Infinity;
  let maxFy = -Infinity;
  if (c.FACE) {
    for (const p of c.FACE) {
      if (p.x < minFx) minFx = p.x;
      if (p.x > maxFx) maxFx = p.x;
      if (p.y < minFy) minFy = p.y;
      if (p.y > maxFy) maxFy = p.y;
    }
  }
  const faceWidthRatio = isFinite(minFx) ? (maxFx - minFx) / eyeDist : 0;
  const faceHeightRatio = isFinite(minFy) ? (maxFy - minFy) / eyeDist : 0;
  const jawAspectRatio = faceHeightRatio > 0 ? faceWidthRatio / faceHeightRatio : 0;

  // Rasio biometrik unik antar-individu (diberi bobot 2.5x agar dominan membedakan identitas)
  const biometricRatios = [
    faceWidthRatio,
    faceHeightRatio,
    jawAspectRatio,
    dist2D(leftEyeCenter, leftBrowCenter),
    dist2D(rightEyeCenter, rightBrowCenter),
    dist2D(noseBridgeCenter, noseBottomCenter),
    dist2D(noseBottomCenter, upperLipCenter),
    dist2D(upperLipCenter, lowerLipCenter),
    dist2D(leftEyeCenter, noseBottomCenter),
    dist2D(rightEyeCenter, noseBottomCenter),
    dist2D(leftEyeCenter, upperLipCenter),
    dist2D(rightEyeCenter, upperLipCenter),
    dist2D(faceCenter, noseBottomCenter),
    dist2D(faceCenter, lowerLipCenter),
  ].map((v) => v * 2.5);

  rawCoords.push(...biometricRatios);

  if (rawCoords.length < 4) return null;

  const TARGET_DIM = 128;
  const vec = new Array<number>(TARGET_DIM).fill(0);
  if (rawCoords.length >= TARGET_DIM) {
    const step = rawCoords.length / TARGET_DIM;
    for (let i = 0; i < TARGET_DIM; i += 1) {
      vec[i] = rawCoords[Math.floor(i * step)];
    }
  } else {
    for (let i = 0; i < rawCoords.length; i += 1) {
      vec[i] = rawCoords[i];
    }
  }

  let norm = 0;
  for (let i = 0; i < TARGET_DIM; i += 1) {
    norm += vec[i] * vec[i];
  }
  norm = Math.sqrt(norm);
  if (norm === 0) return null;

  return vec.map((v) => v / norm);
}

export function FaceCamera({
  onEyeAspectRatio,
  onSimulateSample: _onSimulateSample,
  onFaceEmbedding,
}: FaceCameraProps) {
  const device = useCameraDevice('front');
  const { hasPermission, requestPermission } = useCameraPermission();

  const handleFacesDetected = useCallback(
    (faces: Face[]) => {
      if (faces.length !== 1) {
        onEyeAspectRatio(null);
        onFaceEmbedding?.(null);
        return;
      }

      const face = faces[0];
      const ear = eyeAspectRatio(face.contours);
      onEyeAspectRatio(ear);

      const emb = extractNormalizedContourEmbedding(face);
      if (onFaceEmbedding) {
        onFaceEmbedding(emb);
      }
    },
    [onEyeAspectRatio, onFaceEmbedding],
  );

  if (!hasPermission) {
    return (
      <Pressable onPress={requestPermission} style={styles.message}>
        <Text style={styles.messageText}>Izinkan akses kamera untuk mulai deteksi wajah.</Text>
      </Pressable>
    );
  }

  if (!device) {
    return (
      <View style={styles.message}>
        <Text style={styles.messageText}>Kamera depan tidak tersedia.</Text>
      </View>
    );
  }

  return (
    <FaceDetectorCamera
      style={StyleSheet.absoluteFill}
      device={device}
      isActive
      cameraFacing="front"
      runContours
      performanceMode="fast"
      onFacesDetected={handleFacesDetected}
      onError={(error) => console.warn('[face-camera]', error)}
    />
  );
}

const styles = StyleSheet.create({
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  messageText: { color: '#7183A2', textAlign: 'center' },
});