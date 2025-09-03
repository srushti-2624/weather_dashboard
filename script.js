const apiKey = "ddd70f379fd75345686040c77e112343";

// Fetch weather by city name
async function getWeather() {
    let city = document.getElementById("cityInput").value.trim();

    if (city && !city.includes(",")) {
        city += ",in"; // default to India if no country
    }

    if (!city) {
        document.getElementById("weatherResult").innerHTML =
            `<p style="color:red;">⚠️ Please enter a city name.</p>`;
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    fetchWeather(url);
    fetchForecast(forecastUrl);
}

// Fetch weather by lat & lon
function getWeatherByLocation(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetchWeather(url);
    fetchForecast(forecastUrl);
}

// Fetch current weather
async function fetchWeather(url) {
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod != 200) throw new Error(data.message);

        displayWeather(data);
    } catch (error) {
        document.getElementById("weatherResult").innerHTML =
            `<p style="color:red;">❌ ${error.message}</p>`;
    }
}

// Fetch 5-day forecast
async function fetchForecast(url) {
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod != "200") throw new Error(data.message);

        displayForecast(data);
    } catch (error) {
        document.getElementById("forecast").innerHTML =
            `<p style="color:red;">❌ ${error.message}</p>`;
    }
}

// Show current weather
function displayWeather(data) {
    const { name, sys, main, weather, wind } = data;

    document.getElementById("weatherResult").innerHTML = `
        <div class="card">
            <h2>${name}, ${sys.country}</h2>
            <p>🌡️ ${main.temp} °C</p>
            <p>☁️ ${weather[0].description}</p>
            <p>💧 Humidity: ${main.humidity}%</p>
            <p>🌬️ Wind: ${wind.speed} m/s</p>
        </div>
    `;
}

// Show forecast
function displayForecast(data) {
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";

    // Take one forecast per day (12:00 pm)
    const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    daily.forEach(day => {
        const date = new Date(day.dt_txt).toDateString();
        forecastContainer.innerHTML += `
            <div class="forecast-day">
                <h3>${date}</h3>
                <p>🌡️ ${day.main.temp} °C</p>
                <p>☁️ ${day.weather[0].description}</p>
                <p>💧 ${day.main.humidity}%</p>
            </div>
        `;
    });
}

// Auto-detect location on load
window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => {
                getWeatherByLocation(pos.coords.latitude, pos.coords.longitude);
            },
            () => {
                document.getElementById("weatherResult").innerHTML =
                    `<p style="color:orange;">⚠️ Location blocked. Enter city manually.</p>`;
            }
        );
    }
};
