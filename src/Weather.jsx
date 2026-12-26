import React from "react";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";

const Weather = () => {
  const [city, setCity] = useState("lagos");
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWeather();
  }, []);

  async function fetchWeather() {
    if (city.trim() === "") {
      setError("Enter a city name.");
      return;
    }
    setForecastData([])
    setError("");
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_WEATHER_KEY;

      // 1. today's weather
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`,
      );

      if (!weatherResponse.ok) {
        throw new Error("City not found");
      }

      const weatherJson = await weatherResponse.json();
      setWeatherData(weatherJson);

      // 2. the forecast
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`,
      );

      if (!forecastResponse.ok) {
        throw new Error("Forecast not found");
      }

      const forecastJson = await forecastResponse.json();

      // 3. keep one reading per day (the noon one)
      const dailyForecast = forecastJson.list.filter((item) =>
        item.dt_txt.includes("12:00:00"),
      );
      // console.log(dailyForecast);
      setForecastData(dailyForecast);
    } catch (err) {
      setError("City not found or connection problem.");
      setWeatherData(null)
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-black min-h-screen py-5 px-5 flex flex-col items-center">
      <div className="w-full max-w-md flex flex-col gap-5">
        <div className="flex gap-3 w-full">
          <input
            type="text"
            placeholder="Search City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                fetchWeather();
              }
            }}
            className="text-white bg-[#252525] w-full rounded border border-[#252525] px-3 py-2 focus:outline-none focus:border-[#032042]"
          />
          <button
            type="button"
            aria-label="Search"
            onClick={fetchWeather}
            className="text-white bg-[#032042] px-4 rounded hover:bg-[#04376b]"
          >
            <Search />
          </button>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {loading && <p className="text-white">Loading…</p>}

        {weatherData && (
          <>
            <div className="bg-[#252525] px-2 py-5 rounded text-center w-full">
              <h4 className="text-white text-2xl font-bold">
                {weatherData.name}, {weatherData.sys.country}
              </h4>

              <p className="text-gray-400 text-sm">
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
              <img
                className="mx-auto"
                src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
                alt={weatherData.weather[0].description}
              />

              <h1 className="text-white text-5xl font-bold py-2">
                {Math.round(weatherData.main.temp)}°C
              </h1>

              <p className="text-gray-400 capitalize">
                {weatherData.weather[0].description}
              </p>
            </div>

            <div className="text-white grid grid-cols-2 gap-4 w-full">
              <div className="bg-[#252525] border border-[#252525] rounded px-5 py-5 flex flex-col gap-2">
                <div className="text-gray-400 text-sm">Humidity</div>
                <div className="text-xl font-bold">
                  {weatherData.main.humidity}%
                </div>
              </div>
              <div className="bg-[#252525] border border-[#252525] rounded px-5 py-5 flex flex-col gap-2">
                <div className="text-gray-400 text-sm">Wind</div>
                <div className="text-xl font-bold">
                  {Math.round(weatherData.wind.speed * 3.6)} km/h
                </div>
              </div>
              <div className="bg-[#252525] border border-[#252525] rounded px-5 py-5 flex flex-col gap-2">
                <div className="text-gray-400 text-sm">Feels like</div>
                <div className="text-xl font-bold">
                  {Math.round(weatherData.main.feels_like)}°C
                </div>
              </div>
              <div className="bg-[#252525] border border-[#252525] rounded px-5 py-5 flex flex-col gap-2">
                <div className="text-gray-400 text-sm">Pressure</div>
                <div className="text-xl font-bold">
                  {weatherData.main.pressure} hPa
                </div>
              </div>
            </div>
          </>
        )}

        <div>
          <p className="text-white mb-3">5-day forecast</p>
          <div className="grid grid-cols-5 gap-2 w-full">
            {forecastData.map((day) => (
              <div
                key={day.dt}
                className="bg-[#252525] rounded text-white py-3 text-center"
              >
                <p className="text-sm text-gray-400">
                  {new Date(day.dt * 1000).toLocaleDateString("en-GB", {
                    weekday: "short",
                  })}
                </p>
                <img
                  className="mx-auto w-10"
                  src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                  alt={day.weather[0].description}
                />
                <p className="text-sm font-bold">
                  {Math.round(day.main.temp)}°
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Weather;
