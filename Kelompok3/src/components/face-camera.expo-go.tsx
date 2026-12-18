import { CameraView, useCameraPermissions } from 'expo-camera';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
  onSimulateSample: () => void;
};

export function FaceCamera({
  onEyeAspectRatio: _onEyeAspectRatio,
  onSimulateSample: _onSimulateSample,
}: FaceCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission?.granted) {
    return (
      <Pressable onPress={requestPermission} style={styles.message}>
        <Text style={styles.messageText}>Izinkan akses kamera untuk menampilkan pratinjau.</Text>
      </Pressable>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <CameraView style={StyleSheet.absoluteFill} facing="front" />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Expo Go menampilkan pratinjau kamera; deteksi liveness memerlukan development build.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  messageText: { color: '#7183A2', textAlign: 'center' },
  badge: { position: 'absolute', left: 8, right: 8, bottom: 8, padding: 8, borderRadius: 8, backgroundColor: '#FFFFFFDD' },
  badgeText: { color: '#101477', fontSize: 11, textAlign: 'center' },
});
