import './App.css';
import axios from 'axios';
import { useEffect, useState } from 'react';



function App() {

  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [isCelsius, setIsCelsius] = useState(true);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true)


  const API_KEY = '6a40d14d4d6e5a276a3e1e55a83cb2d2';

  const getWeather = async (cityName) => {
    if(!cityName) return;
    try{
      setLoading(true)
      const res = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`);
      setWeather(res.data);
      setCity(res.data.name)

      const forecast = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${res.data.name}&appid=${API_KEY}&units=metric`);

      const filteredForecast = forecast.data.list.filter(item => item.dt_txt.includes('12:00:00'));

      setForecast(filteredForecast);

    }catch(err){
      alert('City not found');
      setWeather(null);
      setForecast([]);
    }finally{
      setLoading(false)
    }
  }

  const getWeatherByCoords = async (lat, lon) => {
    try {
      setLoading(true);

      const currentRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
      setWeather(currentRes.data);  
      setCity(currentRes.data.name);
  
      const forecastRes = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
      const filteredForecast = forecastRes.data.list.filter(item => item.dt_txt.includes('12:00:00'));
      setForecast(filteredForecast);
  
    } catch (err) {
      alert('Could not retrieve weather for your location.');
    } finally {
      setLoading(false);
    }
  };
  

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((position) => {
      getWeatherByCoords(position.coords.latitude, position.coords.longitude);
    },(error) => {
      console.warn('Geolocation not allowed or failed.', error)
      setLoading(false);
    }
  );
  }, []);

  const toggleTempUnit = () => {
    setIsCelsius(!isCelsius);
  }

  const convertTemp = (tempCelsius) => {
    return isCelsius ? Math.round(tempCelsius) : Math.round((tempCelsius * 9) / 5 + 32)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter'){
      getWeather(city);
    }
  }


  return (
    <div id='body' className="bg-dark text-light min-vh-100 py-4 px-2">
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">ReactWeather</h2>
          <div>
            <i className="bi bi-brightness-high-fill fs-5 me-3" style={{ cursor: 'pointer' }}></i>
            <i className="bi bi-github fs-5" style={{ cursor: 'pointer' }}></i>
          </div>
        </div>

        {/* Search Bar */}
        <div className="input-group mb-4">
          <button className="input-group-text bg-light border-0 text-dark" onClick={() => getWeather(city)}>
            <i className="bi bi-search"></i>
          </button>
          <input id='searchInput' type="text" className="form-control bg-light text-dark border-0" placeholder="Search city..." value={city} onChange={(e) => setCity(e.target.value)} onKeyDown={handleKeyDown}/>
          <span className="input-group-text bg-light border-0 text-dark">
            <i className="bi bi-gear"></i>
          </span>
        </div>

        {loading && (
        <div className="text-center text-light mb-4">
          <div className="spinner-border text-light" role="status"></div>
          <p className="mt-2">جاري تحديد موقعك...</p>
        </div>
        )}

        {/* Current Weather Card */}
        {!loading && weather?.main && weather?.weather && (
        <div id='card' className="card bg-transparent text-light mb-4" style={{padding:'15px 10rem'}}>
          <div className="card-body d-flex justify-content-between">
            <div>
              <h5 className="card-title">Current Weather</h5>
              <h3>{weather.name}</h3>
              <div className="d-flex align-items-center">
                {weather.weather && weather.weather[0] && (
                <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}  alt="weather icon" style={{ width: '80px', height: '80px' }} />
                )}
                <h1 className="display-3">{convertTemp(weather?.main?.temp)}°{isCelsius ? 'C' : 'F'}</h1>
              </div>
              <p className="text-capitalize">{weather?.weather?.[0]?.main}</p>
            </div>
            <div>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" id="flexSwitchCheckDefault" checked={!isCelsius} onChange={toggleTempUnit} />
                <label className="form-check-label" htmlFor="flexSwitchCheckDefault">F</label>
              </div>
              <p>Feels like {convertTemp(weather?.main?.temp)}°{isCelsius ? 'C' : 'F'}</p>
              <div className="mb-2">
                <i className="bi bi-arrow-up me-2"></i>{convertTemp(weather?.main?.temp)}°{isCelsius ? 'C' : 'F'}<i className="bi bi-arrow-down ms-3 me-2"></i>{convertTemp(weather.main.temp) - 2}°{isCelsius ? 'C' : 'F'}
              </div>
              <p><i className="bi bi-droplet me-2"></i>Humidity: <strong>{weather?.main?.humidity}%</strong></p>
              <p><i className="bi bi-wind me-2"></i>Wind: <strong> {weather?.wind?.speed} kph</strong></p>
              <p><i className="bi bi-speedometer me-2"></i>Pressure: <strong> {weather?.main?.pressure} hPa</strong></p>
            </div>
          </div>
        </div>
        )}


        {/* Forecast Section */}
        {!loading && forecast.length > 0 && (
        <div id='ForecastCard' className="card bg-transparent text-light" style={{padding:'15px 2rem'}}>
          <div className="card-body">
            <h5 className="card-title mb-4">Extended Forecast</h5>
            <div className="d-flex justify-content-between text-center">
              {forecast.map((day, index) => (
                <div key={index}>
                  <h6> {new Date(day.dt_txt).toLocaleDateString('en-US', { weekday:'short' })} </h6>
                  <img src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`} alt="forecast icon" style={{ width: '50px', height: '50px' }} />

                  <p> {convertTemp(day.main.temp)}°{isCelsius ? 'C' : 'F'} </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

        <p className="text-center text-secondary mt-4">Developed By <a href="#" className="text-info text-decoration-none">Moner AHD</a></p>
      </div>
    </div>
  );
}


export default App;
