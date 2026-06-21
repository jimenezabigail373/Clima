/**
 * MICROSERVICIO DE CLIMA (versión Vercel Serverless)
 * ------------------------------------------------------------
 * Responsabilidad única: dado un par de coordenadas (latitud, longitud),
 * consultar la API EXTERNA Open-Meteo y devolver la temperatura actual.
 * Misma lógica que el original Express.
 *
 * Endpoint:
 *   GET /api/clima?lat=12.1364&lon=-86.2514
 */
const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: "Debe enviar los parámetros 'lat' y 'lon'" });
  }

  try {
    const url = `${OPEN_METEO_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weathercode&timezone=auto`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Open-Meteo respondió con estado ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    res.json({
      latitud: datos.latitude,
      longitud: datos.longitude,
      temperaturaActual: datos.current.temperature_2m,
      unidadTemperatura: datos.current_units.temperature_2m,
      sensacionTermica: datos.current.apparent_temperature,
      humedadRelativa: datos.current.relative_humidity_2m,
      velocidadViento: datos.current.wind_speed_10m,
      codigoClima: datos.current.weathercode,
      horaConsulta: datos.current.time,
    });
  } catch (error) {
    console.error("Error consultando Open-Meteo:", error.message);
    res.status(502).json({
      error: "No se pudo obtener el clima desde la API externa (Open-Meteo)",
      detalle: error.message,
    });
  }
};
