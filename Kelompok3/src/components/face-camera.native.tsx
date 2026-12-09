import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { Face } from 'react-native-vision-camera-face-detector';
import { eyeAspectRatio } from '@/utils/eye-aspect-ratio';

type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
};

const isExpoGo =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function ExpoGoFallbackCamera() {
  return (
    <View style={styles.fallbackContainer}>
      <View style={styles.fallbackOval} />
      <Text style={styles.fallbackText}>
        Pratinjau kamera{'\n'}
        (butuh development build)
      </Text>
    </View>
  );
}

function NativeFaceCamera({ onEyeAspectRatio }: FaceCameraProps) {
  // Lazy require agar modul native/Nitro tidak dijalankan di Expo Go
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useCameraDevice, useCameraPermission } = require('react-native-vision-camera');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Camera: FaceDetectorCamera } = require('react-native-vision-camera-face-detector');

  const device = useCameraDevice('front');
  const { hasPermission, requestPermission } = useCameraPermission();

  const handleFacesDetected = useCallback((faces: Face[]) => {
    onEyeAspectRatio(faces.length === 1 ? eyeAspectRatio(faces[0].contours) : null);
  }, [onEyeAspectRatio]);

  if (!hasPermission) {
    return (
      <Pressable onPress={requestPermission} style={styles.message}>
        <Text style={styles.messageText}>Izinkan akses kamera untuk mulai deteksi wajah.</Text>
      </Pressable>
    );
  }

  if (!device) {
    return <View style={styles.message}><Text style={styles.messageText}>Kamera depan tidak tersedia.</Text></View>;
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
      onError={(error: unknown) => console.warn('[face-camera]', error)}
    />
  );
}

export function FaceCamera(props: FaceCameraProps) {
  if (isExpoGo) {
    return <ExpoGoFallbackCamera />;
  }
  return <NativeFaceCamera {...props} />;
}

const styles = StyleSheet.create({
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  messageText: { color: '#7183A2', textAlign: 'center' },
  fallbackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF5FF',
  },
  fallbackOval: {
    width: 220,
    height: 260,
    borderRadius: 110,
    borderWidth: 2.5,
    borderColor: '#60A5FA',
    borderStyle: 'dashed',
    backgroundColor: '#DBEAFE',
    marginBottom: 16,
  },
  fallbackText: {
    color: '#7183A2',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
