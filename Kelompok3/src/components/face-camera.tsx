import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

export type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
  onSimulateSample?: () => void;
  onFaceEmbedding?: (vector: number[] | null) => void;
};

const isExpoGo =
  Platform.OS === 'web' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const PlatformFaceCamera: React.ComponentType<FaceCameraProps> = isExpoGo
  ? require('./face-camera.expo-go').FaceCamera
  : require('./face-camera.vision').FaceCamera;

export function FaceCamera(props: FaceCameraProps) {
  return <PlatformFaceCamera {...props} />;
}