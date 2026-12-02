import type { TensorflowModel } from 'react-native-fast-tflite';

export const LIVENESS_FRAME_COUNT = 20;

/** The training CSV normalizes each sequence by its median EAR. */
export function normalizeEarSequence(earSequence: number[]) {
  if (earSequence.length !== LIVENESS_FRAME_COUNT || earSequence.some((value) => !Number.isFinite(value) || value <= 0)) {
    throw new Error('Nilai EAR tidak valid untuk normalisasi.');
  }
  const sorted = [...earSequence].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = (sorted[middle - 1] + sorted[middle]) / 2;
  if (!Number.isFinite(median) || median <= 1e-6) {
    throw new Error('Median EAR tidak valid.');
  }
  return earSequence.map((value) => value / median);
}

/** Run the trained EAR sequence model. Input must use the same sampling/calibration as training. */
export async function predictLiveness(model: TensorflowModel, earSequence: number[]) {
  if (earSequence.length !== LIVENESS_FRAME_COUNT) {
    throw new Error(`Model liveness memerlukan ${LIVENESS_FRAME_COUNT} nilai EAR.`);
  }

  const input = model.inputs[0];
  if (!input || input.dataType !== 'float32' || input.shape.reduce((size, part) => size * part, 1) !== LIVENESS_FRAME_COUNT) {
    throw new Error('Bentuk input model tidak sesuai: harapkan 20 nilai float32.');
  }
  if (model.outputs[0]?.dataType !== 'float32') {
    throw new Error('Bentuk output model tidak sesuai: harapkan probabilitas float32.');
  }

  const normalized = normalizeEarSequence(earSequence);
  const output = await model.run([Float32Array.from(normalized).buffer]);
  const prediction = output[0] ? new Float32Array(output[0])[0] : undefined;
  if (prediction === undefined || !Number.isFinite(prediction) || prediction < 0 || prediction > 1) {
    throw new Error('Model tidak menghasilkan probabilitas liveness yang valid.');
  }

  return { liveProbability: prediction, isLive: prediction >= 0.5 };
}
