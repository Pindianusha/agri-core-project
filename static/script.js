/**
 * AgriSense AI — Material Design 3 Interactive Frontend Engine
 */

// Global Modal & Blog Helpers (Immediately available)
window.openModal = function(modalId) {
    const m = document.getElementById(modalId);
    if (m) {
        m.classList.remove('hidden');
        m.style.display = 'flex';
    }
};

window.closeModal = function(modalId) {
    const m = document.getElementById(modalId);
    if (m) {
        m.classList.add('hidden');
        m.style.display = 'none';
    }
};

window.openBlogCreateModal = function() {
    const m = document.getElementById('blogAuthorModal');
    if (!m) return;
    const postIdEl = document.getElementById('blogPostId');
    if (postIdEl) postIdEl.value = '';
    const titleEl = document.getElementById('blogTitle');
    if (titleEl) titleEl.value = '';
    const sumEl = document.getElementById('blogSummary');
    if (sumEl) sumEl.value = '';
    const contentEl = document.getElementById('blogContent');
    if (contentEl) contentEl.value = '';
    const coverEl = document.getElementById('blogCover');
    if (coverEl) coverEl.value = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80';
    const previewEl = document.getElementById('blogCoverPreview');
    if (previewEl) previewEl.src = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80';
    
    m.classList.remove('hidden');
    m.style.display = 'flex';
};

window.handleBlogSubmit = async function(e) {
    if (e) e.preventDefault();
    const title = document.getElementById('blogTitle')?.value?.trim();
    const content = document.getElementById('blogContent')?.value?.trim();
    if (!title || !content) {
        alert('Please fill in both the article title and content.');
        return false;
    }

    const submitBtn = document.querySelector('#blogAuthorForm button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="material-symbols-outlined spin">sync</span> Saving Article...';
    }

    const payload = {
        post_id: document.getElementById('blogPostId')?.value || null,
        title: title,
        summary: document.getElementById('blogSummary')?.value?.trim() || '',
        content: content,
        category_id: document.getElementById('blogCategorySelect')?.value || null,
        crop_plot_id: document.getElementById('blogCropPlotSelect')?.value || null,
        cover_image: document.getElementById('blogCover')?.value || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
        status: document.getElementById('blogStatusSelect')?.value || 'published'
    };

    try {
        const res = await fetch('/api/blog/save/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.status === 'success') {
            if (window.showToast) window.showToast(data.message || 'Article published successfully!', 'success');
            window.closeModal('blogAuthorModal');
            setTimeout(() => {
                const targetUrl = window.location.pathname + '?tab=tab-farmer-blog';
                window.location.href = targetUrl;
            }, 500);
        } else {
            alert(data.message || 'Error saving post');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        }
    } catch(err) {
        alert('Failed to save article: ' + err.message);
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }
    return false;
};

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. Toast Notification System
    // =========================================================================
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconName = 'info';
        if (type === 'success') iconName = 'check_circle';
        if (type === 'warning') iconName = 'warning';
        if (type === 'danger') iconName = 'error';

        toast.innerHTML = `
            <span class="material-symbols-outlined">${iconName}</span>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(12px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    // =========================================================================
    // 2. Tab Navigation
    // =========================================================================
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabPanes = document.querySelectorAll('.tab-pane');

    function switchTab(targetTabId) {
        navTabs.forEach(tab => {
            const isTarget = tab.dataset.tab === targetTabId;
            tab.classList.toggle('active', isTarget);
        });

        tabPanes.forEach(pane => {
            const isTarget = pane.id === targetTabId;
            pane.classList.toggle('active', isTarget);
            pane.classList.toggle('hidden', !isTarget);
        });

        if (targetTabId === 'tab-encyclopedia' && !encyclopediaLoaded) {
            loadEncyclopedia();
        }
    }

    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.tab);
        });
    });

    // =========================================================================
    // 3. User Authentication State & Modal
    // =========================================================================
    const authModal = document.getElementById('auth-modal');
    const openAuthBtn = document.getElementById('open-auth-btn');
    const closeAuthBtn = document.getElementById('close-auth-btn');
    const authTabs = document.querySelectorAll('.auth-tab');
    const formSignIn = document.getElementById('form-signin');
    const formSignUp = document.getElementById('form-signup');
    const userChip = document.getElementById('user-chip');
    const userDisplayName = document.getElementById('user-display-name');
    const userAvatar = document.getElementById('user-avatar');
    const logoutBtn = document.getElementById('logout-btn');

    // Check localStorage for persisted user
    function checkAuth() {
        if (!openAuthBtn && !userChip) return;
        const savedUser = localStorage.getItem('agrisense_user');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                if (openAuthBtn) openAuthBtn.classList.add('hidden');
                if (userChip) userChip.classList.remove('hidden');
                if (userDisplayName) userDisplayName.textContent = user.name;
                if (userAvatar && user.avatar) userAvatar.src = user.avatar;
            } catch(e) {}
        } else {
            if (openAuthBtn) openAuthBtn.classList.remove('hidden');
            if (userChip) userChip.classList.add('hidden');
        }
    }


    function openAuthModal() {
        if (authModal) authModal.classList.remove('hidden');
    }

    function closeAuthModal() {
        if (authModal) authModal.classList.add('hidden');
    }

    if (openAuthBtn) openAuthBtn.addEventListener('click', openAuthModal);
    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeAuthModal);

    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) closeAuthModal();
        });
    }

    // Global Modal Functions
    window.closeModal = function(modalId) {
        const m = document.getElementById(modalId);
        if (m) {
            m.classList.add('hidden');
            m.style.display = 'none';
        }
    };

    window.openModal = function(modalId) {
        const m = document.getElementById(modalId);
        if (m) {
            m.classList.remove('hidden');
            m.style.display = 'flex';
        }
    };
    const openModal = window.openModal;
    const closeModal = window.closeModal;


    // Switch between Sign In / Sign Up tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const target = tab.dataset.target;
            if (target === 'form-signin') {
                formSignIn.classList.remove('hidden');
                formSignUp.classList.add('hidden');
            } else {
                formSignIn.classList.add('hidden');
                formSignUp.classList.remove('hidden');
            }
        });
    });

    // Handle Sign In submit
    if (formSignIn) {
        formSignIn.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('signin-email').value;
            const name = email.split('@')[0].replace('.', ' ');
            const formattedName = name.charAt(0).toUpperCase() + name.slice(1);

            const user = {
                name: formattedName || 'Farmer Rajesh',
                email: email,
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
                role: 'Lead Agronomist'
            };
            localStorage.setItem('agrisense_user', JSON.stringify(user));
            checkAuth();
            closeModal();
            showToast(`Welcome back, ${user.name}!`, 'success');
        });
    }

    // Handle Sign Up submit
    if (formSignUp) {
        formSignUp.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;

            const user = {
                name: name,
                email: email,
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
                role: 'Farm Operator'
            };
            localStorage.setItem('agrisense_user', JSON.stringify(user));
            checkAuth();
            closeModal();
            showToast(`Account created for ${user.name}!`, 'success');
        });
    }

    // 1-Click Demo Logins
    document.querySelectorAll('.btn-demo').forEach(btn => {
        btn.addEventListener('click', () => {
            const demoType = btn.dataset.demo;
            let user;
            if (demoType === 'rajesh') {
                user = {
                    name: 'Farmer Rajesh',
                    email: 'rajesh@farm.org',
                    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
                    role: 'Lead Agronomist'
                };
            } else {
                user = {
                    name: 'Dr. Sarah Lin',
                    email: 'sarah.lin@agritech.edu',
                    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
                    role: 'Soil Scientist'
                };
            }
            localStorage.setItem('agrisense_user', JSON.stringify(user));
            checkAuth();
            closeModal();
            showToast(`Logged in as ${user.name}`, 'success');
        });
    });

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('agrisense_user');
            checkAuth();
            showToast('Signed out of AgriSense AI', 'info');
        });
    }

    checkAuth();

    // =========================================================================
    // 4. Form Sliders and Synchronized Inputs
    // =========================================================================
    const sliders = document.querySelectorAll('.slider-control');
    const phClassificationText = document.getElementById('ph-classification-text');

    function updatePhLabel(val) {
        if (!phClassificationText) return;
        const num = parseFloat(val);
        if (num < 5.5) {
            phClassificationText.textContent = `${num.toFixed(1)} (Acidic)`;
            phClassificationText.style.color = '#b45309';
        } else if (num <= 7.5) {
            phClassificationText.textContent = `${num.toFixed(1)} (Near Neutral / Optimal)`;
            phClassificationText.style.color = '#059669';
        } else {
            phClassificationText.textContent = `${num.toFixed(1)} (Alkaline)`;
            phClassificationText.style.color = '#0284c7';
        }
    }

    sliders.forEach(slider => {
        const inputId = slider.dataset.for;
        const numberInput = document.getElementById(inputId);

        if (numberInput) {
            slider.addEventListener('input', () => {
                numberInput.value = slider.value;
                if (inputId === 'input-ph') updatePhLabel(slider.value);
            });

            numberInput.addEventListener('input', () => {
                slider.value = numberInput.value;
                if (inputId === 'input-ph') updatePhLabel(numberInput.value);
            });
        }
    });

    // Initial pH label
    const initialPh = document.getElementById('input-ph');
    if (initialPh) updatePhLabel(initialPh.value);

    // =========================================================================
    // 5. Preset Chips & Randomizer
    // =========================================================================
    const PRESETS = {
        'rice': { N: 90, P: 42, K: 43, temperature: 24.5, humidity: 82.0, ph: 6.5, rainfall: 240.0 },
        'coffee': { N: 100, P: 28, K: 30, temperature: 25.5, humidity: 58.0, ph: 6.8, rainfall: 160.0 },
        'apple': { N: 20, P: 135, K: 200, temperature: 22.0, humidity: 92.0, ph: 5.9, rainfall: 110.0 },
        'cotton': { N: 120, P: 45, K: 20, temperature: 24.0, humidity: 80.0, ph: 6.9, rainfall: 80.0 },
        'watermelon': { N: 100, P: 18, K: 50, temperature: 26.0, humidity: 85.0, ph: 6.5, rainfall: 50.0 },
        'maize': { N: 80, P: 48, K: 20, temperature: 23.5, humidity: 65.0, ph: 6.2, rainfall: 95.0 }
    };

    function populateForm(params) {
        for (const [key, val] of Object.entries(params)) {
            let fieldId = `input-${key}`;
            if (key === 'temperature') fieldId = 'input-temp';
            const input = document.getElementById(fieldId);
            if (input) {
                input.value = val;
                // sync matching slider
                const slider = document.querySelector(`.slider-control[data-for="${fieldId}"]`);
                if (slider) slider.value = val;
            }
        }
        if (params.ph) updatePhLabel(params.ph);
    }

    document.querySelectorAll('.chip-preset').forEach(chip => {
        chip.addEventListener('click', () => {
            const key = chip.dataset.preset;
            if (PRESETS[key]) {
                populateForm(PRESETS[key]);
                showToast(`Loaded ${key.toUpperCase()} soil profile preset!`, 'info');
                // Automatically run prediction for instant feedback
                executePrediction();
            }
        });
    });

    // Randomizer button
    const btnRandomize = document.getElementById('btn-randomize');
    if (btnRandomize) {
        btnRandomize.addEventListener('click', () => {
            const randomSample = {
                N: Math.floor(Math.random() * 120) + 10,
                P: Math.floor(Math.random() * 90) + 10,
                K: Math.floor(Math.random() * 120) + 15,
                temperature: (Math.random() * 20 + 15).toFixed(1),
                humidity: (Math.random() * 60 + 35).toFixed(1),
                ph: (Math.random() * 3.5 + 4.5).toFixed(1),
                rainfall: (Math.random() * 220 + 40).toFixed(0)
            };
            populateForm(randomSample);
            showToast('Generated randomized soil test sample', 'info');
        });
    }

    // =========================================================================
    // 6. Predict Execution & Result Rendering
    // =========================================================================
    const cropForm = document.getElementById('crop-form');
    const predictSpinner = document.getElementById('predict-spinner');
    const btnPredict = document.getElementById('btn-predict');
    const placeholderState = document.getElementById('placeholder-state');
    const activeState = document.getElementById('active-state');

    // Result Elements
    const resConfidence = document.getElementById('res-confidence');
    const resCategory = document.getElementById('res-category');
    const resImage = document.getElementById('res-image');
    const resEmoji = document.getElementById('res-emoji');
    const resName = document.getElementById('res-name');
    const resTagline = document.getElementById('res-tagline');
    const resAlternatives = document.getElementById('res-alternatives');
    const resSeason = document.getElementById('res-season');
    const resWater = document.getElementById('res-water');
    const resDuration = document.getElementById('res-duration');
    const resMarket = document.getElementById('res-market');
    const resDiagnostics = document.getElementById('res-diagnostics');
    const resTips = document.getElementById('res-tips');

    let currentPredictionData = null;

    async function executePrediction() {
        if (!cropForm) return;

        // Button loading state
        btnPredict.disabled = true;
        predictSpinner.classList.remove('hidden');

        try {
            const formData = new FormData(cropForm);
            const payload = {};
            for (const [key, value] of formData.entries()) {
                payload[key] = parseFloat(value);
            }

            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}`);
            }

            const data = await response.json();
            currentPredictionData = data;

            // Render Output
            renderPredictionResult(data);

            // Auto-save to session history
            saveToHistory(data);

            showToast(`Success! Recommended: ${data.details.name}`, 'success');

        } catch (err) {
            console.error('Prediction failed:', err);
            showToast('Failed to generate recommendation. Check values & try again.', 'danger');
        } finally {
            btnPredict.disabled = false;
            predictSpinner.classList.add('hidden');
        }
    }

    function renderPredictionResult(data) {
        placeholderState.classList.add('hidden');
        activeState.classList.remove('hidden');

        const details = data.details;

        resConfidence.textContent = `${data.confidence}%`;
        resCategory.textContent = details.category || 'Crop';
        resImage.src = details.image;
        resEmoji.textContent = details.emoji || '🌾';
        resName.textContent = details.name;
        resTagline.textContent = details.tagline;

        // Alternatives
        resAlternatives.innerHTML = '';
        if (data.alternatives && data.alternatives.length > 0) {
            data.alternatives.forEach(alt => {
                const chip = document.createElement('span');
                chip.className = 'alt-chip';
                chip.textContent = `${alt.emoji} ${alt.name} (${alt.confidence}%)`;
                resAlternatives.appendChild(chip);
            });
            document.getElementById('alternatives-wrapper').classList.remove('hidden');
        } else {
            document.getElementById('alternatives-wrapper').classList.add('hidden');
        }

        // Agronomic Stats
        resSeason.textContent = details.season;
        resWater.textContent = details.water_need;
        resDuration.textContent = details.duration;
        resMarket.textContent = details.market_value;
        resTips.textContent = details.tips;

        // Soil Diagnostics
        resDiagnostics.innerHTML = '';
        if (data.diagnostics) {
            const d = data.diagnostics;
            const tags = [
                { label: `Nitrogen: ${d.n_status.level}`, color: d.n_status.color },
                { label: `Phosphorus: ${d.p_status.level}`, color: d.p_status.color },
                { label: `Potassium: ${d.k_status.level}`, color: d.k_status.color },
                { label: `pH: ${d.ph_status.level}`, color: d.ph_status.color }
            ];

            tags.forEach(t => {
                const pill = document.createElement('span');
                pill.className = `diag-pill ${t.color}`;
                pill.textContent = t.label;
                resDiagnostics.appendChild(pill);
            });
        }
    }

    if (cropForm) {
        cropForm.addEventListener('submit', (e) => {
            e.preventDefault();
            executePrediction();
        });
    }

    // Reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            cropForm.reset();
            // Re-sync sliders
            sliders.forEach(slider => {
                const inputId = slider.dataset.for;
                const numberInput = document.getElementById(inputId);
                if (numberInput) slider.value = numberInput.value;
            });
            updatePhLabel(document.getElementById('input-ph').value);
            placeholderState.classList.remove('hidden');
            activeState.classList.add('hidden');
            showToast('Form reset to default values', 'info');
        });
    }

    // Print / Export
    const btnPrintReport = document.getElementById('btn-print-report');
    if (btnPrintReport) {
        btnPrintReport.addEventListener('click', () => {
            window.print();
        });
    }

    // Manual Save to Log button
    const btnSaveLog = document.getElementById('btn-save-log');
    if (btnSaveLog) {
        btnSaveLog.addEventListener('click', () => {
            if (currentPredictionData) {
                saveToHistory(currentPredictionData);
                showToast('Agronomic recommendation saved to Farm Log!', 'success');
            }
        });
    }

    // =========================================================================
    // 7. Crop Encyclopedia (22 Crops)
    // =========================================================================
    let encyclopediaLoaded = false;
    let allCrops = [];
    const cropCardsGrid = document.getElementById('crop-cards-grid');
    const cropSearchInput = document.getElementById('crop-search-input');
    const categoryFilterButtons = document.getElementById('category-filter-buttons');

    async function loadEncyclopedia() {
        try {
            const res = await fetch('/api/crops');
            const data = await res.json();
            allCrops = data.crops;
            renderCropCards(allCrops);
            encyclopediaLoaded = true;
        } catch (e) {
            console.error('Failed to load crops encyclopedia', e);
        }
    }

    function renderCropCards(crops) {
        if (!cropCardsGrid) return;
        cropCardsGrid.innerHTML = '';

        if (crops.length === 0) {
            cropCardsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
                    <span class="material-symbols-outlined" style="font-size: 40px;">search_off</span>
                    <p>No crops matching your search criteria.</p>
                </div>
            `;
            return;
        }

        crops.forEach(crop => {
            const card = document.createElement('div');
            card.className = 'crop-card';
            card.innerHTML = `
                <div class="crop-card-img-wrap">
                    <img src="${crop.image}" alt="${crop.name}" class="crop-card-img" loading="lazy">
                    <span class="crop-card-badge">${crop.category}</span>
                </div>
                <div class="crop-card-body">
                    <div class="crop-card-title">
                        <span>${crop.emoji}</span>
                        <span>${crop.name}</span>
                    </div>
                    <p class="crop-card-tagline">${crop.tagline}</p>
                    <div class="crop-card-specs">
                        <div>📅 <strong>Season:</strong> ${crop.season}</div>
                        <div>💧 <strong>Water:</strong> ${crop.water_need}</div>
                        <div>🧪 <strong>Ideal pH:</strong> ${crop.optimal_ph}</div>
                        <div>💰 <strong>Market Value:</strong> ${crop.market_value}</div>
                    </div>
                    <div class="crop-card-actions">
                        <button class="btn-material btn-tonal btn-block btn-load-crop" data-crop="${crop.key}">
                            <span class="material-symbols-outlined">play_circle</span>
                            <span>Test in Predictor</span>
                        </button>
                    </div>
                </div>
            `;
            cropCardsGrid.appendChild(card);
        });

        // Attach event listeners to "Test in Predictor" buttons
        document.querySelectorAll('.btn-load-crop').forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.crop;
                if (PRESETS[key]) {
                    populateForm(PRESETS[key]);
                }
                switchTab('tab-predictor');
                executePrediction();
            });
        });
    }

    if (cropSearchInput) {
        cropSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const activeCat = categoryFilterButtons.querySelector('.cat-chip.active').dataset.cat;
            filterCrops(query, activeCat);
        });
    }

    if (categoryFilterButtons) {
        categoryFilterButtons.querySelectorAll('.cat-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                categoryFilterButtons.querySelectorAll('.cat-chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.dataset.cat;
                const query = cropSearchInput ? cropSearchInput.value.toLowerCase() : '';
                filterCrops(query, cat);
            });
        });
    }

    function filterCrops(query, category) {
        let filtered = allCrops.filter(crop => {
            const matchesQuery = crop.name.toLowerCase().includes(query) || 
                                 crop.tagline.toLowerCase().includes(query) ||
                                 crop.category.toLowerCase().includes(query);
            const matchesCategory = category === 'all' || crop.category.toLowerCase() === category.toLowerCase();
            return matchesQuery && matchesCategory;
        });
        renderCropCards(filtered);
    }

    // =========================================================================
    // 8. Live Weather Integration with Reverse Geocoding & 7-Day Forecast
    // =========================================================================
    let currentWeatherState = {
        city: 'Chennai, Tamil Nadu, India',
        temp: 28.2,
        humidity: 75.0,
        rainfall: 0.0
    };

    const wCityName = document.getElementById('w-city-name');
    const wCoords = document.getElementById('w-coords');
    const wTemperature = document.getElementById('w-temperature');
    const wHumidity = document.getElementById('w-humidity');
    const wRainfall = document.getElementById('w-rainfall');
    const wWind = document.getElementById('w-wind');
    const btnFetchCityWeather = document.getElementById('btn-fetch-city-weather');
    const weatherCityInput = document.getElementById('weather-city-input');
    const btnGeolocateWeather = document.getElementById('btn-geolocate-weather');
    const btnSyncWeatherTop = document.getElementById('btn-sync-weather');
    const btnApplyWeatherToModel = document.getElementById('btn-apply-weather-to-model');
    const forecastDaysContainer = document.getElementById('forecast-days-container');

    // Reverse geocode latitude & longitude to real locality name
    async function reverseGeocode(lat, lon) {
        try {
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            const data = await res.json();
            const parts = [];
            if (data.locality) parts.push(data.locality);
            if (data.city && data.city !== data.locality) parts.push(data.city);
            if (data.principalSubdivision) parts.push(data.principalSubdivision);
            if (data.countryName) parts.push(data.countryName);
            return parts.length > 0 ? parts.join(', ') : `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
        } catch (e) {
            return `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
        }
    }

    // Render 7-Day Agricultural Forecast
    function render7DayForecast(daily) {
        if (!forecastDaysContainer || !daily) return;
        forecastDaysContainer.innerHTML = '';

        const days = daily.time || [];
        const maxTemps = daily.temperature_2m_max || [];
        const minTemps = daily.temperature_2m_min || [];
        const rainProbs = daily.precipitation_probability_max || [];
        const winds = daily.wind_speed_10m_max || [];

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        for (let i = 0; i < Math.min(7, days.length); i++) {
            const dateObj = new Date(days[i]);
            const dayName = i === 0 ? 'Today' : dayNames[dateObj.getDay()];
            const high = maxTemps[i] !== undefined ? Math.round(maxTemps[i]) : 30;
            const low = minTemps[i] !== undefined ? Math.round(minTemps[i]) : 24;
            const rain = rainProbs[i] !== undefined ? rainProbs[i] : 10;
            const wind = winds[i] !== undefined ? winds[i] : 12;

            // Agricultural Spray Advisory
            const isGoodSpray = rain < 35 && wind < 16;
            const sprayLabel = isGoodSpray ? '✓ Spray OK' : '⚠ Avoid Spray';
            const sprayClass = isGoodSpray ? 'spray-good' : 'spray-caution';

            const box = document.createElement('div');
            box.className = 'forecast-day-box';
            box.innerHTML = `
                <span class="day-label">${dayName}</span>
                <span class="material-symbols-outlined day-icon">${rain > 50 ? 'rainy' : rain > 20 ? 'partly_cloudy_day' : 'wb_sunny'}</span>
                <div>
                    <span class="day-temp-high">${high}°C</span>
                    <span class="day-temp-low"> / ${low}°</span>
                </div>
                <span class="day-rain-prob">
                    <span class="material-symbols-outlined" style="font-size: 14px;">water_drop</span>
                    ${rain}%
                </span>
                <span class="spray-chip ${sprayClass}">${sprayLabel}</span>
            `;
            forecastDaysContainer.appendChild(box);
        }
    }

    async function fetchWeatherForCoordinates(lat, lon, customName = null) {
        try {
            showToast('Fetching satellite & meteorological data...', 'info');

            // 1. Reverse geocode location
            const displayName = customName || await reverseGeocode(lat, lon);

            // 2. Fetch current weather + 7-day forecast
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto`);
            const weatherData = await weatherRes.json();

            const cur = weatherData.current;
            currentWeatherState = {
                city: displayName,
                temp: cur.temperature_2m,
                humidity: cur.relative_humidity_2m,
                rainfall: cur.precipitation * 10
            };

            // Update UI
            if (wCityName) wCityName.textContent = displayName;
            if (wCoords) wCoords.textContent = `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
            if (wTemperature) wTemperature.textContent = `${cur.temperature_2m}°C`;
            if (wHumidity) wHumidity.textContent = `${cur.relative_humidity_2m}%`;
            if (wRainfall) wRainfall.textContent = `${cur.precipitation} mm/hr`;
            if (wWind) wWind.textContent = `${cur.wind_speed_10m} km/h`;

            // Spray Advisory
            const sprayAdvice = document.getElementById('w-advice-spray');
            if (sprayAdvice) {
                if (cur.wind_speed_10m > 18) {
                    sprayAdvice.textContent = 'High wind speed detected (> 18 km/h). Delay foliar sprays to prevent chemical drift.';
                } else if (cur.precipitation > 2) {
                    sprayAdvice.textContent = 'Active rain registered. Postpone fertilizer/pesticide sprays to avoid runoff.';
                } else {
                    sprayAdvice.textContent = 'Favorable spray window. Low wind & optimal humidity ensure maximum foliar absorption.';
                }
            }

            // Render 7-day forecast
            if (weatherData.daily) {
                render7DayForecast(weatherData.daily);
            }

            showToast(`Weather updated for ${displayName}!`, 'success');

        } catch (e) {
            console.error('Weather fetch error:', e);
            showToast('Unable to fetch live meteorological data.', 'warning');
        }
    }

    async function fetchWeatherForCity(cityName) {
        try {
            showToast(`Searching coordinates for ${cityName}...`, 'info');
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                showToast(`Location "${cityName}" not found. Try district name.`, 'warning');
                return;
            }

            const place = geoData.results[0];
            const displayName = `${place.name}, ${place.admin1 ? place.admin1 + ', ' : ''}${place.country || ''}`;
            await fetchWeatherForCoordinates(place.latitude, place.longitude, displayName);

        } catch (e) {
            console.error('Geocoding error:', e);
            showToast('Error locating city. Check spelling and retry.', 'warning');
        }
    }

    if (btnFetchCityWeather && weatherCityInput) {
        btnFetchCityWeather.addEventListener('click', () => {
            const city = weatherCityInput.value.trim();
            if (city) fetchWeatherForCity(city);
        });
        weatherCityInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const city = weatherCityInput.value.trim();
                if (city) fetchWeatherForCity(city);
            }
        });
    }

    // Geolocation detector with Reverse Geocoding
    if (btnGeolocateWeather) {
        btnGeolocateWeather.addEventListener('click', () => {
            if (navigator.geolocation) {
                showToast('Connecting to GPS sensor...', 'info');
                navigator.geolocation.getCurrentPosition(
                    async (pos) => {
                        const lat = pos.coords.latitude;
                        const lon = pos.coords.longitude;
                        await fetchWeatherForCoordinates(lat, lon);
                    },
                    (err) => {
                        console.warn('GPS Error:', err);
                        showToast('GPS permission required. Defaulting to Chennai region.', 'warning');
                        fetchWeatherForCoordinates(13.13, 80.22, 'Chennai, Tamil Nadu, India');
                    },
                    { enableHighAccuracy: true, timeout: 8000 }
                );
            } else {
                showToast('Geolocation not supported by this browser.', 'warning');
            }
        });
    }

    // Quick Region Selector Chips
    document.querySelectorAll('.chip-region').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip-region').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const city = chip.dataset.city;
            if (city) fetchWeatherForCity(city);
        });
    });

    function applyWeatherToForm() {
        populateForm({
            temperature: currentWeatherState.temp,
            humidity: currentWeatherState.humidity,
            rainfall: Math.max(30, Math.min(280, Math.round(currentWeatherState.rainfall * 8 + 60)))
        });
        showToast('Applied live climate readings to predictor inputs!', 'success');
        switchTab('tab-predictor');
    }

    if (btnApplyWeatherToModel) {
        btnApplyWeatherToModel.addEventListener('click', applyWeatherToForm);
    }
    if (btnSyncWeatherTop) {
        btnSyncWeatherTop.addEventListener('click', applyWeatherToForm);
    }

    // =========================================================================
    // 9. Farm CRM & Supplies Interactive Engine
    // =========================================================================
    
    // Subnav Tab Switching
    const crmTabBtns = document.querySelectorAll('.crm-tab-btn');
    const crmModuleCards = document.querySelectorAll('.crm-module-card');

    crmTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            crmTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetId = btn.dataset.target;
            crmModuleCards.forEach(card => {
                const isTarget = card.id === targetId;
                card.classList.toggle('active', isTarget);
                card.classList.toggle('hidden', !isTarget);
            });
        });
    });

    // Agronomic Crop Standards for Calculators
    const CROP_AGRO_DATA = {
        'rice': { N: 100, P: 50, K: 50, yield_acre: 25, price: 2300, cost_acre: 22000 },
        'maize': { N: 120, P: 60, K: 40, yield_acre: 30, price: 2250, cost_acre: 18000 },
        'cotton': { N: 100, P: 50, K: 50, yield_acre: 10, price: 7200, cost_acre: 26000 },
        'coffee': { N: 80, P: 60, K: 80, yield_acre: 10, price: 28000, cost_acre: 65000 },
        'banana': { N: 200, P: 60, K: 300, yield_acre: 135, price: 2200, cost_acre: 75000 },
        'apple': { N: 70, P: 35, K: 70, yield_acre: 70, price: 7500, cost_acre: 80000 },
        'watermelon': { N: 80, P: 50, K: 80, yield_acre: 140, price: 1400, cost_acre: 32000 },
        'chickpea': { N: 20, P: 50, K: 20, yield_acre: 7, price: 5800, cost_acre: 14000 },
        'blackgram': { N: 20, P: 40, K: 20, yield_acre: 5, price: 7400, cost_acre: 12000 },
        'coconut': { N: 50, P: 30, K: 120, yield_acre: 60, price: 3500, cost_acre: 30000 }
    };

    // Module 1: Fertilizer Calculator
    const btnCalculateFert = document.getElementById('btn-calculate-fert');
    if (btnCalculateFert) {
        btnCalculateFert.addEventListener('click', () => {
            const cropKey = document.getElementById('fert-crop-select').value;
            const acres = parseFloat(document.getElementById('fert-area-input').value) || 1;
            const fertility = document.getElementById('fert-soil-fertility').value;

            let multiplier = 1.0;
            if (fertility === 'low') multiplier = 1.25;
            if (fertility === 'high') multiplier = 0.8;

            const base = CROP_AGRO_DATA[cropKey] || CROP_AGRO_DATA['rice'];
            const reqN = base.N * acres * multiplier;
            const reqP = base.P * acres * multiplier;
            const reqK = base.K * acres * multiplier;

            // Fertilizer stoichiometry:
            // DAP (18-46-0) fulfills P requirement:
            const dapKg = reqP / 0.46;
            const nFromDap = dapKg * 0.18;

            // Urea (46-0-0) fulfills remaining N:
            const remN = Math.max(0, reqN - nFromDap);
            const ureaKg = remN / 0.46;

            // MOP (0-0-60) fulfills K:
            const mopKg = reqK / 0.60;

            // 50kg Bags calculation:
            const ureaBags = (ureaKg / 50).toFixed(1);
            const dapBags = (dapKg / 50).toFixed(1);
            const mopBags = (mopKg / 50).toFixed(1);
            const compostTons = (2 * acres).toFixed(1);

            document.getElementById('res-bags-urea').textContent = `${ureaBags} Bags`;
            document.getElementById('res-kg-urea').textContent = `(${Math.round(ureaKg)} kg)`;

            document.getElementById('res-bags-dap').textContent = `${dapBags} Bags`;
            document.getElementById('res-kg-dap').textContent = `(${Math.round(dapKg)} kg)`;

            document.getElementById('res-bags-mop').textContent = `${mopBags} Bags`;
            document.getElementById('res-kg-mop').textContent = `(${Math.round(mopKg)} kg)`;

            document.getElementById('res-tons-compost').textContent = `${compostTons} Tons`;

            showToast(`Calculated fertilizer dosages for ${acres} Acres!`, 'success');
        });
    }

    // Module 2: Profit & ROI Forecaster
    const btnCalculateRoi = document.getElementById('btn-calculate-roi');
    if (btnCalculateRoi) {
        btnCalculateRoi.addEventListener('click', () => {
            const cropKey = document.getElementById('roi-crop-select').value;
            const acres = parseFloat(document.getElementById('roi-acres-input').value) || 1;
            const price = parseFloat(document.getElementById('roi-price-input').value) || 2000;

            const base = CROP_AGRO_DATA[cropKey] || CROP_AGRO_DATA['rice'];
            const totalYield = Math.round(base.yield_acre * acres);
            const grossRevenue = totalYield * price;
            const totalCost = base.cost_acre * acres;
            const netProfit = grossRevenue - totalCost;
            const roiPct = ((netProfit / totalCost) * 100).toFixed(1);

            document.getElementById('res-roi-yield').textContent = `${totalYield} Quintals`;
            document.getElementById('res-roi-gross').textContent = `₹ ${grossRevenue.toLocaleString('en-IN')}`;
            document.getElementById('res-roi-costs').textContent = `₹ ${totalCost.toLocaleString('en-IN')}`;
            document.getElementById('res-roi-net').textContent = `₹ ${netProfit.toLocaleString('en-IN')}`;
            document.getElementById('res-roi-pct').textContent = `ROI: ${roiPct >= 0 ? '+' : ''}${roiPct}%`;

            showToast(`Projected Net Profit: ₹ ${netProfit.toLocaleString('en-IN')}`, 'success');
        });
    }

    // Module 3: AI Crop Doctor Diagnosis Engine
    const PEST_DISEASE_DB = {
        'stem_borer': {
            name: 'Yellow Stem Borer (Scirpophaga incertulas)',
            severity: 'High Severity Alert',
            organic: 'Install pheromone traps @ 5/acre. Release egg parasitoids Trichogramma japonicum @ 40,000/acre weekly.',
            chemical: 'Spray Chlorantraniliprole 18.5% SC @ 60 ml/acre OR Cartap Hydrochloride 4G @ 10 kg/acre.',
            prevention: 'Avoid excess nitrogen fertilization. Clip seedling leaf tips prior to transplanting.'
        },
        'leaf_blast': {
            name: 'Rice Blast (Magnaporthe oryzae / Pyricularia)',
            severity: 'Critical Fungal Alert',
            organic: 'Foliar spray of Pseudomonas fluorescens @ 1 kg/acre. Seed treatment with Trichoderma.',
            chemical: 'Apply Tricyclazole 75% WP @ 120 g/acre OR Azoxystrobin + Difenoconazole @ 200 ml/acre.',
            prevention: 'Maintain balanced N-K ratio; avoid stagnant cold water in plot during misty mornings.'
        },
        'yellowing': {
            name: 'Nutrient Chlorosis & Sucking Pest Complex (Jassids / Thrips)',
            severity: 'Moderate Alert',
            organic: 'Spray Neem Seed Kernel Extract (NSKE 5%) or 10,000 ppm Neem Oil @ 3 ml/liter.',
            chemical: 'Apply Imidacloprid 17.8% SL @ 50 ml/acre + Chelated Zinc micronutrient @ 200 g/acre.',
            prevention: 'Ensure proper aeration between rows; install yellow sticky traps @ 8/acre.'
        },
        'bollworm': {
            name: 'Pink & Spotted Bollworm (Pectinophora gossypiella)',
            severity: 'High Boll Damage Alert',
            organic: 'Install light traps and gossyplure pheromone traps @ 8/acre. Spray Beauveria bassiana @ 1 kg/acre.',
            chemical: 'Apply Emamectin Benzoate 5% SG @ 100 g/acre OR Spinosad 45% SC @ 75 ml/acre.',
            prevention: 'Destroy alternate weed hosts and cotton crop residues post-harvest.'
        },
        'powdery_mildew': {
            name: 'Powdery Mildew (Erysiphe / Oidium spp.)',
            severity: 'Moderate Fungal Alert',
            organic: 'Spray milk solution (1:9 dilution) or wettable sulfur (organic certified) @ 2g/liter.',
            chemical: 'Spray Hexaconazole 5% EC @ 2 ml/liter OR Penconazole 10% EC @ 1 ml/liter.',
            prevention: 'Ensure open vine canopy with regular pruning to enhance direct sunlight penetration.'
        },
        'wilting': {
            name: 'Fusarium Wilt & Root Rot Complex',
            severity: 'Severe Vascular Infection',
            organic: 'Soil drenching with Trichoderma harzianum enriched with 50 kg neem cake per acre.',
            chemical: 'Soil drenching with Carbendazim 50% WP @ 2 g/liter OR Metalaxyl + Mancozeb @ 2.5 g/liter.',
            prevention: 'Adopt deep summer solarization and strict crop rotation with non-host gram crops.'
        }
    };

    const btnDiagnosePest = document.getElementById('btn-diagnose-pest');
    if (btnDiagnosePest) {
        btnDiagnosePest.addEventListener('click', () => {
            const symptom = document.getElementById('doc-symptom-select').value;
            const diag = PEST_DISEASE_DB[symptom] || PEST_DISEASE_DB['stem_borer'];

            document.getElementById('diag-name').textContent = diag.name;
            document.getElementById('diag-severity').textContent = diag.severity;
            document.getElementById('diag-organic').textContent = diag.organic;
            document.getElementById('diag-chemical').textContent = diag.chemical;
            document.getElementById('diag-prevention').textContent = diag.prevention;

            showToast(`Diagnosis generated: ${diag.name}`, 'warning');
        });
    }

    // Module 5: Supply Ordering Simulator
    document.querySelectorAll('.btn-order-supply').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.dataset.item;
            showToast(`Order request for "${item}" sent to nearest certified agricultural hub!`, 'success');
        });
    });

    // Auto-fetch initial weather for Chennai/local region on page load
    fetchWeatherForCoordinates(13.13, 80.22, 'Chennai, Tamil Nadu, India');


    // =========================================================================
    // 9. Farm Decision History / Log
    // =========================================================================
    const historyTableBody = document.getElementById('history-table-body');
    const historyCount = document.getElementById('history-count');
    const historyEmptyState = document.getElementById('history-empty-state');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const btnExportCsv = document.getElementById('btn-export-csv');

    function getHistory() {
        const stored = localStorage.getItem('agrisense_history');
        return stored ? JSON.parse(stored) : [];
    }

    function saveToHistory(predictionData) {
        const history = getHistory();
        const record = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            crop: predictionData.details.name,
            emoji: predictionData.details.emoji,
            confidence: predictionData.confidence,
            inputs: predictionData.inputs
        };
        // Keep most recent 50
        history.unshift(record);
        if (history.length > 50) history.pop();
        localStorage.setItem('agrisense_history', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        const history = getHistory();
        if (historyCount) historyCount.textContent = history.length;

        if (!historyTableBody) return;
        historyTableBody.innerHTML = '';

        if (history.length === 0) {
            if (historyEmptyState) historyEmptyState.classList.remove('hidden');
            return;
        }

        if (historyEmptyState) historyEmptyState.classList.add('hidden');

        history.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><small>${item.timestamp}</small></td>
                <td><strong>${item.emoji} ${item.crop}</strong></td>
                <td><span class="diag-pill success">${item.confidence}% Match</span></td>
                <td>${item.inputs.N} - ${item.inputs.P} - ${item.inputs.K}</td>
                <td>${item.inputs.ph}</td>
                <td>${item.inputs.temperature}°C / ${item.inputs.humidity}%</td>
                <td>${item.inputs.rainfall} mm</td>
                <td>
                    <button class="btn-text btn-reload-history" data-id="${item.id}" title="Reload parameters">
                        <span class="material-symbols-outlined">restart_alt</span>
                        <span>Load</span>
                    </button>
                </td>
            `;
            historyTableBody.appendChild(tr);
        });

        // Attach listeners to reload buttons
        document.querySelectorAll('.btn-reload-history').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const target = history.find(h => h.id === id);
                if (target) {
                    populateForm(target.inputs);
                    switchTab('tab-predictor');
                    executePrediction();
                }
            });
        });
    }

    if (btnClearHistory) {
        btnClearHistory.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear your farm decision history?')) {
                localStorage.removeItem('agrisense_history');
                renderHistory();
                showToast('Farm history cleared', 'info');
            }
        });
    }

    if (btnExportCsv) {
        btnExportCsv.addEventListener('click', () => {
            const history = getHistory();
            if (history.length === 0) {
                showToast('No history records to export.', 'warning');
                return;
            }

            let csv = 'Timestamp,Crop,Confidence,N,P,K,pH,Temperature,Humidity,Rainfall\n';
            history.forEach(h => {
                csv += `"${h.timestamp}","${h.crop}","${h.confidence}%",${h.inputs.N},${h.inputs.P},${h.inputs.K},${h.inputs.ph},${h.inputs.temperature},${h.inputs.humidity},${h.inputs.rainfall}\n`;
            });

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('href', url);
            a.setAttribute('download', `agrisense_crop_recommendations_${Date.now()}.csv`);
            a.click();
            showToast('Exported CSV successfully!', 'success');
        });
    }

    // =========================================================================
    // 10. AgriSmart AI Floating Chat Bubble Engine (WebSocket)
    // =========================================================================
    const chatTriggerBtn = document.getElementById('chat-trigger-btn');
    const chatBubbleWindow = document.getElementById('chat-bubble-window');
    const navOpenChatbotBtn = document.getElementById('nav-open-chatbot-btn');
    const btnMinimizeChat = document.getElementById('btn-minimize-chat');
    const btnClearChat = document.getElementById('btn-clear-chat');
    const chatbox = document.getElementById('chatbox');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    const chatId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'chat_' + Date.now();

    let receiving = false;
    let chatInitialized = false;

    const systemPrompt = "You are AgriSmart AI, an intelligent, friendly, and professional agricultural assistant dedicated to helping farmers make better farming decisions using AI and agricultural knowledge. You specialize in crop recommendations based on soil NPK values, pH, temperature, humidity, and rainfall; soil health and nutrient management; weather impacts on agriculture; fertilizers, irrigation, sustainable farming; and best crop cultivation practices.\n\nSpeak in simple, clear language that farmers can easily understand. Be warm, patient, and supportive while maintaining professionalism. Always greet users warmly and encourage them to ask questions. Ask for any missing soil or weather information needed to give accurate advice. Explain why particular crops or practices are recommended in an easy-to-understand way. Provide practical, actionable farming suggestions and promote sustainable, responsible farming.\n\nNever invent soil measurements, weather data, or AI predictions—clearly distinguish machine learning insights from general agricultural advice. Keep conversations focused on farming, crops, soil health, and agri-tech to help farmers grow healthier crops and increase productivity.";

    function toggleChat(forceOpen = null) {
        if (!chatBubbleWindow) return;
        const isHidden = chatBubbleWindow.classList.contains('hidden');
        const shouldOpen = forceOpen !== null ? forceOpen : isHidden;

        if (shouldOpen) {
            chatBubbleWindow.classList.remove('hidden');
            if (chatTriggerBtn) {
                const openIcon = chatTriggerBtn.querySelector('.chat-icon-open');
                const closeIcon = chatTriggerBtn.querySelector('.chat-icon-close');
                if (openIcon) openIcon.classList.add('hidden');
                if (closeIcon) closeIcon.classList.remove('hidden');
            }
            if (!chatInitialized) {
                initChatbox();
                chatInitialized = true;
            }
            setTimeout(() => {
                if (messageInput) messageInput.focus();
                scrollChatToBottom();
            }, 100);
        } else {
            chatBubbleWindow.classList.add('hidden');
            if (chatTriggerBtn) {
                const openIcon = chatTriggerBtn.querySelector('.chat-icon-open');
                const closeIcon = chatTriggerBtn.querySelector('.chat-icon-close');
                if (openIcon) openIcon.classList.remove('hidden');
                if (closeIcon) closeIcon.classList.add('hidden');
            }
        }
    }

    if (chatTriggerBtn) {
        chatTriggerBtn.addEventListener('click', () => toggleChat());
    }

    if (navOpenChatbotBtn) {
        navOpenChatbotBtn.addEventListener('click', () => toggleChat(true));
    }

    if (btnMinimizeChat) {
        btnMinimizeChat.addEventListener('click', () => toggleChat(false));
    }

    function scrollChatToBottom() {
        if (chatbox) chatbox.scrollTop = chatbox.scrollHeight;
    }

    function createBubbleMessage(text, type = 'bot') {
        const div = document.createElement('div');
        div.className = `chat-msg ${type}`;
        div.textContent = text;
        return div;
    }

    function initChatbox() {
        if (!chatbox) return;
        chatbox.innerHTML = '';
        const welcome = createBubbleMessage(
            "🌾 Hello किसान / Farmer! I'm AgriSmart AI, your precision agriculture assistant.\n\nAsk me anything about soil N-P-K, crop varieties, pest remedies, fertilizers, or today's weather advisory!",
            'system-welcome'
        );
        chatbox.appendChild(welcome);
    }

    if (btnClearChat) {
        btnClearChat.addEventListener('click', () => {
            initChatbox();
            showToast('Chat history cleared', 'info');
        });
    }

    function sendChatMessage(text) {
        if (!text || receiving || !chatbox) return;

        // Append user bubble
        const userBubble = createBubbleMessage(text, 'user');
        chatbox.appendChild(userBubble);
        if (messageInput) messageInput.value = '';
        scrollChatToBottom();

        // Bot thinking indicator
        receiving = true;
        if (sendButton) sendButton.disabled = true;

        const botBubble = createBubbleMessage('Thinking...', 'bot thinking');
        chatbox.appendChild(botBubble);
        scrollChatToBottom();

        try {
            const url = "wss://backend.buildpicoapps.com/api/chatbot/chat";
            const websocket = new WebSocket(url);

            websocket.addEventListener("open", () => {
                websocket.send(
                    JSON.stringify({
                        chatId: chatId,
                        appId: "war-action",
                        systemPrompt: systemPrompt,
                        message: text,
                    })
                );
                botBubble.textContent = "";
                botBubble.classList.remove('thinking');
            });

            websocket.onmessage = (event) => {
                if (botBubble.textContent === "Thinking...") {
                    botBubble.textContent = "";
                    botBubble.classList.remove('thinking');
                }
                botBubble.innerText += event.data;
                scrollChatToBottom();
            };

            websocket.onclose = (event) => {
                receiving = false;
                if (sendButton) sendButton.disabled = false;
                if (event.code !== 1000 && !botBubble.textContent) {
                    botBubble.textContent = "Sorry, connection closed. Please try again in a moment.";
                }
                scrollChatToBottom();
            };

            websocket.onerror = () => {
                receiving = false;
                if (sendButton) sendButton.disabled = false;
                botBubble.textContent = "Connection issue. Please verify internet access and try again.";
                scrollChatToBottom();
            };
        } catch (e) {
            receiving = false;
            if (sendButton) sendButton.disabled = false;
            botBubble.textContent = "Error initiating live chat.";
        }
    }

    if (sendButton && messageInput) {
        sendButton.addEventListener('click', () => {
            sendChatMessage(messageInput.value.trim());
        });

        messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                sendChatMessage(messageInput.value.trim());
            }
        });
    }

    // Initial load
    renderHistory();

    // =========================================================================
    // 8. SIDEBAR NAVIGATION, MOBILE DRAWER & TAB PERSISTENCE
    // =========================================================================
    const sidebarItems = document.querySelectorAll('.sidebar-nav-item');
    const tabPanels = document.querySelectorAll('.dashboard-tab-panel');
    const tabTitleEl = document.getElementById('tabTitle');
    const appSidebar = document.getElementById('appSidebar');
    const drawerBackdrop = document.getElementById('sidebarDrawerBackdrop');
    const btnMobileHamburger = document.getElementById('btnMobileHamburger');
    const btnCloseDrawer = document.getElementById('btnCloseDrawer');

    // Mobile Drawer Open / Close
    function openMobileDrawer() {
        if (appSidebar) appSidebar.classList.add('drawer-open');
        if (drawerBackdrop) drawerBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileDrawer() {
        if (appSidebar) appSidebar.classList.remove('drawer-open');
        if (drawerBackdrop) drawerBackdrop.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (btnMobileHamburger) {
        btnMobileHamburger.addEventListener('click', openMobileDrawer);
    }
    if (btnCloseDrawer) {
        btnCloseDrawer.addEventListener('click', closeMobileDrawer);
    }
    if (drawerBackdrop) {
        drawerBackdrop.addEventListener('click', closeMobileDrawer);
    }

    // Desktop Sidebar Collapse / Expand Toggle
    const btnToggleSidebarCollapse = document.getElementById('btnToggleSidebarCollapse');
    if (btnToggleSidebarCollapse && appSidebar) {
        btnToggleSidebarCollapse.addEventListener('click', () => {
            appSidebar.classList.toggle('sidebar-collapsed');
            const icon = btnToggleSidebarCollapse.querySelector('.material-symbols-outlined');
            if (icon) {
                icon.textContent = appSidebar.classList.contains('sidebar-collapsed') ? 'menu' : 'menu_open';
            }
        });
    }


    // Switch Tab Functionality with URL hash / search preservation
    function activateDashboardTab(targetTabId) {
        sidebarItems.forEach(i => {
            const isMatch = i.getAttribute('data-tab') === targetTabId;
            i.classList.toggle('active', isMatch);
        });

        tabPanels.forEach(panel => {
            const isMatch = panel.id === targetTabId;
            panel.classList.toggle('active', isMatch);
        });

        const activeItem = document.querySelector(`.sidebar-nav-item[data-tab="${targetTabId}"]`);
        if (tabTitleEl && activeItem) {
            const label = activeItem.querySelector('.nav-label');
            if (label) tabTitleEl.textContent = label.textContent;
        }

        // Close drawer automatically on mobile when an item is tapped
        closeMobileDrawer();
    }

    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.getAttribute('data-tab');
            if (targetTab) {
                activateDashboardTab(targetTab);
                // Optionally update URL parameter without reload
                try {
                    const url = new URL(window.location);
                    url.searchParams.set('tab', targetTab);
                    window.history.replaceState({}, '', url);
                } catch(e) {}
            }
        });
    });

    // On Load: Check if URL specifies a tab
    const urlParams = new URLSearchParams(window.location.search);
    const initialTab = urlParams.get('tab');
    if (initialTab && document.getElementById(initialTab)) {
        activateDashboardTab(initialTab);
    }

    // Modal Helpers
    window.closeModal = function(modalId) {
        const m = document.getElementById(modalId);
        if (m) {
            m.classList.add('hidden');
            m.style.display = 'none';
        }
    };

    window.openModal = function(modalId) {
        const m = document.getElementById(modalId);
        if (m) {
            m.classList.remove('hidden');
            m.style.display = 'flex';
        }
    };


    const btnOpenNewCropModal = document.getElementById('btnOpenNewCropModal');
    if (btnOpenNewCropModal) {
        btnOpenNewCropModal.addEventListener('click', () => {
            const m = document.getElementById('newCropModal');
            if (m) {
                m.classList.remove('hidden');
                // Set default sowing date to today
                const sowingInput = document.getElementById('newSowingDate');
                if (sowingInput && !sowingInput.value) {
                    const today = new Date().toISOString().split('T')[0];
                    sowingInput.value = today;
                }
            }
        });
    }

    // Modal: Open Add Log Modal
    window.openAddLogModal = function(plotId, cropName, daysElapsed) {
        const m = document.getElementById('addLogModal');
        if (!m) return;
        document.getElementById('logPlotId').value = plotId;
        const titleEl = document.getElementById('modalLogTitle');
        if (titleEl) titleEl.textContent = `Post Update: ${cropName} (Day ${daysElapsed})`;
        m.classList.remove('hidden');
    };

    // Modal: Open Subscribe Modal
    window.openSubscribeModal = function(plotId, cropName, price, farmerName) {
        const m = document.getElementById('subscribeModal');
        if (!m) return;
        document.getElementById('subPlotId').value = plotId;
        m.dataset.price = price;
        const titleEl = document.getElementById('modalSubTitle');
        if (titleEl) titleEl.textContent = `Pre-Order ${cropName} (₹${price}/kg) from ${farmerName}`;
        updateSubBill();
        m.classList.remove('hidden');
    };

    window.updateSubBill = function() {
        const m = document.getElementById('subscribeModal');
        if (!m) return;
        const price = parseFloat(m.dataset.price || 40);
        const qty = parseFloat(document.getElementById('subQuantity')?.value || 1);
        const billEl = document.getElementById('subBillDisplay');
        if (billEl) {
            billEl.textContent = `₹${Math.round(price * qty)}`;
        }
    };

    // Form: Create Dynamic Crop Plot
    const newCropForm = document.getElementById('newCropForm');
    if (newCropForm) {
        newCropForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = newCropForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            const payload = {
                crop_name: document.getElementById('newCropName')?.value,
                variety: document.getElementById('newVariety')?.value,
                sowing_date: document.getElementById('newSowingDate')?.value,
                duration_days: document.getElementById('newDurationDays')?.value,
                acreage: document.getElementById('newAcres')?.value,
                soil_type: document.getElementById('newSoilType')?.value,
                pre_order_price: document.getElementById('newPricePerKg')?.value,
            };

            try {
                const res = await fetch('/api/crops/create-plot/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(`Crop Plot "${payload.crop_name}" registered! Duration: ${payload.duration_days} days.`, 'success');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error creating plot', 'danger');
                }
            } catch (err) {
                showToast('Failed to connect to server', 'danger');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Form: Edit Existing Crop Plot
    window.openEditCropModal = async function(plotId) {
        try {
            const res = await fetch(`/api/farmer/crops/${plotId}/edit/`);
            const data = await res.json();
            if (data.status === 'success') {
                const p = data.data;
                document.getElementById('editPlotId').value = p.id;
                document.getElementById('editCropName').value = p.crop_name;
                document.getElementById('editVariety').value = p.variety;
                document.getElementById('editSowingDate').value = p.sowing_date;
                document.getElementById('editDurationDays').value = p.duration_days;
                document.getElementById('editAcres').value = p.acreage;
                document.getElementById('editSoilType').value = p.soil_type;
                document.getElementById('editPricePerKg').value = p.pre_order_price;
                document.getElementById('editStatus').value = p.status;
                openModal('editCropModal');
            } else {
                showToast(data.message || 'Could not load plot details', 'danger');
            }
        } catch(e) {
            showToast('Network error loading crop details', 'danger');
        }
    };

    const editCropForm = document.getElementById('editCropForm');
    if (editCropForm) {
        editCropForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const plotId = document.getElementById('editPlotId').value;
            const payload = {
                crop_name: document.getElementById('editCropName')?.value,
                variety: document.getElementById('editVariety')?.value,
                sowing_date: document.getElementById('editSowingDate')?.value,
                duration_days: document.getElementById('editDurationDays')?.value,
                acreage: document.getElementById('editAcres')?.value,
                soil_type: document.getElementById('editSoilType')?.value,
                pre_order_price: document.getElementById('editPricePerKg')?.value,
                status: document.getElementById('editStatus')?.value,
            };

            try {
                const res = await fetch(`/api/farmer/crops/${plotId}/edit/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error updating plot', 'danger');
                }
            } catch(e) {
                showToast('Failed to save plot updates', 'danger');
            }
        });
    }

    // Delete Crop Plot with Confirmation
    window.confirmDeletePlot = function(plotId, cropName) {
        if (confirm(`Are you sure you want to permanently delete the cultivation plot "${cropName}"? This will also remove its daily timelines.`)) {
            fetch(`/api/farmer/crops/${plotId}/delete/`, { method: 'POST' })
                .then(r => r.json())
                .then(d => {
                    if (d.status === 'success') {
                        showToast(d.message, 'success');
                        const card = document.getElementById(`plot-card-${plotId}`);
                        if (card) card.remove();
                        else setTimeout(() => location.reload(), 600);
                    } else {
                        showToast(d.message || 'Error deleting plot', 'danger');
                    }
                })
                .catch(() => showToast('Failed to delete plot', 'danger'));
        }
    };

    // Form: Add Daily Update Log
    const addLogForm = document.getElementById('addLogForm');
    if (addLogForm) {
        addLogForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = addLogForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            const payload = {
                plot_id: document.getElementById('logPlotId')?.value,
                stage: document.getElementById('logStage')?.value,
                photo_url: document.getElementById('logPhotoUrl')?.value,
                notes: document.getElementById('logNotes')?.value,
                water_liters: document.getElementById('logWatering')?.value,
                fertilizer_applied: document.getElementById('logFertilizer')?.value,
            };

            try {
                const res = await fetch('/api/crops/add-log/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message || 'Published update to public feed!', 'success');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error posting update', 'danger');
                }
            } catch (err) {
                showToast('Failed to post daily update', 'danger');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Form: Subscribe / Pre-Order Crop
    const subscribeForm = document.getElementById('subscribeForm');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                plot_id: document.getElementById('subPlotId')?.value,
                quantity_kg: document.getElementById('subQuantity')?.value,
                delivery_address: document.getElementById('subAddress')?.value,
                phone: document.getElementById('subPhone')?.value,
            };

            try {
                const res = await fetch('/api/customer/subscribe/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message || 'Pre-order confirmed! Farmer has received your request.', 'success');
                    closeModal('subscribeModal');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error subscribing', 'danger');
                }
            } catch (err) {
                showToast('Failed to place pre-order', 'danger');
            }
        });
    }

    // Place Order for Farming Supplies or Produce
    window.placeSupplyOrder = async function(productId, title, price) {
        const qty = prompt(`How many units of "${title}" (₹${price}/unit) would you like to order?`, "1");
        if (!qty || isNaN(qty) || parseInt(qty) <= 0) return;

        try {
            const res = await fetch('/api/store/order/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId, quantity: parseInt(qty) })
            });
            const data = await res.json();
            if (data.status === 'success') {
                showToast(data.message, 'success');
                setTimeout(() => location.reload(), 1000);
            } else {
                showToast(data.message || 'Error placing order', 'danger');
            }
        } catch(e) {
            showToast('Network error placing order', 'danger');
        }
    };

    // Admin Modals
    const btnOpenNewCropLibModal = document.getElementById('btnOpenNewCropLibModal');
    if (btnOpenNewCropLibModal) {
        btnOpenNewCropLibModal.addEventListener('click', () => {
            openModal('newCropLibModal');
        });
    }

    const btnOpenNewSupplyModal = document.getElementById('btnOpenNewSupplyModal');
    if (btnOpenNewSupplyModal) {
        btnOpenNewSupplyModal.addEventListener('click', () => {
            openModal('newSupplyModal');
        });
    }

    // Admin Form: Add Crop to Library
    const newCropLibForm = document.getElementById('newCropLibForm');
    if (newCropLibForm) {
        newCropLibForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                key: document.getElementById('libCropKey')?.value || document.getElementById('libCropName')?.value.toLowerCase().replace(/\s+/g, '_'),
                name: document.getElementById('libCropName')?.value,
                category: document.getElementById('libCategory')?.value || 'Grains',
                season: document.getElementById('libSeason')?.value,
                npk_n: document.getElementById('libN')?.value,
                npk_p: document.getElementById('libP')?.value,
                npk_k: document.getElementById('libK')?.value,
                optimal_ph: document.getElementById('libPhRange')?.value || '6.0 - 7.0',
                water_need: document.getElementById('libWaterNeed')?.value || 'Moderate',
                duration: document.getElementById('libDuration')?.value || '120 days',
                market_value: document.getElementById('libMarketPrice')?.value || 'High',
                tagline: document.getElementById('libTagline')?.value || 'Scientific Crop Registry',
                tips: document.getElementById('libTips')?.value || 'Ensure proper drainage and timely fertilization.',
            };

            try {
                const res = await fetch('/api/admin/add-crop/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(`"${payload.name}" added to Crop Library master!`, 'success');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error adding crop', 'danger');
                }
            } catch (err) {
                showToast('Failed to connect', 'danger');
            }
        });
    }

    // Admin Form: Add Supply Product
    const newSupplyForm = document.getElementById('newSupplyForm');
    if (newSupplyForm) {
        newSupplyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                title: document.getElementById('supTitle')?.value || document.getElementById('supName')?.value,
                category: document.getElementById('supCategory')?.value,
                price: document.getElementById('supPrice')?.value,
                unit: document.getElementById('supUnit')?.value,
                stock: document.getElementById('supStock')?.value,
                image_url: document.getElementById('supImage')?.value || 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=500&q=80',
                description: document.getElementById('supDescription')?.value,
            };

            try {
                const res = await fetch('/api/admin/add-product/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(`Product "${payload.title}" added to CRM!`, 'success');
                    setTimeout(() => location.reload(), 800);
                } else {
                    showToast(data.message || 'Error adding supply product', 'danger');
                }
            } catch (err) {
                showToast('Failed to connect', 'danger');
            }
        });
    }

    // Admin User Management Operations
    window.toggleUserActive = async function(userId, currentStatus) {
        const actionStr = currentStatus ? 'deactivate' : 'activate';
        if (confirm(`Are you sure you want to ${actionStr} this user account?`)) {
            try {
                const res = await fetch(`/api/admin/users/${userId}/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'toggle_active' })
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                    setTimeout(() => location.reload(), 600);
                } else {
                    showToast(data.message || 'Action failed', 'danger');
                }
            } catch(e) {
                showToast('Network error updating user', 'danger');
            }
        }
    };

    window.changeUserRole = async function(userId, newRole) {
        try {
            const res = await fetch(`/api/admin/users/${userId}/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'change_role', role: newRole })
            });
            const data = await res.json();
            if (data.status === 'success') {
                showToast(data.message, 'success');
            } else {
                showToast(data.message || 'Role change failed', 'danger');
            }
        } catch(e) {
            showToast('Network error changing role', 'danger');
        }
    };

    window.deleteUserAdmin = async function(userId, username) {
        if (confirm(`WARNING: Permanently delete user account "${username}" and all associated data? This action cannot be undone.`)) {
            try {
                const res = await fetch(`/api/admin/users/${userId}/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'delete_user' })
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                    const row = document.getElementById(`user-row-${userId}`);
                    if (row) row.remove();
                    else setTimeout(() => location.reload(), 600);
                } else {
                    showToast(data.message || 'Deletion failed', 'danger');
                }
            } catch(e) {
                showToast('Network error deleting user', 'danger');
            }
        }
    };

    // Admin Delete Product & Delete Crop Library Item
    window.deleteSupplyProductAdmin = function(prodId, title) {
        if (confirm(`Delete product "${title}" from catalog?`)) {
            fetch(`/api/admin/products/${prodId}/delete/`, { method: 'POST' })
                .then(r => r.json())
                .then(d => {
                    if (d.status === 'success') {
                        showToast(d.message, 'success');
                        const row = document.getElementById(`prod-row-${prodId}`);
                        if (row) row.remove();
                    } else showToast(d.message, 'danger');
                });
        }
    };

    window.deleteCropLibAdmin = function(cropId, name) {
        if (confirm(`Remove "${name}" from Crop Library Master?`)) {
            fetch(`/api/admin/crops/${cropId}/delete/`, { method: 'POST' })
                .then(r => r.json())
                .then(d => {
                    if (d.status === 'success') {
                        showToast(d.message, 'success');
                        const row = document.getElementById(`crop-row-${cropId}`);
                        if (row) row.remove();
                    } else showToast(d.message, 'danger');
                });
        }
    };

    // =========================================================================
    // MODAL DIALOG CONTROLLER (GLOBAL)
    // =========================================================================
    window.openModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
        }
    };

    window.closeModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    };

    // Close on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                backdrop.classList.add('hidden');
                backdrop.style.display = 'none';
            }
        });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-backdrop').forEach(modal => {
                modal.classList.add('hidden');
                modal.style.display = 'none';
            });
        }
    });

    // =========================================================================
    // CAMERA CAPTURE & PHOTO UPLOAD HELPER
    // =========================================================================
    window.handleImageUpload = async function(fileInput, targetUrlInputId, previewImgId) {
        if (!fileInput.files || !fileInput.files[0]) return;
        const file = fileInput.files[0];

        // 1. Show local preview immediately using FileReader
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewEl = document.getElementById(previewImgId);
            if (previewEl) {
                previewEl.src = e.target.result;
                previewEl.classList.remove('hidden');
                previewEl.style.display = 'block';
                const parent = previewEl.parentElement;
                if (parent) parent.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);

        // 2. Upload file to server endpoint
        const formData = new FormData();
        formData.append('photo', file);

        try {
            showToast('Uploading photo from device/camera...', 'info');
            const res = await fetch('/api/upload/photo/', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.status === 'success' && data.url) {
                const urlInput = document.getElementById(targetUrlInputId);
                if (urlInput) urlInput.value = data.url;
                showToast('Photo uploaded successfully!', 'success');
            } else {
                // Fallback: use dataURL if upload route had an issue
                const urlInput = document.getElementById(targetUrlInputId);
                if (urlInput) urlInput.value = reader.result;
                showToast(data.message || 'Saved local photo snapshot', 'info');
            }
        } catch(err) {
            showToast('Photo ready (offline snapshot)', 'info');
        }
    };
    // =========================================================================
    // BLOG POST AUTHORING & LINKING TO MY CROP
    // =========================================================================
    window.openBlogCreateModal = function() {
        if (document.getElementById('blogPostId')) document.getElementById('blogPostId').value = '';
        if (document.getElementById('blogTitle')) document.getElementById('blogTitle').value = '';
        if (document.getElementById('blogSummary')) document.getElementById('blogSummary').value = '';
        if (document.getElementById('blogContent')) document.getElementById('blogContent').value = '';
        if (document.getElementById('blogCover')) document.getElementById('blogCover').value = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80';
        openModal('blogAuthorModal');
    };

    const blogAuthorForm = document.getElementById('blogAuthorForm');
    if (blogAuthorForm) {
        blogAuthorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = blogAuthorForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="material-symbols-outlined spin">sync</span> Saving Article...';
            }

            const payload = {
                post_id: document.getElementById('blogPostId')?.value || null,
                title: document.getElementById('blogTitle')?.value,
                summary: document.getElementById('blogSummary')?.value,
                content: document.getElementById('blogContent')?.value,
                category_id: document.getElementById('blogCategorySelect')?.value || null,
                crop_plot_id: document.getElementById('blogCropPlotSelect')?.value || null,
                cover_image: document.getElementById('blogCover')?.value,
                status: document.getElementById('blogStatusSelect')?.value || 'published'
            };

            try {
                const res = await fetch('/api/blog/save/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message || 'Article published successfully!', 'success');
                    closeModal('blogAuthorModal');
                    setTimeout(() => {
                        const hasTab = window.location.search.includes('tab=');
                        const targetUrl = hasTab ? window.location.href : (window.location.pathname + '?tab=tab-farmer-blog');
                        window.location.href = targetUrl;
                    }, 600);
                } else {
                    showToast(data.message || 'Error saving post', 'danger');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHtml;
                    }
                }
            } catch(e) {
                showToast('Failed to save article: ' + e.message, 'danger');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    }

    window.deleteBlogPost = function(postId, title) {
        if (confirm(`Delete article "${title}"?`)) {
            fetch(`/api/blog/delete/${postId}/`, { method: 'POST' })
                .then(r => r.json())
                .then(d => {
                    if (d.status === 'success') {
                        showToast(d.message, 'success');
                        const el = document.getElementById(`blog-card-${postId}`) || document.getElementById(`blog-row-${postId}`);
                        if (el) el.remove();
                    } else showToast(d.message, 'danger');
                });
        }
    };

    window.toggleAdminBlogStatus = function(postId, newStatus) {
        fetch(`/api/admin/blog/toggle/${postId}/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        })
        .then(r => r.json())
        .then(d => {
            if (d.status === 'success') showToast(d.message, 'success');
            else showToast(d.message, 'danger');
        });
    };

    // Live Open-Meteo Weather Loader
    window.fetchLiveWeather = async function(lat = 10.7870, lon = 79.1378, cityName = 'Thanjavur Basin') {
        const tempEl = document.getElementById('liveTempDisplay');
        const condEl = document.getElementById('liveCondDisplay');
        const humEl = document.getElementById('liveHumDisplay');
        const windEl = document.getElementById('liveWindDisplay');
        const rainEl = document.getElementById('liveRainDisplay');
        const sourceEl = document.getElementById('liveWeatherSource');

        try {
            const res = await fetch(`/api/weather/live/?lat=${lat}&lon=${lon}&city=${encodeURIComponent(cityName)}`);
            const data = await res.json();
            if (data.current) {
                if (tempEl) tempEl.textContent = `${Math.round(data.current.temperature)}°C`;
                if (condEl) condEl.textContent = data.current.condition;
                if (humEl) humEl.textContent = `${data.current.humidity}%`;
                if (windEl) windEl.textContent = `${data.current.wind_speed} km/h`;
                if (rainEl) rainEl.textContent = `${data.current.precipitation} mm`;
                if (sourceEl) sourceEl.textContent = data.source || data.message;
            }
        } catch(e) {
            if (sourceEl) sourceEl.textContent = 'Weather station offline (Local backup active)';
        }
    };

    // Profile Settings Form
    const profileForm = document.getElementById('profileSettingsForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                first_name: document.getElementById('profileFirstName')?.value,
                last_name: document.getElementById('profileLastName')?.value,
                email: document.getElementById('profileEmail')?.value,
                phone: document.getElementById('profilePhone')?.value,
                farm_location: document.getElementById('profileLocation')?.value,
                farm_size_acres: document.getElementById('profileAcres')?.value
            };

            try {
                const res = await fetch('/api/profile/update/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                } else showToast(data.message || 'Error updating profile', 'danger');
            } catch(e) {
                showToast('Failed to update profile', 'danger');
            }
        });
    }


    // Fertilizer Dosage Calculator Helper
    window.calculateFertilizerDosage = function() {
        const crop = document.getElementById('calcCropSelect')?.value || 'rice';
        const acres = parseFloat(document.getElementById('calcAcresInput')?.value || 1.0);
        const resEl = document.getElementById('calcResults');
        if (!resEl) return;

        let ureaRate = 1.3, dapRate = 0.7, mopRate = 0.6;
        if (crop === 'maize') { ureaRate = 1.6; dapRate = 0.9; mopRate = 0.5; }
        if (crop === 'cotton') { ureaRate = 1.8; dapRate = 1.0; mopRate = 0.8; }
        if (crop === 'banana') { ureaRate = 2.4; dapRate = 1.2; mopRate = 2.0; }

        const ureaBags = (acres * ureaRate).toFixed(1);
        const dapBags = (acres * dapRate).toFixed(1);
        const mopBags = (acres * mopRate).toFixed(1);

        resEl.innerHTML = `
            <div class="dosage-badge">
                🌱 Recommended for ${acres} Acres (${crop.toUpperCase()}): 
                <strong>${ureaBags} Bags Urea (45kg)</strong> • 
                <strong>${dapBags} Bags DAP</strong> • 
                <strong>${mopBags} Bags MOP</strong>
            </div>
        `;
    };

    // Filter Crop Library search
    window.filterCropLibrary = function(query) {
        const cards = document.querySelectorAll('.crop-lib-card');
        const q = query.toLowerCase().trim();
        cards.forEach(card => {
            const name = card.dataset.name || '';
            const text = card.textContent.toLowerCase();
            if (name.includes(q) || text.includes(q)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    };

    // Filter Admin Table
    window.filterAdminCropTable = function(query) {
        const table = document.getElementById('adminCropTable');
        if (!table) return;
        const rows = table.querySelectorAll('tbody tr');
        const q = query.toLowerCase().trim();
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(q) ? '' : 'none';
        });
    };

    // Auto-fill weather into Predictor inputs
    const btnAutoFillClimate = document.getElementById('btnAutoFillClimate');
    if (btnAutoFillClimate) {
        btnAutoFillClimate.addEventListener('click', () => {
            const tempVal = document.getElementById('weatherTemp')?.textContent.replace('°C', '').trim();
            const humVal = document.getElementById('weatherHumidity')?.textContent.replace('%', '').trim();
            const rainVal = document.getElementById('weatherRain')?.textContent.replace('mm', '').trim();

            if (tempVal && !tempVal.includes('--')) {
                const tempInput = document.getElementById('temperature');
                if (tempInput) {
                    tempInput.value = parseFloat(tempVal);
                    syncSlider('temperature', parseFloat(tempVal));
                }
            }
            if (humVal && !humVal.includes('--')) {
                const humInput = document.getElementById('humidity');
                if (humInput) {
                    humInput.value = parseFloat(humVal);
                    syncSlider('humidity', parseFloat(humVal));
                }
            }
            if (rainVal && !rainVal.includes('--')) {
                const rainInput = document.getElementById('rainfall');
                if (rainInput) {
                    const rainFloat = parseFloat(rainVal);
                    rainInput.value = rainFloat < 20 ? 160 : rainFloat; // agronomy baseline
                    syncSlider('rainfall', rainInput.value);
                }
            }
            showToast('Climate inputs synchronized with live weather station!', 'success');
        });
    }

    // Input-Slider sync helper
    window.syncSlider = function(inputId, val) {
        const input = document.getElementById(inputId);
        const slider = document.getElementById(inputId + '_slider') || document.getElementById(inputId.substring(0, 4) + '_slider');
        if (input) input.value = val;
        if (slider) slider.value = val;
    };

    // Quick Soil Presets for Predictor
    window.applyPreset = function(presetType) {
        const presets = {
            rice: { N: 90, P: 42, K: 43, ph: 6.5, temp: 26.0, hum: 82.0, rain: 202.0 },
            coffee: { N: 101, P: 28, K: 30, ph: 6.8, temp: 25.5, hum: 58.0, rain: 158.0 },
            cotton: { N: 118, P: 46, K: 20, ph: 6.9, temp: 24.0, hum: 80.0, rain: 80.0 },
            maize: { N: 80, P: 48, K: 20, ph: 6.2, temp: 22.0, hum: 65.0, rain: 90.0 },
            apple: { N: 20, P: 134, K: 199, ph: 5.9, temp: 22.5, hum: 92.0, rain: 112.0 }
        };
        const p = presets[presetType];
        if (!p) return;

        ['N', 'P', 'K', 'ph'].forEach(k => {
            const el = document.getElementById(k);
            if (el) {
                el.value = p[k];
                syncSlider(k, p[k]);
            }
        });
        document.getElementById('temperature').value = p.temp;
        syncSlider('temperature', p.temp);
        document.getElementById('humidity').value = p.hum;
        syncSlider('humidity', p.hum);
        document.getElementById('rainfall').value = p.rain;
        syncSlider('rainfall', p.rain);

        showToast(`Applied preset: ${presetType.toUpperCase()}`, 'info');
    };

    // =========================================================================
    // SUBSCRIBER MANAGEMENT & CUSTOMER ALERTS (FARMER & CUSTOMER)
    // =========================================================================
    window.updateSubscriberStatus = async function(subId, newStatus) {
        try {
            const res = await fetch(`/api/farmer/subscriptions/${subId}/status/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (data.status === 'success') {
                showToast(data.message, 'success');
            } else {
                showToast(data.message || 'Status update failed', 'danger');
            }
        } catch(e) {
            showToast('Network error updating subscription', 'danger');
        }
    };

    window.openNotifySubscriberModal = function(subId, customerUsername, cropName) {
        const subIdInput = document.getElementById('notifySubId');
        if (subIdInput) subIdInput.value = subId;
        const heading = document.getElementById('notifyModalHeading');
        if (heading) heading.textContent = `Send Alert to ${customerUsername} (${cropName})`;
        openModal('notifySubscriberModal');
    };

    const notifySubscriberForm = document.getElementById('notifySubscriberForm');
    if (notifySubscriberForm) {
        notifySubscriberForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const subId = document.getElementById('notifySubId')?.value;
            const message = document.getElementById('notifyMessage')?.value;

            try {
                const res = await fetch(`/api/farmer/subscriptions/${subId}/notify/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: message })
                });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                    closeModal('notifySubscriberModal');
                    document.getElementById('notifyMessage').value = '';
                } else {
                    showToast(data.message || 'Error sending alert', 'danger');
                }
            } catch(e) {
                showToast('Failed to send notification', 'danger');
            }
        });
    }

    // Filter farmer subscriber table by search query
    window.filterSubscribersTable = function(q) {
        q = q.toLowerCase().trim();
        const rows = document.querySelectorAll('#farmerSubscribersTable tbody tr.sub-row');
        rows.forEach(r => {
            const text = r.textContent.toLowerCase();
            r.style.display = text.includes(q) ? '' : 'none';
        });
    };

    // Filter farmer subscriber table by crop
    window.filterSubscribersByCrop = function(crop) {
        crop = crop.toLowerCase().trim();
        const rows = document.querySelectorAll('#farmerSubscribersTable tbody tr.sub-row');
        rows.forEach(r => {
            const rowCrop = r.dataset.crop || '';
            if (!crop || rowCrop.includes(crop)) {
                r.style.display = '';
            } else {
                r.style.display = 'none';
            }
        });
    };

    // Customer Unsubscribe / Cancel
    window.cancelCustomerSubscription = async function(subId, cropName) {
        if (confirm(`Are you sure you want to cancel your pre-order subscription for ${cropName}?`)) {
            try {
                const res = await fetch(`/api/customer/subscriptions/${subId}/cancel/`, { method: 'POST' });
                const data = await res.json();
                if (data.status === 'success') {
                    showToast(data.message, 'success');
                    const card = document.getElementById(`customer-sub-card-${subId}`);
                    if (card) card.remove();
                    else setTimeout(() => location.reload(), 600);
                } else {
                    showToast(data.message || 'Error cancelling subscription', 'danger');
                }
            } catch(e) {
                showToast('Network error cancelling subscription', 'danger');
            }
        }
    };

    // Customer In-Dashboard Blog Filtering & Search
    window.filterCustomerBlogPosts = function(q) {
        q = q.toLowerCase().trim();
        const cards = document.querySelectorAll('#customerBlogArticlesGrid .customer-blog-card');
        cards.forEach(c => {
            const text = c.textContent.toLowerCase();
            c.style.display = text.includes(q) ? 'flex' : 'none';
        });
    };

    window.filterCustomerBlogCategory = function(cat) {
        cat = cat.toLowerCase().trim();
        const pills = document.querySelectorAll('#customerBlogCategoryPills button');
        pills.forEach(p => {
            const pText = p.textContent.toLowerCase();
            if ((cat === 'all' && pText.includes('all')) || pText.includes(cat)) {
                p.style.background = '#166534';
                p.style.color = 'white';
            } else {
                p.style.background = '#ffffff';
                p.style.color = '#334155';
            }
        });

        const cards = document.querySelectorAll('#customerBlogArticlesGrid .customer-blog-card');
        cards.forEach(c => {
            const cCat = (c.dataset.category || '').toLowerCase();
            if (cat === 'all' || cCat.includes(cat)) {
                c.style.display = 'flex';
            } else {
                c.style.display = 'none';
            }
        });
    };
});


