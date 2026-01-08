from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
import torch
import torch.nn.functional as F
from transformers import ViTForImageClassification
import albumentations as A
from albumentations.pytorch import ToTensorV2
from PIL import Image
import numpy as np
import io
import logging
from pathlib import Path
import uvicorn
from translations import translate_class_name, get_all_translations

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Plant Disease Classification API",
    description="API for predicting plant diseases using Vision Transformer",
    version="1.0.0"
)

# CORS configuration - Allow all origins for now (configure properly in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for model
model = None
class_names = None
idx_to_class = None
transform = None
device = None
config = None


class PredictionResponse(BaseModel):
    """Response model for predictions"""
    success: bool
    predictions: List[Dict[str, Any]]
    top_prediction: Dict[str, Any]
    message: Optional[str] = None


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    model_loaded: bool
    device: str
    num_classes: int


#def load_model(checkpoint_path: str = "models/final_model_19.pth"):
def load_model(checkpoint_path: str = "models/final_model_19.pth"):
    """
    Load the trained Vision Transformer model

    Args:
        checkpoint_path: Path to the saved model checkpoint
    """
    global model, class_names, idx_to_class, transform, device, config

    try:
        # Set device
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        logger.info(f"Using device: {device}")

        # Load checkpoint
        logger.info(f"Loading model from {checkpoint_path}...")
        checkpoint = torch.load(checkpoint_path, map_location=device)

        # Extract configuration
        config = checkpoint['config']
        class_names = checkpoint['class_names']
        idx_to_class = checkpoint['idx_to_class']

        # Load model
        model = ViTForImageClassification.from_pretrained(
            config['model_name'],
            num_labels=config['num_classes'],
            ignore_mismatched_sizes=True
        )
        model.load_state_dict(checkpoint['model_state_dict'])
        model.to(device)
        model.eval()

        # Setup transforms
        transform = A.Compose([
            A.Resize(config['image_size'], config['image_size']),
            A.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
            ToTensorV2()
        ])

        logger.info(f"✅ Model loaded successfully!")
        logger.info(f"   Classes: {config['num_classes']}")
        logger.info(f"   Image size: {config['image_size']}x{config['image_size']}")

        return True

    except Exception as e:
        logger.error(f"❌ Error loading model: {e}")
        return False


@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    success = load_model()
    if not success:
        logger.warning("⚠️  Model not loaded. Please place 'final_model.pth' in 'models/' directory")


@app.get("/", response_model=dict)
async def root():
    """Root endpoint"""
    return {
        "message": "Plant Disease Classification API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "predict": "/predict",
            "classes": "/classes",
            "docs": "/docs"
        }
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy" if model is not None else "model_not_loaded",
        model_loaded=model is not None,
        device=str(device) if device else "unknown",
        num_classes=len(class_names) if class_names else 0
    )


@app.get("/classes", response_model=dict)
async def get_classes():
    """Get list of all disease classes"""
    if class_names is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    return {
        "num_classes": len(class_names),
        "classes": class_names
    }


@app.get("/translations", response_model=dict)
async def get_translations():
    """Get Spanish translations for all disease classes"""
    if class_names is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    translations = {}
    for class_name in class_names:
        translations[class_name] = translate_class_name(class_name)

    return {
        "num_classes": len(class_names),
        "translations": translations,
        "available_languages": ["en", "es"]
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(
    file: UploadFile = File(...),
    top_k: int = 5
):
    """
    Predict plant disease from uploaded image

    Args:
        file: Image file (JPEG, PNG)
        top_k: Number of top predictions to return (default: 5)

    Returns:
        Prediction results with probabilities
    """

    # Check if model is loaded
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please contact administrator."
        )

    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Please upload an image."
        )

    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        image_np = np.array(image)

        # Get image dimensions for logging
        original_size = image.size
        logger.info(f"Processing image: {file.filename} ({original_size[0]}x{original_size[1]})")

        # Transform image
        transformed = transform(image=image_np)
        image_tensor = transformed['image'].unsqueeze(0).to(device)

        # Predict
        with torch.no_grad():
            logits = model(pixel_values=image_tensor).logits
            probs = F.softmax(logits, dim=1)

        # Get top-k predictions
        top_k_actual = min(top_k, len(class_names))
        top_probs, top_indices = torch.topk(probs, k=top_k_actual, dim=1)
        top_probs = top_probs.cpu().numpy()[0]
        top_indices = top_indices.cpu().numpy()[0]

        # Format predictions
        predictions = []
        for idx, prob in zip(top_indices, top_probs):
            class_name_en = class_names[idx]
            translation = translate_class_name(class_name_en)

            predictions.append({
                'class_name': class_name_en,
                'class_name_es': translation['spanish'],
                'plant': translation['plant'],
                'disease': translation['disease'],
                'probability': float(prob),
                'confidence_percent': float(prob * 100)
            })

        logger.info(f"Prediction: {predictions[0]['class_name']} ({predictions[0]['confidence_percent']:.2f}%)")

        return PredictionResponse(
            success=True,
            predictions=predictions,
            top_prediction=predictions[0],
            message="Prediction successful"
        )

    except Exception as e:
        logger.error(f"Error during prediction: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image: {str(e)}"
        )


@app.post("/predict-batch", response_model=dict)
async def predict_batch(files: List[UploadFile] = File(...), top_k: int = 5):
    """
    Predict plant diseases for multiple images

    Args:
        files: List of image files
        top_k: Number of top predictions per image

    Returns:
        Batch prediction results
    """

    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    results = []

    for file in files:
        try:
            # Process each image
            contents = await file.read()
            image = Image.open(io.BytesIO(contents)).convert('RGB')
            image_np = np.array(image)

            # Transform and predict
            transformed = transform(image=image_np)
            image_tensor = transformed['image'].unsqueeze(0).to(device)

            with torch.no_grad():
                logits = model(pixel_values=image_tensor).logits
                probs = F.softmax(logits, dim=1)

            # Get top-k predictions
            top_k_actual = min(top_k, len(class_names))
            top_probs, top_indices = torch.topk(probs, k=top_k_actual, dim=1)
            top_probs = top_probs.cpu().numpy()[0]
            top_indices = top_indices.cpu().numpy()[0]

            # Format predictions
            predictions = []
            for idx, prob in zip(top_indices, top_probs):
                class_name_en = class_names[idx]
                translation = translate_class_name(class_name_en)

                predictions.append({
                    'class_name': class_name_en,
                    'class_name_es': translation['spanish'],
                    'plant': translation['plant'],
                    'disease': translation['disease'],
                    'probability': float(prob),
                    'confidence_percent': float(prob * 100)
                })

            results.append({
                'filename': file.filename,
                'success': True,
                'predictions': predictions,
                'top_prediction': predictions[0]
            })

        except Exception as e:
            results.append({
                'filename': file.filename,
                'success': False,
                'error': str(e)
            })

    return {
        'total_images': len(files),
        'successful': sum(1 for r in results if r['success']),
        'failed': sum(1 for r in results if not r['success']),
        'results': results
    }


if __name__ == "__main__":
    # Create models directory if it doesn't exist
    Path("models").mkdir(exist_ok=True)

    # Run server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
