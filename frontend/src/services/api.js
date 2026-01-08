import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MY_PC_IP = '192.168.31.218'; // <--- ¡CAMBIA ESTO POR TU IP REAL!

const API_BASE_URL = Platform.select({
  web: 'http://localhost:8000',           // En web usamos localhost
  android: `http://${MY_PC_IP}:8000`,     // En Android usamos la IP de tu PC
  default: `http://${MY_PC_IP}:8000`,
});

console.log(`📡 Conectando a la API en: ${API_BASE_URL} (Plataforma: ${Platform.OS})`);


const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

/**
 * Check API health
 */
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all disease classes
 */
export const getClasses = async () => {
  try {
    const response = await api.get('/classes');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Predict disease from image
 */
export const predictDisease = async (imageUri, topK = 5) => {
  try {
    const formData = new FormData();

    // Extract filename from URI
    const filename = imageUri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    if (Platform.OS === 'web') {
      // On web, we need to convert the URI to a Blob
      const response = await fetch(imageUri);
      const blob = await response.blob();
      formData.append('file', blob, filename);
    } else {
      // On native, we can append the file object directly
      formData.append('file', {
        uri: imageUri,
        name: filename,
        type: type,
      });
    }

    const response = await api.post(`/predict?top_k=${topK}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Prediction error:', error);
    return {
      success: false,
      error: error.response?.data?.detail || error.message,
    };
  }
};

/**
 * Save prediction to history
 */
export const savePredictionToHistory = async (prediction) => {
  try {
    const history = await AsyncStorage.getItem('prediction_history');
    const historyArray = history ? JSON.parse(history) : [];

    const newEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...prediction,
    };

    historyArray.unshift(newEntry);

    // Keep only last 50 predictions
    if (historyArray.length > 50) {
      historyArray.pop();
    }

    await AsyncStorage.setItem('prediction_history', JSON.stringify(historyArray));

    return { success: true };
  } catch (error) {
    console.error('Error saving to history:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get prediction history
 */
export const getPredictionHistory = async () => {
  try {
    const history = await AsyncStorage.getItem('prediction_history');
    const historyArray = history ? JSON.parse(history) : [];

    return {
      success: true,
      data: historyArray,
    };
  } catch (error) {
    console.error('Error getting history:', error);
    return {
      success: false,
      error: error.message,
      data: [],
    };
  }
};

/**
 * Clear prediction history
 */
export const clearPredictionHistory = async () => {
  try {
    await AsyncStorage.removeItem('prediction_history');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export default {
  checkHealth,
  getClasses,
  predictDisease,
  savePredictionToHistory,
  getPredictionHistory,
  clearPredictionHistory,
};
