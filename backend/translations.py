"""
Diccionario de traducción Inglés -> Español
Para nombres de plantas y enfermedades
"""

PLANT_TRANSLATIONS = {
    # Plantas
    'apple': 'Manzana',
    'blueberry': 'Arándano',
    'cherry': 'Cereza',
    'corn': 'Maíz',
    'grape': 'Uva',
    'orange': 'Naranja',
    'peach': 'Durazno',
    'pepper': 'Pimiento',
    'potato': 'Papa',
    'raspberry': 'Frambuesa',
    'soybean': 'Soja',
    'squash': 'Calabaza',
    'strawberry': 'Fresa',
    'tomato': 'Tomate',
}

DISEASE_TRANSLATIONS = {
    # Enfermedades comunes
    'Apple_scab': 'Sarna del Manzano',
    'Black_rot': 'Pudrición Negra',
    'Cedar_apple_rust': 'Roya del Cedro',
    'healthy': 'Saludable',

    'Cercospora_leaf_spot': 'Mancha Foliar por Cercospora',
    'Gray_leaf_spot': 'Mancha Gris de la Hoja',
    'Cercospora_leaf_spot Gray_leaf_spot': 'Mancha Foliar/Gris (Complejab)', # Complex key from model

    'Haunglongbing': 'Enverdecimiento de los Cítricos',
    'Huanglongbing': 'Enverdecimiento de los Cítricos',
    'Haunglongbing_(Citrus_greening)': 'Enverdecimiento de los Cítricos (HLB)', # Exact model key

    'Common_rust': 'Roya Común',
    'Common_rust_': 'Roya Común', # Trailing underscore from model
    'Northern_Leaf_Blight': 'Tizón Foliar del Norte',

    'Black_Measles': 'Sarampión Negro',
    'Esca': 'Esca (Yesca)',
    'Esca_(Black_Measles)': 'Esca (Sarampión Negro)', # Exact model key
    'Leaf_blight': 'Tizón de la Hoja',
    'Leaf_blight_(Isariopsis_Leaf_Spot)': 'Tizón de la Hoja (Isariopsis)', # Exact model key
    'Isariopsis_Leaf_Spot': 'Mancha Foliar por Isariopsis',

    'Bacterial_spot': 'Mancha Bacteriana',

    'Early_blight': 'Tizón Temprano',
    'Late_blight': 'Tizón Tardío',

    'Leaf_Mold': 'Moho de la Hoja',
    'Septoria_leaf_spot': 'Mancha Foliar por Septoria',
    'Spider_mites': 'Ácaros Arañas',
    'Two_spotted_spider_mite': 'Ácaros Arañas',
    'Spider_mites Two-spotted_spider_mite': 'Ácaros Arañas (Dos Puntos)', # Complex key from model
    'Target_Spot': 'Mancha Anular',
    'Tomato_Yellow_Leaf_Curl_Virus': 'Virus del Enrollamiento Amarillo',
    'Tomato_mosaic_virus': 'Virus del Mosaico del Tomate',
    'Leaf_scorch': 'Quemadura de la Hoja', # Strawberry specific

    'Powdery_mildew': 'Oídio',
}


def translate_class_name(class_name: str) -> dict:
    """
    Traduce el nombre de la clase del inglés al español

    Args:
        class_name: Nombre de la clase en formato "planta___enfermedad" o "planta__enfermedad"

    Returns:
        Diccionario con traducciones
    """
    # Intentar separar por 3 guiones bajos (formato del modelo nuevo)
    parts = class_name.split('___')
    
    # Si no funciona, intentar con 2 guiones bajos (formato antiguo/legacy)
    if len(parts) != 2:
        parts = class_name.split('__')

    if len(parts) != 2:
        # Si no tiene el formato esperado, devolver sin traducir
        return {
            'original': class_name,
            'spanish': class_name,
            'plant': class_name,
            'disease': '',
            'formatted': class_name
        }

    plant_en = parts[0]
    disease_en = parts[1]

    # Traducir planta (normalizar a minúsculas para búsqueda)
    plant_es = PLANT_TRANSLATIONS.get(plant_en.lower(), plant_en.capitalize())

    # Lógica de búsqueda de enfermedad robusta
    # 1. Búsqueda exacta (tal cual viene del modelo)
    disease_es = DISEASE_TRANSLATIONS.get(disease_en)

    # 2. Búsqueda reemplazando espacios con guiones bajos
    if not disease_es:
        alt_key = disease_en.replace(' ', '_')
        disease_es = DISEASE_TRANSLATIONS.get(alt_key)

    # 3. Búsqueda intentando normalizar mayúsculas/minúsculas
    if not disease_es:
        disease_map_lower = {k.lower(): v for k, v in DISEASE_TRANSLATIONS.items()}
        disease_es = disease_map_lower.get(disease_en.lower())
        
    # 4. Busqueda con reemplazo de espacios en lower case
    if not disease_es:
         # Crear mapa de claves en minúsculas para fallback
        disease_map_lower = {k.lower(): v for k, v in DISEASE_TRANSLATIONS.items()}
        disease_es = disease_map_lower.get(disease_en.lower().replace(' ', '_'))

    # 5. Si aún no encuentra, usar el nombre en inglés pero formateado
    if not disease_es:
        # Limpiar un poco el nombre en inglés para que se vea mejor si no hay traducción
        disease_es = disease_en.replace('_', ' ').replace('(', '').replace(')', '')

    # Formato final
    formatted = f"{plant_es} - {disease_es}"

    return {
        'original': class_name,
        'spanish': formatted,
        'plant': plant_es,
        'disease': disease_es,
        'plant_en': plant_en,
        'disease_en': disease_en
    }


def get_all_translations() -> dict:
    """
    Retorna todas las traducciones disponibles
    """
    return {
        'plants': PLANT_TRANSLATIONS,
        'diseases': DISEASE_TRANSLATIONS
    }


# Ejemplo de uso
if __name__ == "__main__":
    # Ejemplos de traducción
    examples = [
        "tomato__Late_blight",
        "apple__Apple_scab",        # Should work with new key 'Apple_scab'
        "potato__Early_blight",
        "corn__healthy",
        "apple__Apple scab",        # Should work with space to underscore mapping
        "grape__Black_Measles",
        "orange__Haunglongbing"     # Should work with typo key
    ]

    print("Ejemplos de traducción:\n")
    for example in examples:
        result = translate_class_name(example)
        print(f"Original: {result['original']}")
        print(f"Español:  {result['spanish']}")
        print(f"Planta:   {result['plant']}")
        print(f"Enfermedad: {result['disease']}")
        print("-" * 50)