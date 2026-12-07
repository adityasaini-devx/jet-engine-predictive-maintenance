# ✈️ NASA Jet Engine Predictive Maintenance (C-MAPSS FD001)

An end-to-end Machine Learning system that predicts the **Remaining Useful Life (RUL)** of turbofan jet engines from multivariate sensor telemetry, complete with a **FastAPI** inference backend and a space-themed **Mission Control HUD**.

## 🎯 Key Engineering Highlights
- **Leakage-Free Validation:** Split strictly by `unit_id` (Engines 1–80 train, 81–100 validation) instead of random splitting.
- **Domain Feature Engineering:** Applied piecewise-linear RUL capping (125 cycles) and per-engine 5-cycle rolling averages (`min_periods=1`) on top drifting sensors (`s_2`, `s_4`, `s_11`, `s_12`).
- **Unsupervised Diagnostics:** Compressed 18 active sensors into 2D via **PCA** (capturing **78.15%** variance) and flagged sensor outliers using **DBSCAN**.
- **Production Pipeline:** Bundled `StandardScaler` + `GradientBoostingRegressor` into a single `joblib` artifact served via FastAPI.

## 📊 Model Benchmarks

| Model | Validation RMSE (Cycles) | Validation R² |
| :--- | :---: | :---: |
| **Gradient Boosting (Selected)** | **18.61** | **0.7968** |
| XGBoost | 18.76 | 0.7934 |
| Random Forest | 18.85 | 0.7915 |
| Neural Network (MLP) | 19.17 | 0.7844 |
| Decision Tree | 19.75 | 0.7710 |
| Linear Regression | 20.93 | 0.7430 |

### Official Unseen NASA Test Set (`test_FD001.txt`)
- **Test RMSE:** `18.98` cycles
- **Test R²:** `0.7914`
- **Val-to-Test Gap:** `0.37` cycles (strong generalization, zero overfitting)

## 🖼️ Visual Diagnostics
- `assets/pca_health_map.png` — 2D PCA degradation gradient
- `assets/dbscan_anomalies.png` — DBSCAN sensor outlier detection
- `assets/model_comparison_rmse.png` — 6-model benchmark chart
- `assets/test_set_evaluation.png` — Actual vs. Predicted RUL across 100 unseen engines

## 🚀 Run Locally
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Start the FastAPI server
uvicorn main:app --reload
