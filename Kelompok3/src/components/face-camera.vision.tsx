import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { Camera as FaceDetectorCamera, type Face } from 'react-native-vision-camera-face-detector';
import { eyeAspectRatio } from '@/utils/eye-aspect-ratio';

type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
  onSimulateSample: () => void;
};

export function FaceCamera({ onEyeAspectRatio, onSimulateSample: _onSimulateSample }: FaceCameraProps) {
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
      onError={(error) => console.warn('[face-camera]', error)}
    />
  );
}

const styles = StyleSheet.create({
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  messageText: { color: '#7183A2', textAlign: 'center' },
});
