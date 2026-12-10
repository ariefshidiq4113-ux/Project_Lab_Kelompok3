import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';

type FaceCameraProps = {
  onEyeAspectRatio: (value: number | null) => void;
  onSimulateSample: () => void;
};

const isExpoGo = Constants.executionEnvironment === 'storeClient';

/** Select Expo Camera in Expo Go; load Vision Camera only in a custom native build. */
export function FaceCamera(props: FaceCameraProps) {
  if (isExpoGo) {
    const { FaceCamera: ExpoGoFaceCamera } = require('./face-camera.expo-go') as typeof import('./face-camera.expo-go');
    return <ExpoGoFaceCamera {...props} />;
  }

  try {
    const { FaceCamera: NativeFaceCamera } = require('./face-camera.vision') as typeof import('./face-camera.vision');
    return <NativeFaceCamera {...props} />;
  } catch (error) {
    console.error('[face-camera] Modul kamera native gagal dimuat.', error);
    return (
      <View style={styles.message}>
        <Text style={styles.messageText}>Deteksi wajah memerlukan development build.</Text>
      </View>
    );
  }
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
