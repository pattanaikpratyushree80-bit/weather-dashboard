// ========================================
// WEATHER DASHBOARD
// ========================================
// Put your OpenWeather API key here
const API_KEY = "069501f9cd8b485d9b15b919326e648e";
// API URLs
const CURRENT_WEATHER_API =
    "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_API =
    "https://api.openweathermap.org/data/2.5/forecast";
// Get HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");
const weatherSection =
    document.getElementById("weatherSection");
// Current weather elements
const cityName =
    document.getElementById("cityName");
const date =
    document.getElementById("date");
const weatherIcon =
    document.getElementById("weatherIcon");
const temperature =
    document.getElementById("temperature");
const description =
    document.getElementById("description");
const feelsLike =
    document.getElementById("feelsLike");
const humidity =
    document.getElementById("humidity");
const windSpeed =
    document.getElementById("windSpeed");
const pressure =
    document.getElementById("pressure");
const visibility =
    document.getElementById("visibility");
const forecast =
    document.getElementById("forecast");
// ========================================
// SEARCH BUTTON
// ========================================
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city === "") {
        showError("Please enter a city name.");
        return;
    }
    getWeatherByCity(city);
});
// ========================================
// ENTER KEY SEARCH
// ========================================
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});
// ========================================
// GET WEATHER BY CITY
// ========================================
async function getWeatherByCity(city) {
    showLoading(true);
    hideError();
    try {
        const currentURL =
            `${CURRENT_WEATHER_API}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const forecastURL =
            `${FORECAST_API}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const [currentResponse, forecastResponse] =
            await Promise.all([
                fetch(currentURL),
                fetch(forecastURL)
            ]);
        if (!currentResponse.ok) {
            throw new Error(
                "City not found. Please check the city name."
            );
        }
        if (!forecastResponse.ok) {
            throw new Error(
                "Unable to get forecast information."
            );
        }
        const currentData =
            await currentResponse.json();
        const forecastData =
            await forecastResponse.json();
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        weatherSection.style.display = "block";
    }
    catch (error) {
        showError(error.message);
        weatherSection.style.display = "none";
    }
    finally {
        showLoading(false);
    }
}
// ========================================
// DISPLAY CURRENT WEATHER
// ========================================
function displayCurrentWeather(data) {
    cityName.textContent =
        `${data.name}, ${data.sys.country}`;
    const currentDate =
        new Date();
    date.textContent =
        currentDate.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );
    temperature.textContent =
        Math.round(data.main.temp);
    feelsLike.textContent =
        Math.round(data.main.feels_like);
    humidity.textContent =
        data.main.humidity;
    windSpeed.textContent =
        data.wind.speed;
    pressure.textContent =
        data.main.pressure;
    visibility.textContent =
        data.visibility
            ? (data.visibility / 1000).toFixed(1)
            : "N/A";
    description.textContent =
        data.weather[0].description;
    const iconCode =
        data.weather[0].icon;
    weatherIcon.src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt =
        data.weather[0].description;
}
// ========================================
// DISPLAY 5-DAY FORECAST
// ========================================
function displayForecast(data) {
    forecast.innerHTML = "";
    // OpenWeather gives forecast every 3 hours.
    // Select approximately one forecast per day.
    const dailyForecasts = {};
    data.list.forEach(item => {
        const dateKey =
            new Date(item.dt * 1000)
                .toLocaleDateString("en-CA");
        if (!dailyForecasts[dateKey]) {
            dailyForecasts[dateKey] = item;
        }
    });
    const days =
        Object.values(dailyForecasts)
            .slice(0, 5);
    days.forEach(item => {
        const forecastDate =
            new Date(item.dt * 1000);
        const day =
            forecastDate.toLocaleDateString(
                "en-IN",
                {
                    weekday: "short"
                }
            );
        const temp =
            Math.round(item.main.temp);
        const icon =
            item.weather[0].icon;
        const description =
            item.weather[0].description;
        const card =
            document.createElement("div");
        card.classList.add("forecast-card");
        card.innerHTML = `
            <h3>${day}</h3>
            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="${description}"
            >
            <div class="forecast-temp">
                ${temp}°C
            </div>
            <p>${description}</p>
            <p>
                Humidity:
                ${item.main.humidity}%
            </p>
        `;
        forecast.appendChild(card);
    });
}
// ========================================
// MY LOCATION
// ========================================
locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showError(
            "Geolocation is not supported by your browser."
        );
        return;
    }
    showLoading(true);
    navigator.geolocation.getCurrentPosition(
        position => {
            const latitude =
                position.coords.latitude;
            const longitude =
                position.coords.longitude;
            getWeatherByCoordinates(
                latitude,
                longitude
            );
        },
        () => {
            showLoading(false);
            showError(
                "Unable to access your location. Please allow location permission."
            );
        }
    );
});
// ========================================
// GET WEATHER BY COORDINATES
// ========================================
async function getWeatherByCoordinates(
    latitude,
    longitude
) {
    hideError();
    try {
        const currentURL =
            `${CURRENT_WEATHER_API}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
        const forecastURL =
            `${FORECAST_API}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
        const [currentResponse, forecastResponse] =
            await Promise.all([
                fetch(currentURL),
                fetch(forecastURL)
            ]);
        if (!currentResponse.ok) {
            throw new Error(
                "Unable to get current weather."
            );
        }
        const currentData =
            await currentResponse.json();
        const forecastData =
            await forecastResponse.json();
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        weatherSection.style.display = "block";
    }
    catch (error) {
        showError(error.message);
        weatherSection.style.display = "none";
    }
    finally {
        showLoading(false);
    }
}
// ========================================
// LOADING
// ========================================
function showLoading(show) {
    if (show) {
        loading.style.display = "block";
    }
    else {
        loading.style.display = "none";
    }
}
// ========================================
// ERROR
// ========================================
function showError(message) {
    errorBox.textContent = message;
    errorBox.style.display = "block";
}
function hideError() {
    errorBox.style.display = "none";
}