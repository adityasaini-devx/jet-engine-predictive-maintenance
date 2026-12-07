from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="NASA Jet Engine Predictive Maintenance API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = Path("models/engine_rul_model.pkl")
model = joblib.load(MODEL_PATH)

class EngineInput(BaseModel):
    setting_1: float = -0.0007
    setting_2: float = -0.0004
    s_2: float = 642.5
    s_3: float = 1589.7
    s_4: float = 1400.6
    s_6: float = 21.61
    s_7: float = 554.36
    s_8: float = 2388.06
    s_9: float = 9046.19
    s_11: float = 47.47
    s_12: float = 521.66
    s_13: float = 2388.02
    s_14: float = 8138.62
    s_15: float = 8.4196
    s_17: float = 392.0
    s_20: float = 39.06
    s_21: float = 23.419
    s_2_rolls: float = 642.4
    s_4_rolls: float = 1400.2
    s_11_rolls: float = 47.45
    s_12_rolls: float = 521.70


@app.get("/")
def home():
    return {"message": "NASA Predictive Maintenance API is running!"}

@app.post("/predict")
def predict_rul(data: EngineInput):
    input_df = pd.DataFrame([data.model_dump()])
    predicted_rul = float(model.predict(input_df)[0])
    predicted_rul = max(0.0, round(predicted_rul, 1))

    if predicted_rul <= 30:
        status = "Critical"
        action = "Ground aircraft and schedule immidate maintenance."
    elif predicted_rul <= 60:
        status = "Warning"
        action = "Monitor closely and plan maintenance within the next few flights."
    else:
        status = "Healthy"
        action = "Normal operation. No maintenance required."
    return {
        "predicted_rul_cycles": predicted_rul,
        "status": status,
        "recommended_action": action,
    }