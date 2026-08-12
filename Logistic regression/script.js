const MODEL_PRESETS = {
    full: {
        name: "FULL DATASET MODEL",
        description: "Trained on all 71 centuries in goat.csv (Notebook Cell 39 & virat_logistic_regression_model.npy)",
        w1: 1.0141075131990551, 
        w2: 0.7829063146155468, 
        bias: 1.624183863265624  
    },
    split: {
        name: "TRAIN-TEST SPLIT MODEL",
        description: "Trained on 80% train split (54 matches) (Notebook Cell 68)",
        w1: 0.93606953,
        w2: 0.82988027,
        bias: 1.6540639084521414
    }
};
let currentPresetKey = 'full';
let selectedCentury = 1;  // 1 = Century, 0 = No Century
let selectedLocation = 0; // 0 = India, 1 = Outside India
function sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
}
function predict(century, location, presetKey = currentPresetKey) {
    const model = MODEL_PRESETS[presetKey];
    const z = (model.w1 * century) + (model.w2 * location) + model.bias;
    const prob = sigmoid(z);
    const isWin = prob >= 0.5 ? 1 : 0;

    return {
        century,
        location,
        z,
        prob,
        isWin,
        model
    };
}
function updateCenturySelection(val) {
    selectedCentury = parseInt(val, 10);
    
    // Update active class on toggle radio labels
    document.getElementById('label-century-1').classList.toggle('active', selectedCentury === 1);
    document.getElementById('label-century-0').classList.toggle('active', selectedCentury === 0);

    runPrediction();
}
function updateLocationSelection(val) {
    selectedLocation = parseInt(val, 10);
    document.getElementById('label-location-0').classList.toggle('active', selectedLocation === 0);
    document.getElementById('label-location-1').classList.toggle('active', selectedLocation === 1);

    runPrediction();
}
function setModelPreset(presetKey) {
    currentPresetKey = presetKey;

    document.getElementById('btn-preset-full').classList.toggle('active', presetKey === 'full');
    document.getElementById('btn-preset-split').classList.toggle('active', presetKey === 'split');

    const model = MODEL_PRESETS[presetKey];
    document.getElementById('model-preset-tag').innerText = model.name;
    document.getElementById('param-w1').innerText = model.w1.toFixed(8);
    document.getElementById('param-w2').innerText = model.w2.toFixed(8);
    document.getElementById('param-bias').innerText = model.bias.toFixed(8);

    runPrediction();
}
function runPrediction() {
    const res = predict(selectedCentury, selectedLocation, currentPresetKey);
    const probPct = (res.prob * 100).toFixed(1);
    const probPctFull = (res.prob * 100).toFixed(2);
    document.getElementById('probability-val').innerText = `${probPct}%`;
    const badgeEl = document.getElementById('prediction-badge');
    if (res.isWin === 1) {
        badgeEl.innerText = 'PREDICTION: INDIA WINS';
        badgeEl.className = 'prediction-badge win';
    } else {
        badgeEl.innerText = 'PREDICTION: INDIA DOES NOT WIN';
        badgeEl.className = 'prediction-badge not-win';
    }
    document.getElementById('gauge-fill').style.width = `${Math.min(100, Math.max(0, res.prob * 100))}%`;
    document.getElementById('summary-century').innerText = res.century === 1 ? 'YES (1)' : 'NO (0)';
    document.getElementById('summary-location').innerText = res.location === 0 ? 'INDIA (0)' : 'OUTSIDE INDIA (1)';
    document.getElementById('summary-z').innerText = res.z.toFixed(4);
    document.getElementById('summary-class').innerText = res.isWin === 1 ? 'INDIA WINS (1)' : 'INDIA DOES NOT WIN (0)';
    const w1Str = res.model.w1.toFixed(4);
    const w2Str = res.model.w2.toFixed(4);
    const bStr = res.model.bias.toFixed(4);
    const zStr = res.z.toFixed(4);

    document.getElementById('calc-step-1').innerHTML = 
        `z = (${w1Str} × ${res.century}) + (${w2Str} × ${res.location}) + ${bStr}`;
    document.getElementById('calc-step-2').innerHTML = 
        `z = ${(res.model.w1 * res.century).toFixed(4)} + ${(res.model.w2 * res.location).toFixed(4)} + ${bStr} = ${zStr}`;
    document.getElementById('calc-step-3').innerHTML = 
        `P = 1 / (1 + e<sup>-${zStr}</sup>) = ${res.prob.toFixed(6)} (${probPctFull}%)`;
    document.getElementById('calc-step-4').innerHTML = 
        `${res.prob.toFixed(4)} ≥ 0.50 → Prediction = ${res.isWin} (${res.isWin === 1 ? 'INDIA WINS' : 'INDIA DOES NOT WIN'})`;
}
function renderCharts() {
    renderWinRateChart();
    renderVenueChart();
    renderMatrixChart();
}
function renderWinRateChart() {
    const container = document.getElementById('chart-winrate');
    const svg = `
    <svg viewBox="0 0 400 200" width="100%" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1a1a1e" rx="6" />
        
        <!-- Y Gridlines & Labels -->
        <line x1="60" y1="30" x2="360" y2="30" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="34" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">100%</text>

        <line x1="60" y1="75" x2="360" y2="75" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="79" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">75%</text>

        <line x1="60" y1="120" x2="360" y2="120" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="124" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">50%</text>

        <line x1="60" y1="165" x2="360" y2="165" stroke="#3f3f46" />
        <text x="50" y="169" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">0%</text>

        <!-- Bar 1: Win % With Century (69.01%) -> height = 0.6901 * 135 = 93.16 -> y = 165 - 93.16 = 71.84 -->
        <rect x="110" y="71.8" width="60" height="93.2" fill="#ffffff" rx="4" />
        <text x="140" y="62" fill="#ffffff" font-size="12" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">69.0%</text>
        <text x="140" y="183" fill="#a1a1aa" font-size="11" font-family="Inter" text-anchor="middle">With Century</text>

        <!-- Bar 2: Dataset Total (71 matches) -->
        <rect x="230" y="71.8" width="60" height="93.2" fill="#3f3f46" rx="4" />
        <text x="260" y="62" fill="#a1a1aa" font-size="12" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">69.0%</text>
        <text x="260" y="183" fill="#a1a1aa" font-size="11" font-family="Inter" text-anchor="middle">Overall Dataset</text>
    </svg>`;
    container.innerHTML = svg;
}
function renderVenueChart() {
    const container = document.getElementById('chart-venue');
    const svg = `
    <svg viewBox="0 0 400 200" width="100%" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1a1a1e" rx="6" />
        
        <!-- Y Gridlines -->
        <line x1="60" y1="30" x2="360" y2="30" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="34" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">100%</text>

        <line x1="60" y1="75" x2="360" y2="75" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="79" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">75%</text>

        <line x1="60" y1="120" x2="360" y2="120" stroke="#27272a" stroke-dasharray="4" />
        <text x="50" y="124" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">50%</text>

        <line x1="60" y1="165" x2="360" y2="165" stroke="#3f3f46" />
        <text x="50" y="169" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">0%</text>

        <!-- Bar 1: Home (78.13%) -> height = 0.7813 * 135 = 105.47 -> y = 165 - 105.47 = 59.53 -->
        <rect x="110" y="59.5" width="60" height="105.5" fill="#ffffff" rx="4" />
        <text x="140" y="50" fill="#ffffff" font-size="12" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">78.1%</text>
        <text x="140" y="183" fill="#a1a1aa" font-size="11" font-family="Inter" text-anchor="middle">India (Home)</text>

        <!-- Bar 2: Away (61.54%) -> height = 0.6154 * 135 = 83.08 -> y = 165 - 83.08 = 81.92 -->
        <rect x="230" y="81.9" width="60" height="83.1" fill="#71717a" rx="4" />
        <text x="260" y="72" fill="#d4d4d8" font-size="12" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">61.5%</text>
        <text x="260" y="183" fill="#a1a1aa" font-size="11" font-family="Inter" text-anchor="middle">Outside India</text>
    </svg>`;
    container.innerHTML = svg;
}
function renderMatrixChart() {
    const container = document.getElementById('chart-matrix');
    const svg = `
    <svg viewBox="0 0 800 220" width="100%" height="220" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1a1a1e" rx="6" />

        <!-- Grid Axis -->
        <line x1="80" y1="170" x2="740" y2="170" stroke="#3f3f46" />
        
        <!-- Y Grid lines -->
        <line x1="80" y1="30" x2="740" y2="30" stroke="#27272a" stroke-dasharray="4" />
        <text x="70" y="34" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">40 Matches</text>

        <line x1="80" y1="100" x2="740" y2="100" stroke="#27272a" stroke-dasharray="4" />
        <text x="70" y="104" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">20 Matches</text>

        <text x="70" y="174" fill="#71717a" font-size="10" font-family="JetBrains Mono" text-anchor="end">0</text>

        <!-- Category 1: Century + India (32 matches: 25 Won, 7 Lost/Draw) -->
        <!-- Won Bar: 25/40 * 140 = 87.5px -> y = 170 - 87.5 = 82.5 -->
        <rect x="130" y="82.5" width="45" height="87.5" fill="#ffffff" rx="3" />
        <text x="152.5" y="75" fill="#ffffff" font-size="11" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">25 Won</text>
        <!-- Non-won Bar: 7/40 * 140 = 24.5px -> y = 170 - 24.5 = 145.5 -->
        <rect x="180" y="145.5" width="45" height="24.5" fill="#3f3f46" rx="3" />
        <text x="202.5" y="138" fill="#a1a1aa" font-size="11" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">7 Non-win</text>

        <text x="177.5" y="195" fill="#ffffff" font-size="12" font-weight="600" font-family="Inter" text-anchor="middle">Century + India (32)</text>

        <!-- Category 2: Century + Outside India (39 matches: 24 Won, 15 Lost/Draw) -->
        <!-- Won Bar: 24/40 * 140 = 84px -> y = 170 - 84 = 86 -->
        <rect x="330" y="86" width="45" height="84" fill="#ffffff" rx="3" />
        <text x="352.5" y="78" fill="#ffffff" font-size="11" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">24 Won</text>
        <!-- Non-won Bar: 15/40 * 140 = 52.5px -> y = 170 - 52.5 = 117.5 -->
        <rect x="380" y="117.5" width="45" height="52.5" fill="#3f3f46" rx="3" />
        <text x="402.5" y="110" fill="#a1a1aa" font-size="11" font-weight="700" font-family="JetBrains Mono" text-anchor="middle">15 Non-win</text>

        <text x="377.5" y="195" fill="#ffffff" font-size="12" font-weight="600" font-family="Inter" text-anchor="middle">Century + Outside India (39)</text>

        <!-- Category 3: No Century + India (0) -->
        <rect x="530" y="169" width="45" height="1" fill="#27272a" />
        <text x="552.5" y="160" fill="#71717a" font-size="11" font-family="JetBrains Mono" text-anchor="middle">0</text>
        <text x="552.5" y="195" fill="#71717a" font-size="12" font-family="Inter" text-anchor="middle">No Century + India (0)</text>

        <!-- Category 4: No Century + Outside India (0) -->
        <rect x="670" y="169" width="45" height="1" fill="#27272a" />
        <text x="692.5" y="160" fill="#71717a" font-size="11" font-family="JetBrains Mono" text-anchor="middle">0</text>
        <text x="692.5" y="195" fill="#71717a" font-size="12" font-family="Inter" text-anchor="middle">No Century + Outside (0)</text>
    </svg>`;
    container.innerHTML = svg;
}
document.addEventListener('DOMContentLoaded', () => {
    runPrediction();
    renderCharts();
});
