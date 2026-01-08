import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { predictDisease, savePredictionToHistory } from '../services/api';

const { width } = Dimensions.get('window');

export default function ResultScreen({ route, navigation }) {
  const { imageUri } = route.params;
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    analyzePlant();
  }, []);

  const analyzePlant = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await predictDisease(imageUri, 5);

      if (response.success) {
        setResult(response.data);

        // Save to history
        await savePredictionToHistory({
          imageUri,
          predictions: response.data.predictions,
          topPrediction: response.data.top_prediction,
        });
      } else {
        setError(response.error);
        Alert.alert(
          'Analysis Failed',
          response.error || 'Unable to analyze the image. Please try again.',
          [
            { text: 'Retry', onPress: analyzePlant },
            { text: 'Go Back', onPress: () => navigation.goBack() },
          ]
        );
      }
    } catch (err) {
      setError(err.message);
      Alert.alert('Error', 'An unexpected error occurred: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return '#4CAF50';
    if (confidence >= 70) return '#FF9800';
    return '#f44336';
  };

  const getConfidenceLevel = (confidence) => {
    if (confidence >= 90) return 'High';
    if (confidence >= 70) return 'Medium';
    return 'Low';
  };

  const formatClassName = (prediction) => {
    // Si viene con traducción al español, usarla
    if (prediction.class_name_es) {
      return prediction.class_name_es;
    }

    // Fallback al formato anterior
    const className = prediction.class_name || prediction;
    const parts = className.split('__');
    if (parts.length === 2) {
      const plant = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
      const disease = parts[1].replace(/_/g, ' ');
      return `${plant} - ${disease}`;
    }
    return className.replace(/_/g, ' ');
  };

  if (loading) {
    return (
      <LinearGradient colors={['#4CAF50', '#81C784']} style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Analizando planta...</Text>
          <Text style={styles.loadingSubtext}>
            Nuestra IA está identificando la enfermedad
          </Text>
        </View>
      </LinearGradient>
    );
  }

  if (error && !result) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorText}>Análisis fallido</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={analyzePlant}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Regresar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const topPrediction = result?.top_prediction;
  const allPredictions = result?.predictions || [];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Image Section */}
      <Animatable.View animation="fadeIn" duration={800}>
        <Image source={{ uri: imageUri }} style={styles.image} />
      </Animatable.View>

      {/* Top Result Card */}
      <Animatable.View animation="fadeInUp" delay={300}>
        <LinearGradient
          colors={[
            getConfidenceColor(topPrediction?.confidence_percent),
            getConfidenceColor(topPrediction?.confidence_percent) + 'DD',
          ]}
          style={styles.topResultCard}
        >
          <Text style={styles.resultLabel}>Enfermedad identificada</Text>
          <Text style={styles.resultDisease}>
            {formatClassName(topPrediction)}
          </Text>

          <View style={styles.confidenceContainer}>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>
                {topPrediction?.confidence_percent?.toFixed(2)}% de confianza
              </Text>
              <Text style={styles.confidenceLevel}>
                {getConfidenceLevel(topPrediction?.confidence_percent)}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animatable.View>

      {/* All Predictions */}
      <Animatable.View animation="fadeInUp" delay={500} style={styles.predictionsContainer}>
        <Text style={styles.sectionTitle}>Todas las predicciones</Text>

        {allPredictions.map((prediction, index) => (
          <View key={index} style={styles.predictionCard}>
            <View style={styles.predictionHeader}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>#{index + 1}</Text>
              </View>
              <Text style={styles.predictionName}>
                {formatClassName(prediction)}
              </Text>
            </View>

            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${prediction.confidence_percent}%`,
                    backgroundColor: getConfidenceColor(prediction.confidence_percent),
                  },
                ]}
              />
            </View>

            <View style={styles.predictionFooter}>
              <Text style={styles.predictionConfidence}>
                {prediction.confidence_percent.toFixed(2)}%
              </Text>
              <Text style={styles.predictionProbability}>
                ({prediction.probability.toFixed(4)})
              </Text>
            </View>
          </View>
        ))}
      </Animatable.View>

      {/* Action Buttons */}
      <Animatable.View animation="fadeInUp" delay={700} style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Home')}
        >
          <LinearGradient colors={['#4CAF50', '#45a049']} style={styles.actionGradient}>
            <Text style={styles.actionButtonText}>Analizar otra</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.secondaryButtonText}>Ver Historial</Text>
        </TouchableOpacity>
      </Animatable.View>

      {/* Info Section */}
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>ℹ️ Sobre este resultado</Text>
        <Text style={styles.infoText}>
          Esta predicción fue realizada usando un modelo AI Vision Transformer entrenado en
          87,000+ imágenes a través de 38 clases de enfermedades de plantas con 99.37% de precisión.
        </Text>
        <Text style={styles.infoText}>
          Para obtener los mejores resultados, asegúrate de:
        </Text>
        <Text style={styles.infoText}>
          • Buena iluminación{'\n'}
          • Vista clara de la hoja{'\n'}
          • Hoja que ocupe la mayoría del marco{'\n'}
          • Fondo mínimo desordenado
        </Text>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#fff',
    marginTop: 8,
    opacity: 0.9,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
  },
  backButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  image: {
    width: width,
    height: width,
    resizeMode: 'cover',
  },
  topResultCard: {
    margin: 20,
    marginTop: -40,
    padding: 25,
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  resultLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    fontWeight: '600',
    marginBottom: 8,
  },
  resultDisease: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  confidenceContainer: {
    alignItems: 'flex-start',
  },
  confidenceBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  confidenceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  confidenceLevel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 2,
    opacity: 0.9,
  },
  predictionsContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  predictionCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  predictionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  predictionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  predictionConfidence: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  predictionProbability: {
    fontSize: 12,
    color: '#999',
  },
  actionsContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  actionButton: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  secondaryButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: 'bold',
    paddingVertical: 16,
    textAlign: 'center',
  },
  infoSection: {
    margin: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  bottomSpacer: {
    height: 30,
  },
});