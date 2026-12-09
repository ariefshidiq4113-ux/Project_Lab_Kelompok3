/**
 * face-camera.tsx — Fallback untuk Expo Go
 *
 * react-native-vision-camera membutuhkan development build.
 * File ini dipakai saat berjalan di Expo Go.
 * File face-camera.native.tsx dipakai di development/production build.
 */
import { StyleSheet, Text, View } from 'react-native';

type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
};

export function FaceCamera({ onEyeAspectRatio: _ }: FaceCameraProps) {
  return (
    <View style={styles.container}>
      <View style={styles.oval} />
      <Text style={styles.text}>
        Pratinjau kamera{'\n'}
        (butuh development build)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF5FF',
  },
  oval: {
    width: 220,
    height: 260,
    borderRadius: 110,
    borderWidth: 2.5,
    borderColor: '#60A5FA',
    borderStyle: 'dashed',
    backgroundColor: '#DBEAFE',
    marginBottom: 16,
  },
  text: {
    color: '#7183A2',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
