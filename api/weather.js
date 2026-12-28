export default async function handler(req, res) {
  const { city, type } = req.query;
  const endpoint = type === "forecast" ? "forecast" : "weather";
  const url = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${encodeURIComponent(city)}&units=metric&appid=${process.env.WEATHER_KEY}`;

  const response = await fetch(url);
  const data = await response.json();
  res.status(response.status).json(data);
}