const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusText = document.getElementById("status");
const resultBox = document.getElementById("result");


form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city === "") return;

  getWeather(city);
})


async function getWeather(city) { 
     statusText.textContent = "Loading...";
  statusText.className = "";
  resultBox.hidden = true;
  searchBtn.disabled = true;

  try {
    // 1. Search the city to get its latitude and longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    // If nothing was found, results does not exist
    if (!geoData.results) {
      showError(`City "${city}" not found. Check the spelling.`);
      return;
    }

    const place = geoData.results[0]; // take the first match
    const latitude = place.latitude;
    const longitude = place.longitude;

    // 2. Use the latitude and longitude to get the weather
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`;
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    // 3. Show everything on the page
    showWeather(place, weatherData);
  } catch (error) {
    // This runs if there is no internet or the request fails
    showError("Something went wrong. Check your internet and try again.");
  }

  searchBtn.disabled = false;


 }


 function showWeather(place, weatherData) {
  const temperature = weatherData.current.temperature_2m;
  const wind = weatherData.current.wind_speed_10m;
  const tempUnit = weatherData.current_units.temperature_2m;
  const windUnit = weatherData.current_units.wind_speed_10m;

  document.getElementById("place").textContent = place.name;
  document.getElementById("region").textContent = place.country;
  document.getElementById("temp").textContent = Math.round(temperature) + tempUnit;
  document.getElementById("condition").textContent = getTempLabel(temperature);
  document.getElementById("wind").textContent = wind + " " + windUnit;
  document.getElementById("coords").textContent =
    place.latitude.toFixed(2) + ", " + place.longitude.toFixed(2);
  document.getElementById("updated").textContent =
    "Last updated: " + weatherData.current.time.replace("T", " ");

  statusText.textContent = "";
  resultBox.hidden = false;
  searchBtn.disabled = false;
}

// Show an error message
function showError(message) {
  statusText.textContent = message;
  statusText.className = "error";
  searchBtn.disabled = false;
}

// Small label based on the temperature
function getTempLabel(temp) {
  if (temp < 5) return "Freezing";
  if (temp < 15) return "Cold";
  if (temp < 22) return "Mild";
  if (temp < 30) return "Warm";
  return "Hot";
}