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
  return {
    state: 'unsupported' as const,
    error: 'Inferensi TFLite tidak tersedia pada platform ini.',
    predict: async (_samples: number[]): Promise<LivenessPrediction> => {
      throw new Error('Inferensi TFLite tidak tersedia pada platform ini.');
    },
  };
}
