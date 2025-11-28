import React, { useState, useEffect } from 'react';
import './App.css';
import ProductManagement from './components/ProductManagement';
import DataUpload from './components/DataUpload';
import ForecastGeneration from './components/ForecastGeneration';
import ForecastVisualization from './components/ForecastVisualization';
import ReportExport from './components/ReportExport';

const API_BASE_URL = 'https://8453iasq4i.execute-api.us-east-1.amazonaws.com/prod';

function App() {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [forecasts, setForecasts] = useState([]);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleForecastGenerated = (newForecast) => {
    setForecasts(prev => [...prev, newForecast]);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Inventory Demand Forecasting MVP</h1>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'products' ? 'active' : ''} 
            onClick={() => setActiveTab('products')}
          >
            Product Management
          </button>
          <button 
            className={activeTab === 'upload' ? 'active' : ''} 
            onClick={() => setActiveTab('upload')}
          >
            Data Upload
          </button>
          <button 
            className={activeTab === 'forecast' ? 'active' : ''} 
            onClick={() => setActiveTab('forecast')}
          >
            Generate Forecast
          </button>
          <button 
            className={activeTab === 'visualization' ? 'active' : ''} 
            onClick={() => setActiveTab('visualization')}
          >
            View Forecasts
          </button>
          <button 
            className={activeTab === 'reports' ? 'active' : ''} 
            onClick={() => setActiveTab('reports')}
          >
            Export Reports
          </button>
        </nav>
      </header>

      <main className="App-main">
        {activeTab === 'products' && (
          <ProductManagement 
            apiBaseUrl={API_BASE_URL} 
            products={products}
            onProductsChange={fetchProducts}
          />
        )}
        {activeTab === 'upload' && (
          <DataUpload apiBaseUrl={API_BASE_URL} />
        )}
        {activeTab === 'forecast' && (
          <ForecastGeneration 
            apiBaseUrl={API_BASE_URL} 
            products={products}
            onForecastGenerated={handleForecastGenerated}
          />
        )}
        {activeTab === 'visualization' && (
          <ForecastVisualization 
            apiBaseUrl={API_BASE_URL}
            forecasts={forecasts}
          />
        )}
        {activeTab === 'reports' && (
          <ReportExport apiBaseUrl={API_BASE_URL} />
        )}
      </main>
    </div>
  );
}

export default App;
