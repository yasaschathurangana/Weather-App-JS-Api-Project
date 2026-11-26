// API Configuration
const API_KEY = "b035b66ed7a842f7b62105418261210";
const API_URL = "https://api.weatherapi.com/v1";
const DEFAULT_CITY = "Kottawa";

let currentUnit = "c";
let weatherData = null;

let recentLocations = JSON.parse(localStorage.getItem("skycastRecentLocations") || "[]");

// ==========================================
// 1. HTML ELEMENTS
// ==========================================
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const refreshBtn = document.getElementById("refreshBtn");
const unitBtn = document.getElementById("unitBtn");

const message = document.getElementById("message");

const recentSearches = document.getElementById("recentSearches");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// ==========================================
// 2. SEARCH WEATHER
// ==========================================
searchForm.addEventListener("submit", function (event) {

    event.preventDefault();

    let city = cityInput.value.trim();

    if (city === "") {
        showMessage("Please enter a city name.", true);
        return;
    }

    getWeather(city);

});

// ==========================================
// 3. GET WEATHER FROM API
// ==========================================
function getWeather(city) {

    showMessage("Loading weather information...");

    searchBtn.disabled = true;
    refreshBtn.disabled = true;
    locationBtn.disabled = true;

    searchBtn.textContent = "Loading...";

    let url = API_URL +
        "/forecast.json?key=" + API_KEY +
        "&q=" + encodeURIComponent(city) +
        "&days=3";

    console.log("log 01");

    fetch(url)

        .then(res => res.json())

        .then(data => {

            console.log(data);
            console.log("log 02");

            if (data.error) {
                showMessage(data.error.message, true);
                return;
            }

            weatherData = data;

            displayWeather(data);

            saveRecentLocation(data.location.name);

            showMessage("");

            cityInput.value = "";

        })

        .catch(error => {

            console.log(error);

            showMessage("Unable to get weather information.", true);

        })

        .finally(function () {

            searchBtn.disabled = false;
            refreshBtn.disabled = false;
            locationBtn.disabled = false;

            searchBtn.textContent = "Search";

        });

    console.log("log 03");

}

// ==========================================
// 4. DISPLAY MESSAGE
// ==========================================
function showMessage(text, isError) {

    message.textContent = text;

    if (isError) {
        message.classList.add("error");
    } else {
        message.classList.remove("error");
    }

}

// ==========================================
// 5. DISPLAY WEATHER INFORMATION
// ==========================================
function displayWeather(data) {

    let location = data.location;
    let current = data.current;
    let forecast = data.forecast.forecastday;

    let temperature;
    let feelsLike;
    let windSpeed;
    let visibility;
    let precipitation;

    // Celsius or Fahrenheit

    if (currentUnit === "c") {

        temperature = current.temp_c;
        feelsLike = current.feelslike_c;

        windSpeed = current.wind_kph;
        visibility = current.vis_km;
        precipitation = current.precip_mm;

    } else {

        temperature = current.temp_f;
        feelsLike = current.feelslike_f;

        windSpeed = current.wind_mph;
        visibility = current.vis_miles;
        precipitation = current.precip_in;

    }
    updateWeatherTheme(current);

    // Location
    document.getElementById("cityName").textContent =
        location.name + ", " + location.country;

    document.getElementById("localDate").textContent =
        location.localtime;

    // Current Temperature
    document.getElementById("currentTemperature").textContent =
        Math.round(temperature) + "°" + currentUnit.toUpperCase();

    // Weather Condition
    document.getElementById("currentCondition").textContent =
        current.condition.text;

    // Feels Like
    document.getElementById("feelsLike").textContent =
        "Feels like " + Math.round(feelsLike) + "°" + currentUnit.toUpperCase();

    // Weather Icon
    document.getElementById("currentIcon").src =
        "https:" + current.condition.icon;

    document.getElementById("currentIcon").alt =
        current.condition.text;

    // Last Updated
    document.getElementById("updatedAt").textContent =
        current.last_updated;

    // Weather Highlights
    document.getElementById("humidity").textContent =
        current.humidity + "%";

    document.getElementById("windSpeed").textContent =
        Math.round(windSpeed) + (currentUnit === "c" ? " kph" : " mph");

    document.getElementById("windDirection").textContent =
        current.wind_dir + " direction";

    document.getElementById("pressure").textContent =
        current.pressure_mb + " mb";

    document.getElementById("visibility").textContent =
        visibility + (currentUnit === "c" ? " km" : " miles");

    document.getElementById("uvIndex").textContent =
        current.uv;

    document.getElementById("uvLabel").textContent =
        getUVLabel(current.uv);

    document.getElementById("rainChance").textContent =
        forecast[0].day.daily_chance_of_rain + "%";

    document.getElementById("cloudCover").textContent =
        current.cloud + "%";

    document.getElementById("precipitation").textContent =
        precipitation + (currentUnit === "c" ? " mm" : " in");

    // Rain Chance
    document.getElementById("currentChance").textContent =
        "Rain chance: " + forecast[0].day.daily_chance_of_rain + "%";

    // Display Forecasts

    displayHourlyForecast(data);

    displayDailyForecast(forecast);
}

// ==========================================
// 6. HOURLY FORECAST
// ==========================================
function displayHourlyForecast(data) {

    let container = document.getElementById("hourlyForecast");

    container.innerHTML = "";

    let hours = [];

    // Get hourly data
    for (let i = 0; i < data.forecast.forecastday.length; i++) {
        let dayHours = data.forecast.forecastday[i].hour;
        for (let j = 0; j < dayHours.length; j++) {
            if (dayHours[j].time_epoch >= data.current.last_updated_epoch - 3600) {
                hours.push(dayHours[j]);
            }
        }
    }

    // Display next 12 hours
    for (let i = 0; i < 12 && i < hours.length; i++) {

        let hour = hours[i];
        let temperature;

        if (currentUnit === "c") {
            temperature = Math.round(hour.temp_c);
        } else {
            temperature = Math.round(hour.temp_f);
        }

        let time = hour.time.split(" ")[1];
        let hourNumber = Number(time.split(":")[0]);
        let minute = time.split(":")[1];

        let suffix = hourNumber >= 12 ? "PM" : "AM";

        hourNumber = hourNumber % 12;

        if (hourNumber === 0) {
            hourNumber = 12;
        }

        time = hourNumber + ":" + minute + " " + suffix;

        if (i === 0) {
            time = "Now";
        }

        container.innerHTML += `

            <article class="hour-card">

                <span class="hour-time">${time}</span>

                <img
                    src="https:${hour.condition.icon}"
                    alt="${hour.condition.text}"
                >

                <strong>${temperature}°</strong>

                <small>Rain ${hour.chance_of_rain}%</small>

            </article>

        `;

    }

}

// ==========================================
// 7. THREE-DAY FORECAST
// ==========================================
function displayDailyForecast(forecast) {

    let container = document.getElementById("dailyForecast");

    container.innerHTML = "";

    for (let i = 0; i < forecast.length; i++) {

        let day = forecast[i];

        let high;
        let low;

        if (currentUnit === "c") {

            high = Math.round(day.day.maxtemp_c);
            low = Math.round(day.day.mintemp_c);

        } else {

            high = Math.round(day.day.maxtemp_f);
            low = Math.round(day.day.mintemp_f);

        }

        // Day Name
        let dayName;

        if (i === 0) {
            dayName = "Today";
        } else {

            let date = new Date(day.date + "T12:00:00");

            dayName = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

        }


        container.innerHTML += `

            <article class="day-card">

                <strong class="day-name">${dayName}</strong>

                <img
                    src="https:${day.day.condition.icon}"
                    alt="${day.day.condition.text}"
                >

                <p class="day-condition">
                    ${day.day.condition.text}
                </p>

                <div class="day-temps">

                    <span>
                        High <strong>${high}°</strong>
                    </span>

                    <span>
                        Low <strong>${low}°</strong>
                    </span>

                </div>

                <p class="day-rain">
                    ☂ ${day.day.daily_chance_of_rain}% chance of rain
                </p>

            </article>

        `;

    }

}

// ==========================================
// 8. CELSIUS / FAHRENHEIT
// ==========================================
unitBtn.addEventListener("click", function () {

    if (currentUnit === "c") {

        currentUnit = "f";

    } else {

        currentUnit = "c";

    }

    if (weatherData !== null) {

        displayWeather(weatherData);

    }

});

// ==========================================
// 9. CURRENT LOCATION
// ==========================================
locationBtn.addEventListener("click", function () {

    if (!navigator.geolocation) {

        showMessage("Geolocation is not supported.", true);

        return;

    }

    showMessage("Finding your location...");

    navigator.geolocation.getCurrentPosition(

        function (position) {

            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            let location = latitude + "," + longitude;

            getWeather(location);

        },

        function () {

            showMessage(
                "Unable to find your location. Please search for a city.",
                true
            );

        }

    );

});

// ==========================================
// 10. REFRESH WEATHER
// ==========================================
refreshBtn.addEventListener("click", function () {

    if (weatherData !== null) {

        let latitude = weatherData.location.lat;
        let longitude = weatherData.location.lon;

        getWeather(latitude + "," + longitude);

    } else {

        getWeather(DEFAULT_CITY);

    }

});

// ==========================================
// 11. RECENT LOCATIONS
// ==========================================
function saveRecentLocation(city) {

    // Remove duplicate locations

    recentLocations = recentLocations.filter(function (location) {

        return location.toLowerCase() !== city.toLowerCase();

    });

    // Add latest location

    recentLocations.unshift(city);


    // Keep only five locations

    recentLocations = recentLocations.slice(0, 5);


    // Save locations

    localStorage.setItem(
        "skycastRecentLocations",
        JSON.stringify(recentLocations)
    );

    displayRecentLocations();
}

// Display recent locations
function displayRecentLocations() {

    recentSearches.innerHTML = "";

    if (recentLocations.length === 0) {

        recentSearches.innerHTML =
            `<p class="placeholder-text">Your recent searches will appear here.</p>`;

        return;

    }

    for (let i = 0; i < recentLocations.length; i++) {

        let city = recentLocations[i];

        recentSearches.innerHTML += `

            <button
                type="button"
                class="recent-chip"
                onclick="getWeather('${city.replace(/'/g, "\\'")}')"
            >
                ${city}
            </button>

        `;

    }

}

// Clear recent locations
clearHistoryBtn.addEventListener("click", function () {

    recentLocations = [];

    localStorage.removeItem("skycastRecentLocations");

    displayRecentLocations();

});

// ==========================================
// 12. UV DESCRIPTION
// ==========================================
function getUVLabel(uv) {

    if (uv <= 2) {

        return "Low";

    } else if (uv <= 5) {

        return "Moderate";

    } else if (uv <= 7) {

        return "High";

    } else if (uv <= 10) {

        return "Very High";

    } else {

        return "Extreme";

    }

}

// ==========================================
// 13. DYNAMIC WEATHER THEME
// ==========================================
function updateWeatherTheme(current) {

    document.body.classList.remove(
        "theme-night",
        "theme-rain",
        "theme-cloud",
        "theme-snow",
        "theme-clear"
    );

    let condition = current.condition.text.toLowerCase();

    if (current.is_day === 0) {

        document.body.classList.add("theme-night");

    } else if (
        condition.includes("snow") ||
        condition.includes("sleet") ||
        condition.includes("ice")
    ) {

        document.body.classList.add("theme-snow");

    } else if (
        condition.includes("rain") ||
        condition.includes("drizzle") ||
        condition.includes("shower") ||
        condition.includes("thunder")
    ) {

        document.body.classList.add("theme-rain");

    } else if (
        condition.includes("cloud") ||
        condition.includes("overcast") ||
        condition.includes("mist") ||
        condition.includes("fog")
    ) {

        document.body.classList.add("theme-cloud");

    } else {

        document.body.classList.add("theme-clear");

    }

}

// Display saved locations
displayRecentLocations();

// Load default weather
getWeather(DEFAULT_CITY);