/**
 * Utility to translate plant disease class names from English to Spanish.
 * Expected format: "PlantName__DiseaseName" or just "PlantName"
 */

const PLANT_TRANSLATIONS = {
    'Apple': 'Manzana',
    'Apricot': 'Albaricoque',
    'Avocado': 'Aguacate',
    'Banana': 'Plátano',
    'Basil': 'Albahaca',
    'Bean': 'Frijol',
    'Beetroot': 'Remolacha',
    'Blueberry': 'Arándano',
    'Cauliflower': 'Coliflor',
    'Cherry': 'Cereza',
    'Coffee': 'Café',
    'Corn': 'Maíz',
    'Corn_(maize)': 'Maíz',
    'Cucumber': 'Pepino',
    'Eggplant': 'Berenjena',
    'Fig': 'Higo',
    'Grape': 'Uva',
    'Grapevine': 'Vid',
    'Guava': 'Guayaba',
    'Kiwi': 'Kiwi',
    'Lemon': 'Limón',
    'Lettuce': 'Lechuga',
    'Mango': 'Mango',
    'Melon': 'Melón',
    'Mint': 'Menta',
    'Onion': 'Cebolla',
    'Orange': 'Naranja',
    'Peach': 'Durazno',
    'Pear': 'Pera',
    'Pepper': 'Pimiento',
    'Pepper,_bell': 'Pimiento',
    'Potato': 'Papa',
    'Pumpkin': 'Calabaza',
    'Raspberry': 'Frambuesa',
    'Rice': 'Arroz',
    'Rose': 'Rosa',
    'Soybean': 'Soja',
    'Spinach': 'Espinaca',
    'Squash': 'Calabacín',
    'Strawberry': 'Fresa',
    'Sugarcane': 'Caña de azúcar',
    'Tomato': 'Tomate',
    'Watermelon': 'Sandía',
    'Wheat': 'Trigo',
};

const DISEASE_TRANSLATIONS = {
    'healthy': 'Saludable',
    'Healthy': 'Saludable',
    'unknown': 'Desconocido',
    'background': 'Fondo',

    // Fungi / Bacterias / Virus common names
    'Apple_scab': 'Sarna del manzano',
    'Black_rot': 'Podredumbre negra',
    'Cedar_apple_rust': 'Roya del cedro-manzano',
    'Powdery_mildew': 'Oídio (Moho polvoriento)',
    'Cercospora_leaf_spot': 'Mancha foliar por Cercospora',
    'Gray_leaf_spot': 'Mancha gris de la hoja',
    'Common_rust': 'Roya común',
    'Northern_Leaf_Blight': 'Tizón foliar del norte',
    'Esca_(Black_Measles)': 'Esca (Sarampión negro)',
    'Leaf_blight_(Isariopsis_Leaf_Spot)': 'Tizón de la hoja (Mancha Isariopsis)',
    'Haunglongbing_(Citrus_greening)': 'Huanglongbing (Enverdecimiento de los cítricos)',
    'Bacterial_spot': 'Mancha bacteriana',
    'Early_blight': 'Tizón temprano',
    'Late_blight': 'Tizón tardío',
    'Leaf_Mold': 'Moho de la hoja',
    'Septoria_leaf_spot': 'Mancha foliar por Septoria',
    'Spider_mites Two-spotted_spider_mite': 'Ácaros (Araña roja de dos manchas)',
    'Target_Spot': 'Mancha objetivo',
    'Tomato_Yellow_Leaf_Curl_Virus': 'Virus del rizado amarillo de la hoja',
    'Tomato_mosaic_virus': 'Virus del mosaico',
    'Leaf_scorch': 'Quemadura de la hoja',
    'Shot_hole': 'Perdigonada (Tiro de munición)',
    'Spot': 'Mancha',
    'Blight': 'Tizón',
    'Rust': 'Roya',
    'Rot': 'Podredumbre',
    'Virus': 'Virus',
    'Mite': 'Ácaro',
};

// Algunos nombres compuestos específicos para coincidencia exacta
const FULL_NAME_OVERRIDES = {
    'Pepper,_bell__Bacterial_spot': 'Pimiento - Mancha bacteriana',
    'Pepper,_bell__healthy': 'Pimiento - Saludable',
    'Potato__Early_blight': 'Papa - Tizón temprano',
    'Potato__Late_blight': 'Papa - Tizón tardío',
    'Potato__healthy': 'Papa - Saludable',
    'Tomato__Bacterial_spot': 'Tomate - Mancha bacteriana',
    'Tomato__Early_blight': 'Tomate - Tizón temprano',
    'Tomato__Late_blight': 'Tomate - Tizón tardío',
    'Tomato__Leaf_Mold': 'Tomate - Moho de la hoja',
    'Tomato__Septoria_leaf_spot': 'Tomate - Mancha foliar por Septoria',
    'Tomato__Spider_mites Two-spotted_spider_mite': 'Tomate - Araña roja',
    'Tomato__Target_Spot': 'Tomate - Mancha objetivo',
    'Tomato__Tomato_Yellow_Leaf_Curl_Virus': 'Tomate - Virus del rizado amarillo',
    'Tomato__Tomato_mosaic_virus': 'Tomate - Virus del mosaico',
    'Tomato__healthy': 'Tomate - Saludable',
    'Corn_(maize)__Cercospora_leaf_spot Gray_leaf_spot': 'Maíz - Mancha gris de la hoja',
    'Corn_(maize)__Common_rust_': 'Maíz - Roya común',
    'Corn_(maize)__Northern_Leaf_Blight': 'Maíz - Tizón foliar del norte',
    'Corn_(maize)__healthy': 'Maíz - Saludable',
    'Grape__Black_rot': 'Uva - Podredumbre negra',
    'Grape__Esca_(Black_Measles)': 'Uva - Esca (Sarampión negro)',
    'Grape__Leaf_blight_(Isariopsis_Leaf_Spot)': 'Uva - Tizón de la hoja',
    'Grape__healthy': 'Uva - Saludable',
};

export const getTranslatedDiseaseName = (className) => {
    if (!className) return 'Desconocido';

    // 1. Verificación de override completo directo
    if (FULL_NAME_OVERRIDES[className]) {
        return FULL_NAME_OVERRIDES[className];
    }

    // 2. Intentar separar por "__"
    const parts = className.split('__');

    if (parts.length === 2) {
        const plantRaw = parts[0];
        const diseaseRaw = parts[1];

        const translatedPlant = PLANT_TRANSLATIONS[plantRaw] || plantRaw.replace(/_/g, ' ');
        const translatedDisease = DISEASE_TRANSLATIONS[diseaseRaw] || diseaseRaw.replace(/_/g, ' ');

        return `${translatedPlant} - ${translatedDisease}`;
    }

    // 3. Fallback genérico para strings sin separador
    return DISEASE_TRANSLATIONS[className] || PLANT_TRANSLATIONS[className] || className.replace(/_/g, ' ');
};
