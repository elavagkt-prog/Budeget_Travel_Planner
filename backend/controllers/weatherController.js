
import axios from "axios";

export const getWeather = async (req, res, next) => {
  try {
    const { city } = req.query;

    if (!city || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: "City name is required",
      });
    }

    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Weather API key is not configured",
      });
    }

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city.trim(),
          appid: apiKey,
          units: "metric",
        },
        timeout: 10000,
      }
    );

    const weather = response.data;

    res.status(200).json({
      success: true,
      weather: {
        city: weather.name,
        country: weather.sys.country,
        temperature: weather.main.temp,
        feelsLike: weather.main.feels_like,
        humidity: weather.main.humidity,
        description: weather.weather[0].description,
        icon: weather.weather[0].icon,
        windSpeed: weather.wind.speed,
      },
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        message: "City not found",
      });
    }

    if (error.response?.status === 401) {
      return res.status(401).json({
        success: false,
        message: "Invalid weather API key",
      });
    }

    next(error);
  }
};
