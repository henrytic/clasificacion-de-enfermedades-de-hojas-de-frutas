# 🌿 Plant Disease Classifier - Full Stack Application

Una aplicación completa **Web y Android** para clasificar enfermedades de plantas usando Vision Transformer AI con 99.37% de precisión.

## 📱 Características

### ✨ Funcionalidades
- 📷 **Captura de fotos** en tiempo real con la cámara
- 🖼️ **Carga de imágenes** desde la galería
- 🤖 **Predicción AI** con Vision Transformer
- 📊 **Resultados detallados** con top-5 predicciones
- 📋 **Historial de análisis** guardado localmente
- 🌐 **Multiplataforma**: Web + Android con el mismo código

### 🎯 Stack Tecnológico

**Backend:**
- FastAPI (Python)
- PyTorch + HuggingFace Transformers
- Vision Transformer (ViT-Base-Patch16-224)

**Frontend:**
- React Native
- Expo (Web + Android)
- React Navigation
- Axios

---

## 📦 Estructura del Proyecto

```
plant-disease-classifier/
├── backend/                    # FastAPI Backend
│   ├── main.py                # API server
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile            # Docker configuration
│   ├── .env.example          # Environment variables template
│   └── models/               # Model checkpoint directory
│       └── final_model.pth   # Trained ViT model (PLACE HERE)
│
└── frontend/                  # React Native Frontend
    ├── App.js                # Main app component
    ├── package.json          # Node dependencies
    ├── app.json              # Expo configuration
    ├── src/
    │   ├── screens/          # App screens
    │   │   ├── HomeScreen.js
    │   │   ├── CameraScreen.js
    │   │   ├── ResultScreen.js
    │   │   └── HistoryScreen.js
    │   └── services/
    │       └── api.js        # API service
    └── assets/               # Images, icons
```

---

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Python 3.10+**
- **Node.js 18+** y npm/yarn
- **Expo CLI**: `npm install -g expo-cli`
- **Modelo entrenado**: `final_model.pth` (del entrenamiento anterior)

---

## 🔧 Backend Setup

### 1. Instalar Dependencias

```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

### 2. Configurar Modelo

```bash
# Crear directorio de modelos
mkdir models

# Copiar tu modelo entrenado
cp /ruta/a/tu/final_model.pth models/
```

### 3. Configurar Variables de Entorno (Opcional)

```bash
cp .env.example .env
# Editar .env según necesites
```

### 4. Ejecutar Backend

```bash
# Desarrollo
python main.py

# O con uvicorn directamente
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

El backend estará disponible en:
- API: http://localhost:8000
- Documentación interactiva: http://localhost:8000/docs

### 5. Verificar que Funciona

```bash
# Health check
curl http://localhost:8000/health

# Debería responder:
# {
#   "status": "healthy",
#   "model_loaded": true,
#   "device": "cuda",  # o "cpu"
#   "num_classes": 38
# }
```

---

## 📱 Frontend Setup

### 1. Instalar Dependencias

```bash
cd frontend
npm install

# O con yarn
yarn install
```

### 2. Configurar API URL

Editar `src/services/api.js`:

```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8000'              // Desarrollo local
  : 'https://tu-backend-url.com';        // Producción
```

**Importante para Android/iOS:**
- En emulador Android: usa `http://10.0.2.2:8000`
- En dispositivo físico: usa tu IP local, ej: `http://192.168.1.100:8000`

### 3. Ejecutar App

```bash
# Iniciar Expo
npm start

# O específicamente:
npm run web      # Para web
npm run android  # Para Android
npm run ios      # Para iOS (solo en Mac)
```

### 4. Probar la App

**En Web:**
1. Presiona `w` en la terminal de Expo
2. Se abrirá en http://localhost:19006

**En Android:**
1. Instala Expo Go en tu teléfono
2. Escanea el QR code en la terminal
3. O usa emulador: presiona `a` en la terminal

**En iOS:**
1. Instala Expo Go en tu iPhone
2. Escanea el QR code
3. O usa simulador: presiona `i` en la terminal (Mac only)

---

## 🐳 Deployment con Docker

### Backend con Docker

```bash
cd backend

# Construir imagen
docker build -t plant-disease-api .

# Ejecutar contenedor
docker run -d \
  -p 8000:8000 \
  -v $(pwd)/models:/app/models \
  --name plant-disease-api \
  plant-disease-api
```

### Docker Compose (Recomendado)

Crear `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend/models:/app/models
    environment:
      - MODEL_PATH=models/final_model.pth
    restart: unless-stopped
```

Ejecutar:

```bash
docker-compose up -d
```

---

## 🌐 Deployment en Producción

### Backend en Cloud

**Opciones recomendadas:**

1. **Google Cloud Run** (Serverless)
```bash
# Construir y subir
gcloud builds submit --tag gcr.io/PROJECT_ID/plant-disease-api
gcloud run deploy --image gcr.io/PROJECT_ID/plant-disease-api --platform managed
```

2. **AWS EC2 / DigitalOcean**
```bash
# Subir código
git clone tu-repo
cd backend
pip install -r requirements.txt
# Usar gunicorn + nginx
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

3. **Heroku**
```bash
heroku create plant-disease-api
git push heroku main
```

### Frontend en Producción

**Web (Netlify/Vercel):**

```bash
# Build para web
expo build:web

# Deploy a Netlify
netlify deploy --dir=web-build --prod
```

**Android (APK/AAB):**

```bash
# Build APK
expo build:android -t apk

# O Android App Bundle (para Google Play)
expo build:android -t app-bundle

# Descargar APK cuando termine
expo url:apk
```

**Publicar en Google Play:**

1. Crear cuenta de desarrollador en Google Play Console
2. Build con `expo build:android -t app-bundle`
3. Subir el `.aab` a Google Play Console
4. Completar información y publicar

---

## 🔑 API Endpoints

### Documentación Interactiva
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Principales Endpoints

#### `GET /health`
Verificar estado del servidor

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda",
  "num_classes": 38
}
```

#### `GET /classes`
Obtener todas las clases de enfermedades

**Response:**
```json
{
  "num_classes": 38,
  "classes": [
    "apple__Apple_scab",
    "apple__Black_rot",
    ...
  ]
}
```

#### `POST /predict`
Predecir enfermedad desde imagen

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Archivo de imagen (JPEG/PNG)
  - `top_k`: Número de predicciones (default: 5)

**Response:**
```json
{
  "success": true,
  "predictions": [
    {
      "class_name": "tomato__Late_blight",
      "probability": 0.9876,
      "confidence_percent": 98.76
    },
    ...
  ],
  "top_prediction": {
    "class_name": "tomato__Late_blight",
    "probability": 0.9876,
    "confidence_percent": 98.76
  },
  "message": "Prediction successful"
}
```

#### `POST /predict-batch`
Predecir múltiples imágenes

**Request:**
- Body: Array de archivos de imagen

**Response:**
```json
{
  "total_images": 3,
  "successful": 3,
  "failed": 0,
  "results": [...]
}
```

---

## 📊 Uso de la Aplicación

### Flujo de Usuario

1. **Inicio** → Pantalla principal con 3 opciones
2. **Tomar Foto** → Abre cámara → Captura imagen
3. **Cargar Foto** → Abre galería → Selecciona imagen
4. **Análisis** → Envía a backend → Recibe predicción
5. **Resultados** → Muestra enfermedad + confianza + top-5
6. **Historial** → Guarda análisis → Ver historial pasado

### Capturas de Pantalla

```
[Home Screen]          [Camera Screen]       [Result Screen]
     📱                      📷                    ✅
 Tomar Foto            Capturar Planta       Tomato Late Blight
Cargar Foto                                   Confidence: 98.76%
Ver Historial                                 [Top 5 Predictions]
```

---

## 🧪 Testing

### Backend Testing

```bash
# Test health endpoint
curl http://localhost:8000/health

# Test prediction (con una imagen)
curl -X POST http://localhost:8000/predict \
  -F "file=@test_image.jpg" \
  -F "top_k=5"
```

### Frontend Testing

```bash
# Test en web
npm run web

# Test en Android emulator
npm run android
```

---

## ⚠️ Troubleshooting

### Backend

**Problema: Model not loaded**
```bash
# Verificar que final_model.pth está en backend/models/
ls backend/models/final_model.pth
```

**Problema: CUDA out of memory**
```python
# En main.py, forzar uso de CPU
device = torch.device('cpu')
```

**Problema: Port already in use**
```bash
# Cambiar puerto
uvicorn main:app --port 8001
```

### Frontend

**Problema: Cannot connect to backend**
```javascript
// Verificar API_BASE_URL en src/services/api.js
// En Android físico, usar IP local:
const API_BASE_URL = 'http://192.168.1.100:8000';
```

**Problema: Camera permission denied**
```bash
# Reinstalar app
expo start -c  # Clear cache
```

**Problema: Expo Go app crashes**
```bash
# Limpiar cache
npm start -- --clear
```

---

## 📈 Mejoras Futuras

- [ ] Autenticación de usuarios
- [ ] Base de datos para historial en la nube
- [ ] Notificaciones push
- [ ] Compartir resultados en redes sociales
- [ ] Modo offline con TensorFlow Lite
- [ ] Recomendaciones de tratamiento
- [ ] Mapa de enfermedades por ubicación
- [ ] Versión iOS nativa

---

## 📝 Notas de Desarrollo

### Consideraciones de Rendimiento

- **Backend**: Usa GPU si está disponible (~50ms por predicción)
- **Frontend**: Optimiza imágenes antes de enviar (calidad 0.8)
- **Caché**: Considera implementar Redis para predicciones frecuentes

### Seguridad

- Implementa rate limiting en producción
- Valida tipo y tamaño de archivos
- Usa HTTPS en producción
- Configura CORS apropiadamente

### Escalabilidad

- Para alto tráfico, usa múltiples workers
- Considera load balancer (Nginx, HAProxy)
- Implementa CDN para assets del frontend

---

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas!

1. Fork el proyecto
2. Crea tu rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

## 👨‍💻 Soporte

¿Necesitas ayuda? Abre un issue en GitHub o contacta:

- Email: tu-email@example.com
- GitHub: @tu-usuario

---

## 🎉 ¡Listo para Usar!

Tu aplicación de clasificación de enfermedades de plantas está lista. 

**Siguiente paso:** 
1. Ejecuta el backend
2. Ejecuta el frontend
3. ¡Empieza a clasificar plantas! 🌿

**¡Buena suerte con tu aplicación!** 🚀
