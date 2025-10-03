const API_KEY = '3076b8245181343ce5c16a6e554e5adb';
const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('cityInput');
const locationBtn = document.getElementById('locationBtn');
const errorMessage = document.getElementById('errorMessage');
const loadingMessage = document.getElementById('loadingMessage');
const mainWeather = document.getElementById('mainWeather');
const forecastSection = document.getElementById('forecastSection');
const unitToggle = document.getElementById('unitToggle');
const addFavoriteBtn = document.getElementById('addFavoriteBtn');
const shareBtn = document.getElementById('shareBtn');
const shareModal = document.getElementById('shareModal');
const closeModal = document.getElementById('closeModal');
const copyBtn = document.getElementById('copyBtn');
const compareBtn = document.getElementById('compareBtn');

// Weather Quotes Database
const weatherQuotes = {
    clear: [
        { quote: "Keep your face to the sunshine and you cannot see a shadow.", author: "Helen Keller" },
        { quote: "The sun always shines above the clouds.", author: "Paul F. Davis" },
        { quote: "Wherever you go, no matter what the weather, always bring your own sunshine.", author: "Anthony J. D'Angelo" },
        { quote: "A sunny disposition is worth more than fortune.", author: "Andrew Carnegie" },
        { quote: "The sun does not shine for a few trees and flowers, but for the wide world's joy.", author: "Henry Ward Beecher" }
    ],
    clouds: [
        { quote: "Behind every cloud is another cloud.", author: "Judy Garland" },
        { quote: "Clouds come floating into my life, no longer to carry rain or usher storm, but to add color to my sunset sky.", author: "Rabindranath Tagore" },
        { quote: "There are no rules of architecture for a castle in the clouds.", author: "Gilbert K. Chesterton" },
        { quote: "Even on cloudy days, the sun is shining somewhere.", author: "Janet Fitch" },
        { quote: "Every cloud has a silver lining.", author: "John Milton" }
    ],
    rain: [
        { quote: "Let the rain kiss you. Let the rain beat upon your head with silver liquid drops.", author: "Langston Hughes" },
        { quote: "Some people feel the rain. Others just get wet.", author: "Bob Marley" },
        { quote: "Life isn't about waiting for the storm to pass, it's about learning to dance in the rain.", author: "Vivian Greene" },
        { quote: "Rain is grace; rain is the sky descending to the earth.", author: "John Updike" },
        { quote: "The best thing one can do when it's raining is to let it rain.", author: "Henry Wadsworth Longfellow" }
    ],
    snow: [
        { quote: "Snowflakes are one of nature's most fragile things, but just look what they can do when they stick together.", author: "Vesta M. Kelly" },
        { quote: "The snow doesn't give a soft white damn whom it touches.", author: "E.E. Cummings" },
        { quote: "A snowflake is winter's butterfly.", author: "Unknown" },
        { quote: "Kindness is like snow - it beautifies everything it covers.", author: "Kahlil Gibran" },
        { quote: "Winter is not a season, it's a celebration.", author: "Anamika Mishra" }
    ],
    thunderstorm: [
        { quote: "Thunder is good, thunder is impressive; but it is lightning that does the work.", author: "Mark Twain" },
        { quote: "The storm is an artist; the rainbow is its masterpiece.", author: "Matshona Dhliwayo" },
        { quote: "In the midst of winter, I found there was, within me, an invincible summer.", author: "Albert Camus" },
        { quote: "Life is a storm, my young friend. You will bask in the sunlight one moment, be shattered on the rocks the next.", author: "Alexandre Dumas" },
        { quote: "Storms make trees take deeper roots.", author: "Dolly Parton" }
    ],
    mist: [
        { quote: "The fog comes on little cat feet.", author: "Carl Sandburg" },
        { quote: "Sometimes fate is like a small sandstorm that keeps changing directions.", author: "Haruki Murakami" },
        { quote: "When you can't see the path ahead, trust in the journey.", author: "Unknown" },
        { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
        { quote: "Even in the fog, the path will reveal itself one step at a time.", author: "Unknown" }
    ],
    default: [
        { quote: "Climate is what we expect, weather is what we get.", author: "Mark Twain" },
        { quote: "There's no such thing as bad weather, only inappropriate clothing.", author: "Sir Ranulph Fiennes" },
        { quote: "Weather is a great metaphor for life - sometimes it's good, sometimes it's bad, and there's nothing you can do about it.", author: "Terri Guillemets" },
        { quote: "Don't knock the weather; nine-tenths of the people couldn't start a conversation if it didn't change once in a while.", author: "Kin Hubbard" },
        { quote: "Sunshine is delicious, rain is refreshing, wind braces us up, snow is exhilarating; there is really no such thing as bad weather, only different kinds of good weather.", author: "John Ruskin" }
    ]
};

// Function to update quote based on weather
function updateWeatherQuote(weatherMain) {
    let quoteCategory = 'default';
    
    const weather = weatherMain.toLowerCase();
    
    if (weather.includes('clear')) {
        quoteCategory = 'clear';
    } else if (weather.includes('cloud')) {
        quoteCategory = 'clouds';
    } else if (weather.includes('rain') || weather.includes('drizzle')) {
        quoteCategory = 'rain';
    } else if (weather.includes('snow')) {
        quoteCategory = 'snow';
    } else if (weather.includes('thunder') || weather.includes('storm')) {
        quoteCategory = 'thunderstorm';
    } else if (weather.includes('mist') || weather.includes('fog') || weather.includes('haze')) {
        quoteCategory = 'mist';
    }
    
    const quotes = weatherQuotes[quoteCategory];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    
    document.getElementById('weatherQuote').textContent = randomQuote.quote;
    document.getElementById('quoteAuthor').textContent = `— ${randomQuote.author}`;
}
// State management
let currentUnit = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit
let currentWeatherData = null;
let currentCityName = '';
let currentCoords = null;
let favorites = [];

// Temperature conversion functions
function celsiusToFahrenheit(celsius) {
    return (celsius * 9/5) + 32;
}

function fahrenheitToCelsius(fahrenheit) {
    return (fahrenheit - 32) * 5/9;
}

// Load favorites
function loadFavorites() {
    displayFavorites();
}

// Save favorites
function saveFavorites() {
    displayFavorites();
}

// Display favorites
function displayFavorites() {
    const favoritesContainer = document.getElementById('favoritesContainer');
    
    if (favorites.length === 0) {
        favoritesContainer.innerHTML = '<div class="no-favorites">No favorite cities yet. Add some!</div>';
        return;
    }
    
    favoritesContainer.innerHTML = '';
    favorites.forEach((fav, index) => {
        const card = document.createElement('div');
        card.className = 'favorite-card';
        const displayTemp = currentUnit === 'metric' ? fav.temp : Math.round(celsiusToFahrenheit(fav.temp));
        card.innerHTML = `
            <button class="remove-favorite" data-index="${index}">
                <i class="fas fa-times"></i>
            </button>
            <div class="city-name">${fav.name}</div>
            <div class="temp">${displayTemp}°${currentUnit === 'metric' ? 'C' : 'F'}</div>
            <div class="desc">${fav.description}</div>
        `;
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.remove-favorite')) {
                fetchWeather(fav.name);
            }
        });
        
        const removeBtn = card.querySelector('.remove-favorite');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFavorite(index);
        });
        
        favoritesContainer.appendChild(card);
    });
}

// Add to favorites
function addToFavorites() {
    if (!currentWeatherData) return;
    
    const exists = favorites.some(fav => fav.name === currentCityName);
    
    if (exists) {
        showError('This city is already in your favorites!');
        return;
    }
    
    favorites.push({
        name: currentCityName,
        temp: Math.round(currentWeatherData.main.temp),
        description: currentWeatherData.weather[0].description
    });
    
    saveFavorites();
    addFavoriteBtn.classList.add('favorited');
    showSuccess('Added to favorites!');
}

// Remove from favorites
function removeFavorite(index) {
    favorites.splice(index, 1);
    saveFavorites();
    
    if (currentCityName === favorites[index]?.name) {
        addFavoriteBtn.classList.remove('favorited');
    }
}

// Toggle temperature unit
unitToggle.addEventListener('click', () => {
    currentUnit = currentUnit === 'metric' ? 'imperial' : 'metric';
    unitToggle.innerHTML = `<i class="fas fa-temperature-high"></i> °${currentUnit === 'metric' ? 'C' : 'F'}`;
    
    // Refresh all data with new unit
    if (currentCoords) {
        fetchWeatherByCoords(currentCoords.lat, currentCoords.lon);
    }
    
    displayFavorites();
});

// Share weather
shareBtn.addEventListener('click', () => {
    if (!currentWeatherData) return;
    
    const tempUnit = currentUnit === 'metric' ? 'C' : 'F';
    const shareText = `
🌤️ Weather in ${currentCityName}

🌡️ Temperature: ${Math.round(currentWeatherData.main.temp)}°${tempUnit}
💨 Feels Like: ${Math.round(currentWeatherData.main.feels_like)}°${tempUnit}
📝 Conditions: ${currentWeatherData.weather[0].description}
💧 Humidity: ${currentWeatherData.main.humidity}%
🌬️ Wind Speed: ${Math.round(currentWeatherData.wind.speed * 3.6)} km/h
👁️ Visibility: ${(currentWeatherData.visibility / 1000).toFixed(1)} km

Generated by Weather Pro 🌍
    `.trim();
    
    document.getElementById('shareText').textContent = shareText;
    shareModal.classList.remove('hidden');
});

closeModal.addEventListener('click', () => {
    shareModal.classList.add('hidden');
});

shareModal.addEventListener('click', (e) => {
    if (e.target === shareModal) {
        shareModal.classList.add('hidden');
    }
});

copyBtn.addEventListener('click', () => {
    const shareText = document.getElementById('shareText').textContent;
    navigator.clipboard.writeText(shareText).then(() => {
        document.getElementById('copySuccess').classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('copySuccess').classList.add('hidden');
        }, 2000);
    });
});

// Compare cities (2 cities only)
compareBtn.addEventListener('click', async () => {
    const city1 = document.getElementById('compareCity1').value.trim();
    const city2 = document.getElementById('compareCity2').value.trim();
    
    const cities = [city1, city2].filter(c => c);
    
    if (cities.length < 2) {
        showError('Please enter both cities to compare');
        return;
    }
    
    const compareContainer = document.getElementById('compareContainer');
    compareContainer.innerHTML = '';
    showLoading(true);
    
    try {
        for (const city of cities) {
            const data = await fetchWeatherForCompare(city);
            if (data) {
                const card = createCompareCard(data);
                compareContainer.appendChild(card);
            }
        }
    } catch (error) {
        showError('Failed to compare cities');
    } finally {
        showLoading(false);
    }
});

async function fetchWeatherForCompare(city) {
    try {
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();
        
        if (!geoData || geoData.length === 0) {
            return null;
        }
        
        const { lat, lon } = geoData[0];
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;
        const weatherResponse = await fetch(weatherUrl);
        return await weatherResponse.json();
    } catch (error) {
        return null;
    }
}

function createCompareCard(data) {
    const card = document.createElement('div');
    card.className = 'compare-card';
    
    const iconClass = getWeatherIcon(data.weather[0].icon);
    const tempUnit = currentUnit === 'metric' ? 'C' : 'F';
    
    card.innerHTML = `
        <h4>${data.name}, ${data.sys.country}</h4>
        <div class="icon"><i class="fas ${iconClass}"></i></div>
        <div class="temp">${Math.round(data.main.temp)}°${tempUnit}</div>
        <div class="desc">${data.weather[0].description}</div>
        <div class="compare-details">
            <div class="compare-detail">
                <div class="compare-detail-label">Feels Like</div>
                <div class="compare-detail-value">${Math.round(data.main.feels_like)}°${tempUnit}</div>
            </div>
            <div class="compare-detail">
                <div class="compare-detail-label">Humidity</div>
                <div class="compare-detail-value">${data.main.humidity}%</div>
            </div>
            <div class="compare-detail">
                <div class="compare-detail-label">Wind Speed</div>
                <div class="compare-detail-value">${Math.round(data.wind.speed * 3.6)} km/h</div>
            </div>
            <div class="compare-detail">
                <div class="compare-detail-label">Pressure</div>
                <div class="compare-detail-value">${data.main.pressure} hPa</div>
            </div>
        </div>
    `;
    
    return card;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => errorMessage.classList.add('hidden'), 5000);
}

function showSuccess(message) {
    const successMsg = document.createElement('div');
    successMsg.className = 'error-message';
    successMsg.style.background = 'rgba(46, 204, 113, 0.2)';
    successMsg.style.borderColor = 'rgba(46, 204, 113, 0.5)';
    successMsg.textContent = message;
    errorMessage.parentNode.insertBefore(successMsg, errorMessage);
    setTimeout(() => successMsg.remove(), 3000);
}

function showLoading(show) {
    loadingMessage.classList.toggle('hidden', !show);
}

function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': 'fa-sun',
        '01n': 'fa-moon',
        '02d': 'fa-cloud-sun',
        '02n': 'fa-cloud-moon',
        '03d': 'fa-cloud',
        '03n': 'fa-cloud',
        '04d': 'fa-cloud',
        '04n': 'fa-cloud',
        '09d': 'fa-cloud-showers-heavy',
        '09n': 'fa-cloud-showers-heavy',
        '10d': 'fa-cloud-sun-rain',
        '10n': 'fa-cloud-moon-rain',
        '11d': 'fa-bolt',
        '11n': 'fa-bolt',
        '13d': 'fa-snowflake',
        '13n': 'fa-snowflake',
        '50d': 'fa-smog',
        '50n': 'fa-smog'
    };
    return iconMap[iconCode] || 'fa-cloud';
}

function updateBackground(weatherMain, icon) {
    document.body.className = '';
    
    if (icon.includes('n')) {
        document.body.classList.add('night');
    } else if (weatherMain.toLowerCase().includes('clear')) {
        document.body.classList.add('clear-day');
    } else if (weatherMain.toLowerCase().includes('cloud')) {
        document.body.classList.add('cloudy');
    } else if (weatherMain.toLowerCase().includes('rain') || weatherMain.toLowerCase().includes('drizzle')) {
        document.body.classList.add('rainy');
    } else if (weatherMain.toLowerCase().includes('snow')) {
        document.body.classList.add('snowy');
    }
}
function displayCurrentWeather(data) {
    // ... existing code ...
    
    updateBackground(data.weather[0].main, data.weather[0].icon);
    
    // Add this line to update the quote
    updateWeatherQuote(data.weather[0].main);
    
    // ... rest of the code ...
}

function displayCurrentWeather(data) {
    currentWeatherData = data;
    
    let locationText = data.name;
    if (data.state) {
        locationText += `, ${data.state}`;
    }
    locationText += `, ${data.sys.country}`;
    currentCityName = locationText;
    
    document.getElementById('cityName').textContent = locationText;
    
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    document.getElementById('dateTime').textContent = now.toLocaleDateString('en-US', options);
    
    const tempUnit = currentUnit === 'metric' ? '°C' : '°F';
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}${tempUnit}`;
    document.getElementById('description').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}${tempUnit}`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('cloudiness').textContent = `${data.clouds.all}%`;
    
    // Sunrise and Sunset
    const sunrise = new Date(data.sys.sunrise * 1000);
    const sunset = new Date(data.sys.sunset * 1000);
    document.getElementById('sunrise').textContent = sunrise.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('sunset').textContent = sunset.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    const iconClass = getWeatherIcon(data.weather[0].icon);
    document.getElementById('mainIcon').innerHTML = `<i class="fas ${iconClass}"></i>`;
    
    updateBackground(data.weather[0].main, data.weather[0].icon);
    
    // Check if city is in favorites
    const isFavorite = favorites.some(fav => fav.name === locationText);
    if (isFavorite) {
        addFavoriteBtn.classList.add('favorited');
    } else {
        addFavoriteBtn.classList.remove('favorited');
    }
    
    mainWeather.classList.remove('hidden');
}

// Air Quality Index
async function fetchAirQuality(lat, lon) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
        const response = await fetch(url);
        const data = await response.json();
        displayAirQuality(data);
    } catch (error) {
        console.error('Failed to fetch air quality data');
    }
}

function displayAirQuality(data) {
    const aqi = data.list[0].main.aqi;
    const components = data.list[0].components;
    
    const aqiLabels = {
        1: { label: 'Good', desc: 'Air quality is satisfactory, and air pollution poses little or no risk.', class: 'aqi-good' },
        2: { label: 'Fair', desc: 'Air quality is acceptable. However, there may be a risk for some people.', class: 'aqi-fair' },
        3: { label: 'Moderate', desc: 'Members of sensitive groups may experience health effects.', class: 'aqi-moderate' },
        4: { label: 'Poor', desc: 'Everyone may begin to experience health effects.', class: 'aqi-poor' },
        5: { label: 'Very Poor', desc: 'Health alert: everyone may experience more serious health effects.', class: 'aqi-very-poor' }
    };
    
    const aqiInfo = aqiLabels[aqi];
    
    document.getElementById('aqiValue').textContent = aqi;
    document.getElementById('aqiValue').className = `aqi-value ${aqiInfo.class}`;
    document.getElementById('aqiLabel').textContent = aqiInfo.label;
    document.getElementById('aqiDescription').textContent = aqiInfo.desc;
    
    const componentsHTML = `
        <div class="aqi-component">
            <div class="aqi-component-label">CO</div>
            <div class="aqi-component-value">${components.co.toFixed(1)}</div>
        </div>
        <div class="aqi-component">
            <div class="aqi-component-label">NO₂</div>
            <div class="aqi-component-value">${components.no2.toFixed(1)}</div>
        </div>
        <div class="aqi-component">
            <div class="aqi-component-label">O₃</div>
            <div class="aqi-component-value">${components.o3.toFixed(1)}</div>
        </div>
        <div class="aqi-component">
            <div class="aqi-component-label">PM2.5</div>
            <div class="aqi-component-value">${components.pm2_5.toFixed(1)}</div>
        </div>
        <div class="aqi-component">
            <div class="aqi-component-label">PM10</div>
            <div class="aqi-component-value">${components.pm10.toFixed(1)}</div>
        </div>
        <div class="aqi-component">
            <div class="aqi-component-label">SO₂</div>
            <div class="aqi-component-value">${components.so2.toFixed(1)}</div>
        </div>
    `;
    
    document.getElementById('aqiComponents').innerHTML = componentsHTML;
    document.getElementById('aqiSection').classList.remove('hidden');
}

// Hourly Forecast
function displayHourlyForecast(data) {
    const hourlyContainer = document.getElementById('hourlyContainer');
    hourlyContainer.innerHTML = '';
    
    const hours = data.list.slice(0, 12);
    const tempUnit = currentUnit === 'metric' ? '°C' : '°F';
    
    hours.forEach(item => {
        const time = new Date(item.dt * 1000);
        const iconClass = getWeatherIcon(item.weather[0].icon);
        
        const card = document.createElement('div');
        card.className = 'hourly-card';
        card.innerHTML = `
            <div class="hourly-time">${time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
            <div class="hourly-icon"><i class="fas ${iconClass}"></i></div>
            <div class="hourly-temp">${Math.round(item.main.temp)}${tempUnit}</div>
            <div class="hourly-desc">${item.weather[0].description}</div>
        `;
        hourlyContainer.appendChild(card);
    });
    
    document.getElementById('hourlySection').classList.remove('hidden');
}

// Temperature Chart
let tempChart = null;

function displayTemperatureChart(data) {
    const ctx = document.getElementById('tempChart').getContext('2d');
    
    const hours = data.list.slice(0, 8);
    const labels = hours.map(item => {
        const time = new Date(item.dt * 1000);
        return time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    });
    const temps = hours.map(item => Math.round(item.main.temp));
    
    if (tempChart) {
        tempChart.destroy();
    }
    
    const tempUnit = currentUnit === 'metric' ? 'C' : 'F';
    
    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Temperature (°${tempUnit})`,
                data: temps,
                borderColor: 'rgba(102, 126, 234, 1)',
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: 'rgba(102, 126, 234, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: 'white',
                        font: {
                            size: 14,
                            family: 'Poppins'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y}°
                            ${tempUnit}`;
}
}
}
},
scales: {
x: {
ticks: {
color: 'rgba(255, 255, 255, 0.8)',
font: {
size: 12,
family: 'Poppins'
}
},
grid: {
color: 'rgba(255, 255, 255, 0.1)'
}
},
y: {
ticks: {
color: 'rgba(255, 255, 255, 0.8)',
font: {
size: 12,
family: 'Poppins'
},
callback: function(value) {
return value + '°';
}
},
grid: {
color: 'rgba(255, 255, 255, 0.1)'
}
}
}
}
});
document.getElementById('chartSection').classList.remove('hidden');
}
// 5-Day Forecast
function displayForecast(data) {
const forecastContainer = document.getElementById('forecastContainer');
forecastContainer.innerHTML = '';
const dailyData = {};
data.list.forEach(item => {
    const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (!dailyData[date]) {
        dailyData[date] = item;
    }
});

const days = Object.entries(dailyData).slice(0, 5);
const tempUnit = currentUnit === 'metric' ? '°C' : '°F';

days.forEach(([date, item]) => {
    const iconClass = getWeatherIcon(item.weather[0].icon);
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
        <div class="forecast-day">${date}</div>
        <div class="forecast-icon"><i class="fas ${iconClass}"></i></div>
        <div class="forecast-temp">${Math.round(item.main.temp)}${tempUnit}</div>
        <div class="forecast-desc">${item.weather[0].description}</div>
    `;
    forecastContainer.appendChild(card);
});

forecastSection.classList.remove('hidden');
}
// Main fetch function
async function fetchWeather(city) {
try {
showLoading(true);
const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${API_KEY}`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();
    
    if (!geoData || geoData.length === 0) {
        throw new Error('City not found. Please check the spelling and try again.');
    }
    
    const { lat, lon, name, state, country } = geoData[0];
    currentCoords = { lat, lon };
    
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;
    const currentResponse = await fetch(currentWeatherUrl);
    const currentData = await currentResponse.json();
    
    currentData.state = state;
    displayCurrentWeather(currentData);
    
    // Fetch air quality
    fetchAirQuality(lat, lon);
    
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    
    displayForecast(forecastData);
    displayHourlyForecast(forecastData);
    displayTemperatureChart(forecastData);
    
} catch (error) {
    showError(error.message);
} finally {
    showLoading(false);
}
}
async function fetchWeatherByCoords(lat, lon) {
try {
showLoading(true);
currentCoords = { lat, lon };
const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;
    const currentResponse = await fetch(currentWeatherUrl);
    const currentData = await currentResponse.json();
    displayCurrentWeather(currentData);
    
    fetchAirQuality(lat, lon);
    
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    
    displayForecast(forecastData);
    displayHourlyForecast(forecastData);
    displayTemperatureChart(forecastData);
    
} catch (error) {
    showError('Failed to fetch weather data. Please try again.');
} finally {
    showLoading(false);
}
}
// Event Listeners
searchBtn.addEventListener('click', () => {
const city = cityInput.value.trim();
if (city) {
fetchWeather(city);
} else {
showError('Please enter a city name.');
}
});
cityInput.addEventListener('keypress', (e) => {
if (e.key === 'Enter') {
searchBtn.click();
}
});
locationBtn.addEventListener('click', () => {
if (navigator.geolocation) {
navigator.geolocation.getCurrentPosition(
(position) => {
fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
},
(error) => {
showError('Unable to retrieve your location. Please search for a city instead.');
}
);
} else {
showError('Geolocation is not supported by your browser.');
}
});
addFavoriteBtn.addEventListener('click', addToFavorites);
// Initialize
window.addEventListener('load', () => {
loadFavorites();
fetchWeather('New Delhi');
});