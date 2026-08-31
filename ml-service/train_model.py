import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import pickle
import json

np.random.seed(42)
N = 12000

CITY_BASE = {
    'mumbai': 38000, 'delhi': 25000, 'bangalore': 28000, 'pune': 20000,
    'hyderabad': 22000, 'chennai': 18000, 'kolkata': 14000, 'ahmedabad': 13000,
    'noida': 18000, 'gurgaon': 32000, 'jaipur': 11000, 'surat': 10000,
    'lucknow': 9000, 'kochi': 16000, 'chandigarh': 14000,
}

BHK_MULT = {
    '1RK': 0.50, '1BHK': 0.65, '2BHK': 1.00,
    '3BHK': 1.55, '4BHK': 2.10, '4+BHK': 2.80,
}

FURNISH_MULT = {
    'UNFURNISHED': 0.82, 'SEMI_FURNISHED': 1.00, 'FULLY_FURNISHED': 1.28,
}

CITIES = list(CITY_BASE.keys())
BHKS = list(BHK_MULT.keys())
FURNISHINGS = list(FURNISH_MULT.keys())

BHK_AREA = {
    '1RK': (250, 450), '1BHK': (400, 700), '2BHK': (650, 1100),
    '3BHK': (950, 1600), '4BHK': (1400, 2200), '4+BHK': (2000, 3500),
}

rows = []
for _ in range(N):
    city    = np.random.choice(CITIES, p=[0.14,0.12,0.14,0.10,0.09,0.08,0.07,0.05,0.06,0.06,0.03,0.02,0.02,0.01,0.01])
    bhk     = np.random.choice(BHKS, p=[0.05,0.20,0.38,0.25,0.08,0.04])
    furnish = np.random.choice(FURNISHINGS, p=[0.30,0.42,0.28])
    area    = int(np.random.uniform(*BHK_AREA[bhk]))
    floor   = int(np.random.randint(0, 22))

    base = CITY_BASE[city]
    rent = (
        base * BHK_MULT[bhk] * FURNISH_MULT[furnish]
        * (area / 900)
        * (1 + floor * 0.007)
        * np.random.uniform(0.88, 1.14)
    )
    rent = max(4000, round(rent / 500) * 500)
    rows.append({'city': city, 'bhkConfig': bhk, 'areaSqft': area, 'furnishing': furnish, 'floorNumber': floor, 'monthlyRent': rent})

df = pd.DataFrame(rows)
print(f"Dataset shape: {df.shape}")
print(df.groupby('city')['monthlyRent'].mean().sort_values(ascending=False).round(0))

encoders = {}
for col in ['city', 'bhkConfig', 'furnishing']:
    le = LabelEncoder()
    df[col + '_enc'] = le.fit_transform(df[col])
    encoders[col] = le

feature_cols = ['city_enc', 'bhkConfig_enc', 'areaSqft', 'furnishing_enc', 'floorNumber']
X = df[feature_cols].values
y = df['monthlyRent'].values

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=200, max_depth=12, min_samples_leaf=3, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

preds = model.predict(X_test)
mae = mean_absolute_error(y_test, preds)
r2  = r2_score(y_test, preds)
print(f"\n✅ Model trained — MAE: ₹{mae:,.0f}  |  R²: {r2:.3f}")

with open('model.pkl', 'wb') as f:
    pickle.dump(model, f)
with open('encoders.pkl', 'wb') as f:
    pickle.dump(encoders, f)

valid_cities = sorted(CITIES)
with open('valid_values.json', 'w') as f:
    json.dump({'cities': valid_cities, 'bhkConfigs': BHKS, 'furnishings': FURNISHINGS}, f, indent=2)

print("✅ Saved model.pkl, encoders.pkl, valid_values.json")
print("Now run: uvicorn app:app --reload --port 8000")