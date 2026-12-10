import { Asset } from 'expo-asset';
import { useCallback, useEffect, useState } from 'react';
import { loadTensorflowModel, type TensorflowModel } from 'react-native-fast-tflite';
import { predictLiveness } from '@/services/liveness-model';
import type { LivenessInference, LivenessPrediction } from '@/services/liveness-inference';
import livenessModelAsset from '../../assets/models/liveness.tflite';

export function useLivenessInference(): LivenessInference {
  const [model, setModel] = useState<TensorflowModel | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        // Android's TFLite AssetLoader expects a URL. Metro can resolve this
        // bundled asset to a bare resource name in release APKs, so first copy
        // it to Expo's local cache and pass the resulting file:// URI.
        const asset = await Asset.fromModule(livenessModelAsset).downloadAsync();
        if (!asset.localUri?.startsWith('file://')) {
          throw new Error('Aset model liveness tidak memiliki URI file lokal.');
        }

        const loadedModel = await loadTensorflowModel({ url: asset.localUri }, []);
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
