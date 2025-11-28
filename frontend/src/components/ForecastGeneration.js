import React, { useState } from 'react';

const ForecastGeneration = ({ apiBaseUrl, products, onForecastGenerated }) => {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [forecast, setForecast] = useState(null);

  const handleGenerateForecast = async () => {
    if (!selectedProduct) {
      setMessage('Please select a product');
      return;
    }

    setLoading(true);
    setMessage('');
    setForecast(null);

    try {
      const response = await fetch(`${apiBaseUrl}/forecasts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId: selectedProduct }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('Forecast generated successfully!');
        setForecast(result);
        onForecastGenerated(result);
      } else {
        setMessage('Error: ' + result.error);
        if (result.warning) {
          setMessage(prev => prev + ' Warning: ' + result.warning);
        }
      }
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedProductInfo = products.find(p => p.productId === selectedProduct);

  return (
    <div className="forecast-generation">
      <h2>Generate Demand Forecast</h2>
      
      <div className="forecast-form">
        <div className="form-group">
          <label>Select Product:</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
          >
            <option value="">-- Select a Product --</option>
            {products.map((product) => (
              <option key={product.productId} value={product.productId}>
                {product.name} ({product.sku})
              </option>
            ))}
          </select>
        </div>

        {selectedProductInfo && (
          <div className="product-info">
            <h4>Selected Product Details:</h4>
            <p><strong>Name:</strong> {selectedProductInfo.name}</p>
            <p><strong>SKU:</strong> {selectedProductInfo.sku}</p>
            <p><strong>Category:</strong> {selectedProductInfo.category}</p>
            <p><strong>Price:</strong> ${selectedProductInfo.price}</p>
          </div>
        )}

        <button 
          onClick={handleGenerateForecast}
          disabled={loading || !selectedProduct}
          className="generate-button"
        >
          {loading ? 'Generating Forecast...' : 'Generate 30-Day Forecast'}
        </button>

        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>

      {forecast && (
        <div className="forecast-results">
          <h3>Forecast Results</h3>
          
          <div className="forecast-summary">
            <h4>Inventory Recommendations</h4>
            {forecast.recommendations && (
              <div className="recommendations">
                <p><strong>Reorder Point:</strong> {forecast.recommendations.reorderPoint || 'N/A'}</p>
                <p><strong>Safety Stock:</strong> {forecast.recommendations.safetyStock || 'N/A'}</p>
                <p><strong>Order Quantity:</strong> {forecast.recommendations.orderQuantity || 'N/A'}</p>
              </div>
            )}
          </div>

          <div className="forecast-insights">
            <h4>Key Insights</h4>
            {forecast.insights && forecast.insights.length > 0 ? (
              <ul>
                {forecast.insights.map((insight, index) => (
                  <li key={index}>{insight}</li>
                ))}
              </ul>
            ) : (
              <p>No specific insights available</p>
            )}
          </div>

          <div className="forecast-data">
            <h4>30-Day Forecast Data</h4>
            {forecast.forecasts && forecast.forecasts.length > 0 ? (
              <div className="forecast-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Predicted Demand</th>
                      <th>Confidence Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.forecasts.slice(0, 10).map((item, index) => (
                      <tr key={index}>
                        <td>{item.date}</td>
                        <td>{Math.round(item.predictedDemand)}</td>
                        <td>
                          {item.confidenceLow ? 
                            `${Math.round(item.confidenceLow)} - ${Math.round(item.confidenceHigh)}` : 
                            'N/A'
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {forecast.forecasts.length > 10 && (
                  <p>Showing first 10 days. View full forecast in the Visualization tab.</p>
                )}
              </div>
            ) : (
              <p>No forecast data available</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ForecastGeneration;
