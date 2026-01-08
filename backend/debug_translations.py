from translations import translate_class_name, DISEASE_TRANSLATIONS

def debug():
    print("--- DEBUGGING TRANSLATIONS ---")
    
    # Test cases based on user report: "grape - Black rot" -> "Uva - Black rot"
    # This implies input might be "grape__Black rot" or "grape__Black_rot"
    
    test_inputs = [
        "Apple___Apple_scab",
        "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
        "Grape___Esca_(Black_Measles)",
        "Grape___Black_rot",
        "Orange___Haunglongbing_(Citrus_greening)",
        "Tomato___Spider_mites Two-spotted_spider_mite",
        "Corn_(maize)___Common_rust_",  # Trailing underscore
        "grape__Black rot" # Legacy format check
    ]
    
    # Check if 'Black_rot' is actually in the dict
    print(f"Is 'Black_rot' in dict? {'Black_rot' in DISEASE_TRANSLATIONS}")
    print(f"Value for 'Black_rot': {DISEASE_TRANSLATIONS.get('Black_rot')}")

    for inp in test_inputs:
        print(f"\nTesting input: '{inp}'")
        res = translate_class_name(inp)
        print(f"Result Spanish: '{res['spanish']}'")
        print(f"Plant ES: '{res['plant']}'")
        print(f"Disease ES: '{res['disease']}'")
        
        if res['disease'] == 'Black rot' or res['disease'] == 'Black_rot':
            print("❌ FAILED to translate disease")
        else:
            print("✅ SUCCESS")

if __name__ == "__main__":
    debug()
