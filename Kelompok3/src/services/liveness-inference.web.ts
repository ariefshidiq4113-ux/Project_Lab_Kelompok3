import type { LivenessInference, LivenessPrediction } from '@/services/liveness-inference';

export function useLivenessInference(): LivenessInference {
  return {
    state: 'unsupported' as const,
    error: 'Inferensi liveness hanya tersedia di development build Android/iOS.',
    predict: async (_samples: number[]): Promise<LivenessPrediction> => {
      throw new Error('Inferensi liveness hanya tersedia di development build Android/iOS.');
    },
  };
}
