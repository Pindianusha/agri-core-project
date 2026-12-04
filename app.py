# app.py (Enhanced Flask backend with Material UI support)
from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import os
from crop_data import CROPS_INFO

app = Flask(__name__)
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0

# Base directory for safe pickle loading
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load model, scaler, and label encoder
model = joblib.load(os.path.join(BASE_DIR, 'crop_model.pkl'))
scaler = joblib.load(os.path.join(BASE_DIR, 'scaler.pkl'))
label_encoder = joblib.load(os.path.join(BASE_DIR, 'label_encoder.pkl'))

def analyze_soil(n, p, k, ph):
    """Generate agronomic soil diagnostic tags."""
    diagnostics = {}
    
    # Nitrogen analysis
    if n < 50:
        diagnostics['n_status'] = {'level': 'Low', 'color': 'warning', 'note': 'Consider adding organic compost or urea'}
    elif n <= 100:
        diagnostics['n_status'] = {'level': 'Optimal', 'color': 'success', 'note': 'Balanced nitrogen for vigorous vegetative growth'}
    else:
        diagnostics['n_status'] = {'level': 'High', 'color': 'info', 'note': 'High nitrogen, ideal for leafy biomass or heavy feeders'}

    # Phosphorus analysis
    if p < 30:
        diagnostics['p_status'] = {'level': 'Low', 'color': 'warning', 'note': 'Root development may be stunted'}
    elif p <= 75:
        diagnostics['p_status'] = {'level': 'Optimal', 'color': 'success', 'note': 'Great for root strength and early blooming'}
    else:
        diagnostics['p_status'] = {'level': 'Rich', 'color': 'info', 'note': 'Abundant phosphorus reserves'}

    # Potassium analysis
    if k < 30:
        diagnostics['k_status'] = {'level': 'Low', 'color': 'warning', 'note': 'Supplement with potash for disease resistance'}
    elif k <= 85:
        diagnostics['k_status'] = {'level': 'Optimal', 'color': 'success', 'note': 'Strong cellular walls and drought resilience'}
    else:
        diagnostics['k_status'] = {'level': 'High', 'color': 'info', 'note': 'High potassium, ideal for heavy fruit setting'}

    # pH analysis
    if ph < 5.5:
        diagnostics['ph_status'] = {'level': 'Acidic', 'color': 'warning', 'note': 'Acidic soil; lime application may be required'}
    elif ph <= 7.5:
        diagnostics['ph_status'] = {'level': 'Near Neutral / Ideal', 'color': 'success', 'note': 'Optimum pH for high nutrient bioavailability'}
    else:
        diagnostics['ph_status'] = {'level': 'Alkaline', 'color': 'warning', 'note': 'Alkaline soil; consider sulfur or acidifying mulch'}

    return diagnostics

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/chatbot')
def chatbot():
    return render_template('chatbot.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Support both JSON payload and URL-encoded form data
        if request.is_json:
            data = request.get_json()
        else:
            data = request.form

        n = float(data.get('N', 0))
        p = float(data.get('P', 0))
        k = float(data.get('K', 0))
        temp = float(data.get('temperature', 0))
        humidity = float(data.get('humidity', 0))
        ph = float(data.get('ph', 0))
        rainfall = float(data.get('rainfall', 0))

        features = [n, p, k, temp, humidity, ph, rainfall]
        features_scaled = scaler.transform([features])

        # Get probabilities for top recommendations
        top_alternatives = []
        confidence = 95.0
        
        if hasattr(model, 'predict_proba'):
            probabilities = model.predict_proba(features_scaled)[0]
            top_indices = np.argsort(probabilities)[::-1]
            
            primary_index = top_indices[0]
            crop_key = label_encoder.inverse_transform([primary_index])[0]
            confidence = round(float(probabilities[primary_index]) * 100, 1)

            # Gather top 3 alternatives
            for idx in top_indices[1:4]:
                alt_prob = round(float(probabilities[idx]) * 100, 1)
                if alt_prob >= 0.5:
                    alt_key = label_encoder.inverse_transform([idx])[0]
                    alt_meta = CROPS_INFO.get(alt_key, {})
                    top_alternatives.append({
                        'key': alt_key,
                        'name': alt_meta.get('name', alt_key.capitalize()),
                        'emoji': alt_meta.get('emoji', '🌱'),
                        'confidence': alt_prob,
                        'category': alt_meta.get('category', 'Crop')
                    })
        else:
            prediction = model.predict(features_scaled)
            crop_key = label_encoder.inverse_transform(prediction)[0]

        crop_details = CROPS_INFO.get(crop_key, {
            'name': crop_key.capitalize(),
            'emoji': '🌾',
            'category': 'General Crop',
            'image': 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
            'tagline': 'Optimal crop match based on soil composition and climatic parameters.',
            'season': 'Standard Season',
            'water_need': 'Moderate',
            'duration': '90 - 120 days',
            'soil_type': 'Loamy',
            'optimal_ph': '6.0 - 7.0',
            'market_value': 'Good',
            'tips': 'Ensure proper soil aeration, timely fertilization, and pest management.'
        })

        soil_diagnostics = analyze_soil(n, p, k, ph)

        return jsonify({
            'status': 'success',
            'crop': crop_key,
            'details': crop_details,
            'confidence': confidence,
            'alternatives': top_alternatives,
            'diagnostics': soil_diagnostics,
            'inputs': {
                'N': n,
                'P': p,
                'K': k,
                'temperature': temp,
                'humidity': humidity,
                'ph': ph,
                'rainfall': rainfall
            }
        })

    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 400

@app.route('/api/crops', methods=['GET'])
def get_all_crops():
    """Return all 22 crop profiles for the encyclopedia."""
    crop_list = []
    for key, info in CROPS_INFO.items():
        item = info.copy()
        item['key'] = key
        crop_list.append(item)
    return jsonify({'crops': crop_list})

@app.route('/api/presets', methods=['GET'])
def get_presets():
    """Preset soil samples for quick 1-click testing."""
    presets = [
        {
            'title': 'Rice Paddy (Tropical Monsoon)',
            'crop': 'rice',
            'emoji': '🌾',
            'params': {'N': 90, 'P': 42, 'K': 43, 'temperature': 24.5, 'humidity': 82.0, 'ph': 6.5, 'rainfall': 240.0}
        },
        {
            'title': 'Highland Coffee (Volcanic Mist)',
            'crop': 'coffee',
            'emoji': '☕',
            'params': {'N': 100, 'P': 28, 'K': 30, 'temperature': 25.5, 'humidity': 58.0, 'ph': 6.8, 'rainfall': 160.0}
        },
        {
            'title': 'Temperate Orchard (Apple)',
            'crop': 'apple',
            'emoji': '🍎',
            'params': {'N': 20, 'P': 135, 'K': 200, 'temperature': 22.0, 'humidity': 92.0, 'ph': 5.9, 'rainfall': 110.0}
        },
        {
            'title': 'Black Soil Plains (Cotton)',
            'crop': 'cotton',
            'emoji': '☁️',
            'params': {'N': 120, 'P': 45, 'K': 20, 'temperature': 24.0, 'humidity': 80.0, 'ph': 6.9, 'rainfall': 80.0}
        },
        {
            'title': 'Sandy Riverbed (Watermelon)',
            'crop': 'watermelon',
            'emoji': '🍉',
            'params': {'N': 100, 'P': 18, 'K': 50, 'temperature': 26.0, 'humidity': 85.0, 'ph': 6.5, 'rainfall': 50.0}
        },
        {
            'title': 'Golden Corn (Maize Grain)',
            'crop': 'maize',
            'emoji': '🌽',
            'params': {'N': 80, 'P': 48, 'K': 20, 'temperature': 23.5, 'humidity': 65.0, 'ph': 6.2, 'rainfall': 95.0}
        }
    ]
    return jsonify({'presets': presets})

if __name__ == '__main__':
    app.run(debug=True, port=5000)