import { Asset } from 'expo-asset';
import { useCallback, useEffect, useState } from 'react';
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
  const [model, setModel] = useState<any>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { loadTensorflowModel } = require('react-native-fast-tflite');

        let modelUrl = 'file:///android_asset/models/liveness.tflite';
        try {
          const asset = await Asset.fromModule(livenessModelAsset).downloadAsync();
          if (asset.localUri?.startsWith('file://')) {
            modelUrl = asset.localUri;
          }
        } catch {
          // Gunakan fallback file:///android_asset/models/liveness.tflite jika downloadAsync gagal di release
        }

        const loadedModel = await loadTensorflowModel({ url: modelUrl }, []);
        if (active) {
          setModel(loadedModel);
          setLoading(false);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : String(loadError));
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const predict = useCallback(async (samples: number[]): Promise<LivenessPrediction> => {
    if (!model) {
      throw new Error('Model liveness belum selesai dimuat.');
    }
    return predictLiveness(model, samples);
  }, [model]);

  return {
    state: model ? 'ready' : loading ? 'loading' : 'error',
    error,
    predict,
  };
}

export const useLivenessInference: () => LivenessInference = isExpoGo
  ? useExpoGoLivenessInference
  : useNativeLivenessInference;