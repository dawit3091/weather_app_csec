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