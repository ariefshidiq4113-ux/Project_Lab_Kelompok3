import Constants from 'expo-constants';

export type LivenessPrediction = {
  liveProbability: number;
  isLive: boolean;
};

export type LivenessModelState = 'loading' | 'ready' | 'error' | 'unsupported';
export type LivenessInference = {
  state: LivenessModelState;
  error?: string;
  predict: (samples: number[]) => Promise<LivenessPrediction>;
};

export function useLivenessInference(): LivenessInference {
  if (Constants.executionEnvironment !== 'storeClient') {
    try {
      const nativeInference = require('./liveness-inference.vision') as typeof import('./liveness-inference.vision');
      return nativeInference.useLivenessInference();
    } catch (error) {
      console.error('[liveness] Modul TFLite native gagal dimuat.', error);
    }
  }

  return {
    state: 'unsupported' as const,
    error: 'Inferensi TFLite memerlukan development build. Expo Go hanya mendukung pratinjau kamera.',
    predict: async (_samples: number[]): Promise<LivenessPrediction> => {
      throw new Error('Inferensi TFLite memerlukan development build Android/iOS.');
    },
  };
}
