import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { checkHealth } from '../services/api';

export default function HomeScreen({ navigation }) {
  const [serverStatus, setServerStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    setLoading(true);
    const result = await checkHealth();
    setServerStatus(result);
    setLoading(false);

    if (!result.success) {
      Alert.alert(
        'Error de Conexión',
        'No se puede conectar al servidor de predicción. Asegúrese de que el backend esté ejecutándose.',
        [{ text: 'Reintentar', onPress: checkServerHealth }]
      );
    }
  };

  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permiso Requerido',
          'Por favor, conceda permiso para acceder a su galería de mis_fotos.'
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        navigation.navigate('Result', {
          imageUri: result.assets[0].uri
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Error al seleccionar imagen: ' + error.message);
    }
  };

  const takePhoto = async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permiso Requerido',
          'Por favor, conceda permiso para acceder a su cámara.'
        );
        return;
      }

      // Navigate to camera screen
      navigation.navigate('Camera');
    } catch (error) {
      Alert.alert('Error', 'Error al acceder a la cámara: ' + error.message);
    }
  };

  const viewHistory = () => {
    navigation.navigate('History');
  };

  return (
    <LinearGradient
      colors={['#4CAF50', '#81C784']}
      // CORRECCIÓN 1: Forzamos la altura en Web para que el contenedor no crezca infinito
      style={[
        styles.container,
        Platform.OS === 'web' && { height: '100vh' }
      ]}
    >
      <ScrollView

        style={{ flex: 1, overflow: Platform.OS === 'web' ? 'auto' : 'scroll' }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={Platform.OS === 'web' ? true : false}
      >
        {/* Header */}
        <Animatable.View
          animation="fadeInDown"
          duration={1000}
          style={styles.header}
        >
          <Text style={styles.headerEmoji}>🌿</Text>
          <Text style={styles.title}>Clasificador de</Text>
          <Text style={styles.title}>Enfermedades</Text>
          <Text style={styles.subtitle}>
            Identifica enfermedades usando IA
          </Text>
        </Animatable.View>

        {/* Server Status */}
        <Animatable.View
          animation="fadeIn"
          delay={300}
          style={styles.statusContainer}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: serverStatus?.success ? '#4CAF50' : '#f44336' }
                ]}
              />
              <Text style={styles.statusText}>
                {serverStatus?.success
                  ? `Servidor en Línea • ${serverStatus.data.num_classes} Clases`
                  : 'Servidor Fuera de Línea'
                }
              </Text>
            </View>
          )}
        </Animatable.View>

        {/* Action Buttons */}
        <Animatable.View
          animation="fadeInUp"
          delay={500}
          style={styles.actionsContainer}
        >
          {/* Take Photo Button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={takePhoto}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#fff', '#f5f5f5']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonEmoji}>📷</Text>
              <Text style={styles.buttonTitle}>Tomar Foto</Text>
              <Text style={styles.buttonSubtitle}>
                Usa la cámara para capturar
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Upload Photo Button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={pickImage}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#fff', '#f5f5f5']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonEmoji}>🖼️</Text>
              <Text style={styles.buttonTitle}>Cargar Foto</Text>
              <Text style={styles.buttonSubtitle}>
                Elegir de la galería
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* History Button */}
          <TouchableOpacity
            style={[styles.actionButton, styles.historyButton]}
            onPress={viewHistory}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#fff', '#f5f5f5']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonEmoji}>📋</Text>
              <Text style={styles.buttonTitle}>Ver Historial</Text>
              <Text style={styles.buttonSubtitle}>
                Predicciones pasadas
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animatable.View>

        {/* Info Section */}
        <Animatable.View
          animation="fadeIn"
          delay={800}
          style={styles.infoContainer}
        >
          <Text style={styles.infoTitle}>Cómo funciona:</Text>
          <Text style={styles.infoText}>
            1. Tome o cargue una foto de una hoja{'\n'}
            2. Nuestra IA analiza la imagen{'\n'}
            3. Obtenga identificación instantánea{'\n'}
            4. Vea resultados detallados y confianza
          </Text>
        </Animatable.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Impulsado por Vision Transformer AI
          </Text>
          <Text style={styles.footerSubtext}>
            38 clases de enfermedades • 99.37% de precisión
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
// ... (resto del código StylesSheet sigue igual)

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 20,
  },
  headerEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    marginTop: 8,
    opacity: 0.9,
  },
  statusContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionsContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  actionButton: {
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  historyButton: {
    marginTop: 10,
  },
  buttonGradient: {
    padding: 25,
    alignItems: 'center',
  },
  buttonEmoji: {
    fontSize: 48,
    marginBottom: 10,
  },
  buttonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  buttonSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  infoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 20,
    marginTop: 30,
    padding: 20,
    borderRadius: 15,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 22,
    opacity: 0.9,
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    opacity: 0.8,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
    opacity: 0.7,
  },
});
