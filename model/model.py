import os
import joblib
import numpy as np
from keras.models import load_model

from model.positional_encoding import PositionalEncoding  # Use absolute import

# ✅ Base directory for consistent path resolution
basedir = os.path.dirname(__file__)

# ✅ Load model with custom layer
model = load_model(
    os.path.join(basedir, "best_model.keras"),
    custom_objects={"PositionalEncoding": PositionalEncoding}
)

# ✅ Load scaler and label encoder
scaler = joblib.load(os.path.join(basedir, "scaler.pkl"))
label_encoder = joblib.load(os.path.join(basedir, "label_encoder.pkl"))

print("✅ Model, scaler, and label encoder loaded.")
