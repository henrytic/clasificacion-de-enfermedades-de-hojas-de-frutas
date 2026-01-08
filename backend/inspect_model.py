import torch
import sys

def inspect_model_classes():
    try:
        checkpoint_path = "models/final_model_19.pth"
        print(f"Loading checkpoint from {checkpoint_path}...")
        
        # Load checkpoint (map to cpu to avoid cuda errors if not available)
        checkpoint = torch.load(checkpoint_path, map_location='cpu')
        
        if 'class_names' in checkpoint:
            class_names = checkpoint['class_names']
            print("\n--- CLASS NAMES FOUND IN MODEL ---")
            for i, name in enumerate(class_names):
                print(f"{i}: '{name}'")
                
                # Check for hidden characters
                if name != name.strip():
                    print(f"   WARNING: Name has leading/trailing whitespace!")
                if ' ' in name:
                    print(f"   NOTE: Name contains space")
                if '\xa0' in name:
                    print(f"   WARNING: Name contains non-breaking space (\\xa0)!")
                    
        else:
            print("❌ 'class_names' key not found in checkpoint!")
            print(f"Keys found: {checkpoint.keys()}")

    except Exception as e:
        print(f"❌ Error loading model: {e}")

if __name__ == "__main__":
    inspect_model_classes()
