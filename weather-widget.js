// Weather Widget Implementation
const API_KEY = '3921cf8e4a15e2197a944ba96f0907a0';
const CITIES = [
  'Kuwait City',
  'Farwaniya',
  'Abu Halifa',
  'Fahaheel'
];

// Country code for Kuwait to ensure correct city resolution
const COUNTRY_CODE = 'kw';

function isNighttime(sunrise, sunset) {
  const currentTime = Math.floor(Date.now() / 1000); // Current time in Unix timestamp
  return currentTime < sunrise || currentTime > sunset;
}

// Create and initialize the weather widget
function initializeWeatherWidget() {
  // Create footer element
  const weatherFooter = document.createElement('div');
  weatherFooter.className = 'weather-footer';
  
  // Create weather background
  const weatherBackground = document.createElement('div');
  weatherBackground.className = 'weather-background';
  
  // Add animated elements (will be updated based on time)
  weatherBackground.innerHTML = `
    <div class="cloud"></div>
    <div class="cloud"></div>
    <div class="cloud"></div>
    <div class="sun"></div>
    <div class="moon" style="display: none;"></div>
  `;
  
  weatherFooter.appendChild(weatherBackground);
  
  // Create header
  const weatherHeader = document.createElement('div');
  weatherHeader.className = 'weather-header';
  
  const weatherTitle = document.createElement('div');
  weatherTitle.className = 'weather-title';
  weatherTitle.textContent = 'Kuwait Weather';
  
  const refreshButton = document.createElement('button');
  refreshButton.className = 'refresh-btn';
  refreshButton.textContent = 'Refresh';
  refreshButton.addEventListener('click', () => fetchAllWeather());
  
  weatherHeader.appendChild(weatherTitle);
  weatherHeader.appendChild(refreshButton);
  
  // Create container for weather cards
  const weatherContainer = document.createElement('div');
  weatherContainer.className = 'weather-container';
  
  // Add loader initially
  const weatherLoader = document.createElement('div');
  weatherLoader.className = 'weather-loader';
  weatherLoader.innerHTML = '<div class="spinner"></div>';
  
  weatherContainer.appendChild(weatherLoader);
  
  // Assemble the weather footer
  weatherFooter.appendChild(weatherHeader);
  weatherFooter.appendChild(weatherContainer);
  
  // Create weather toggle button
  const weatherToggle = document.createElement('button');
  weatherToggle.className = 'weather-toggle';
  weatherToggle.textContent = 'View Weather Conditions';
  
  // Add click handler for toggle
  let isVisible = false;
  weatherToggle.addEventListener('click', () => {
    isVisible = !isVisible;
    weatherFooter.classList.toggle('visible', isVisible);
    weatherToggle.textContent = isVisible ? 'Hide Weather Conditions' : 'View Weather Conditions';
    if (isVisible) {
      fetchAllWeather();
    }
  });
  
  // Append elements to body
  document.body.appendChild(weatherFooter);
  document.body.appendChild(weatherToggle);
  
  // Fetch weather data initially
  fetchAllWeather();
  
  // Set interval to refresh weather data every 30 minutes
  setInterval(fetchAllWeather, 30 * 60 * 1000);
}

// Update background based on time and weather
function updateWeatherBackground(weatherData) {
  const background = document.querySelector('.weather-background');
  if (!background) return;

  const sun = background.querySelector('.sun');
  const moon = background.querySelector('.moon');
  const isNight = isNighttime(weatherData.sys.sunrise, weatherData.sys.sunset);

  // Toggle sun/moon visibility
  if (sun) sun.style.display = isNight ? 'none' : 'block';
  if (moon) moon.style.display = isNight ? 'block' : 'none';
}

function getWeatherIcon(condition, sunrise, sunset) {
  const isNight = isNighttime(sunrise, sunset);
  condition = condition.toLowerCase();
  
  if (condition.includes('clear')) {
    return isNight ? 'moon-icon' : 'sun-icon';
  }
  if (condition.includes('cloud')) return 'cloud-icon';
  if (condition.includes('rain') || condition.includes('drizzle')) return 'rain-icon';
  return 'cloud-icon';
}

async function fetchAllWeather() {
  const weatherContainer = document.querySelector('.weather-container');
  if (!weatherContainer) return;
  
  // Show loader
  weatherContainer.innerHTML = '<div class="weather-loader"><div class="spinner"></div></div>';
  
  try {
    const weatherPromises = CITIES.map(city => 
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city},${COUNTRY_CODE}&appid=${API_KEY}&units=metric`)
        .then(response => {
          if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
          return response.json();
        })
    );
    
    const weatherData = await Promise.all(weatherPromises);
    
    // Clear loader and show weather cards
    weatherContainer.innerHTML = '';
    
    // Update background with first city's data
    if (weatherData.length > 0) {
      updateWeatherBackground(weatherData[0]);
    }
    
    // Create weather cards
    weatherData.forEach(data => {
      const card = document.createElement('div');
      card.className = 'weather-card';
      
      const cityName = document.createElement('div');
      cityName.className = 'weather-city';
      cityName.textContent = data.name;
      
      const temperature = document.createElement('div');
      temperature.className = 'weather-temp';
      temperature.textContent = `${Math.round(data.main.temp)}°C`;
      
      const description = document.createElement('div');
      description.className = 'weather-desc';
      description.textContent = data.weather[0].description;
      
      const weatherIcon = document.createElement('div');
      weatherIcon.className = `weather-icon ${getWeatherIcon(data.weather[0].main, data.sys.sunrise, data.sys.sunset)}`;
      
      card.appendChild(cityName);
      card.appendChild(temperature);
      card.appendChild(description);
      card.appendChild(weatherIcon);
      
      weatherContainer.appendChild(card);
    });
  } catch (error) {
    console.error('Error fetching weather data:', error);
    weatherContainer.innerHTML = `
      <div class="weather-error">
        <div class="weather-error-icon">❌</div>
        <div>Unable to load weather data</div>
        <button class="refresh-btn" onclick="fetchAllWeather()">Try Again</button>
      </div>
    `;
  }
}

// Initialize the widget when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeWeatherWidget);