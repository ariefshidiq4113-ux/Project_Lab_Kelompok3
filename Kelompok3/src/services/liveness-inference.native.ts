import { useCallback } from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { predictLiveness } from '@/services/liveness-model';
import type { LivenessInference, LivenessPrediction } from '@/services/liveness-inference';
import livenessModelAsset from '../../assets/models/liveness.tflite';

const isExpoGo =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function useExpoGoLivenessInference(): LivenessInference {
  return {
    state: 'unsupported' as const,
    error: 'Inferensi TFLite membutuhkan development build (tidak didukung di Expo Go).',
    predict: async (_samples: number[]): Promise<LivenessPrediction> => {
      throw new Error('Inferensi TFLite membutuhkan development build (tidak didukung di Expo Go).');
    },
  };
}

function useNativeLivenessInference(): LivenessInference {
  // Lazy require agar react-native-fast-tflite / NitroModules tidak dijalankan di Expo Go
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useTensorflowModel } = require('react-native-fast-tflite');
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

export const useLivenessInference: () => LivenessInference = isExpoGo
  ? useExpoGoLivenessInference
  : useNativeLivenessInference;
