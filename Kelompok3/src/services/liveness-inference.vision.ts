import { useCallback } from 'react';
import { useTensorflowModel } from 'react-native-fast-tflite';
import { predictLiveness } from '@/services/liveness-model';
import type { LivenessInference, LivenessPrediction } from '@/services/liveness-inference';
import livenessModelAsset from '../../assets/models/liveness.tflite';

export function useLivenessInference(): LivenessInference {
  const plugin = useTensorflowModel(livenessModelAsset, []);
  const predict = useCallback(async (samples: number[]): Promise<LivenessPrediction> => {
    if (plugin.state !== 'loaded') {
      throw new Error('Model liveness belum selesai dimuat.');
    }
    return predictLiveness(plugin.model, samples);
  }, [plugin]);

  return {
    state: plugin.state === 'loaded' ? 'ready' as const : plugin.state,
    error: plugin.state === 'error' ? plugin.error.message : undefined,
    predict,
  };
}
