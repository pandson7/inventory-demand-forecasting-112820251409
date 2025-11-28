import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ForecastVisualization = ({ apiBaseUrl, forecasts }) => {
  const [selectedForecast, setSelectedForecast] = useState(null);
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    if (forecasts.length > 0 && !selectedForecast) {
      setSelectedForecast(forecasts[0]);
    }
  }, [forecasts, selectedForecast]);

  useEffect(() => {
    if (selectedForecast && selectedForecast.forecasts) {
      const labels = selectedForecast.forecasts.map(item => item.date);
      const predictedData = selectedForecast.forecasts.map(item => item.predictedDemand);
      const confidenceLow = selectedForecast.forecasts.map(item => item.confidenceLow || item.predictedDemand * 0.8);
      const confidenceHigh = selectedForecast.forecasts.map(item => item.confidenceHigh || item.predictedDemand * 1.2);

      setChartData({
        labels,
        datasets: [
          {
            label: 'Predicted Demand',
            data: predictedData,
            borderColor: 'rgb(75, 192, 192)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            tension: 0.1,
          },
          {
            label: 'Confidence Low',
            data: confidenceLow,
            borderColor: 'rgba(255, 99, 132, 0.5)',
            backgroundColor: 'rgba(255, 99, 132, 0.1)',
            borderDash: [5, 5],
            tension: 0.1,
          },
          {
            label: 'Confidence High',
            data: confidenceHigh,
            borderColor: 'rgba(255, 99, 132, 0.5)',
            backgroundColor: 'rgba(255, 99, 132, 0.1)',
            borderDash: [5, 5],
            tension: 0.1,
          },
        ],
      });
    }
  }, [selectedForecast]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Demand Forecast Visualization',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Quantity',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
    },
  };

  return (
    <div className="forecast-visualization">
      <h2>Forecast Visualization</h2>
      
      {forecasts.length === 0 ? (
        <div className="no-forecasts">
          <p>No forecasts available. Generate a forecast first.</p>
        </div>
      ) : (
        <>
          <div className="forecast-selector">
            <label>Select Forecast:</label>
            <select
              value={selectedForecast?.forecastId || ''}
              onChange={(e) => {
                const forecast = forecasts.find(f => f.forecastId === e.target.value);
                setSelectedForecast(forecast);
              }}
            >
              {forecasts.map((forecast) => (
                <option key={forecast.forecastId} value={forecast.forecastId}>
                  Product: {forecast.productId} - Generated: {new Date(forecast.generatedAt).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>

          {selectedForecast && (
            <div className="forecast-details">
              <div className="forecast-info">
                <h3>Forecast Information</h3>
                <p><strong>Product ID:</strong> {selectedForecast.productId}</p>
                <p><strong>Generated:</strong> {new Date(selectedForecast.generatedAt).toLocaleString()}</p>
                <p><strong>Forecast Period:</strong> 30 days</p>
              </div>

              {selectedForecast.recommendations && (
                <div className="recommendations-summary">
                  <h3>Inventory Recommendations</h3>
                  <div className="recommendation-cards">
                    <div className="card">
                      <h4>Reorder Point</h4>
                      <p>{selectedForecast.recommendations.reorderPoint || 'N/A'}</p>
                    </div>
                    <div className="card">
                      <h4>Safety Stock</h4>
                      <p>{selectedForecast.recommendations.safetyStock || 'N/A'}</p>
                    </div>
                    <div className="card">
                      <h4>Order Quantity</h4>
                      <p>{selectedForecast.recommendations.orderQuantity || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {chartData && (
                <div className="chart-container">
                  <Line data={chartData} options={chartOptions} />
                </div>
              )}

              {selectedForecast.insights && selectedForecast.insights.length > 0 && (
                <div className="insights-section">
                  <h3>Key Insights</h3>
                  <ul>
                    {selectedForecast.insights.map((insight, index) => (
                      <li key={index}>{insight}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedForecast.forecasts && (
                <div className="forecast-table-section">
                  <h3>Detailed Forecast Data</h3>
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Predicted Demand</th>
                          <th>Confidence Low</th>
                          <th>Confidence High</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedForecast.forecasts.map((item, index) => (
                          <tr key={index}>
                            <td>{item.date}</td>
                            <td>{Math.round(item.predictedDemand)}</td>
                            <td>{item.confidenceLow ? Math.round(item.confidenceLow) : 'N/A'}</td>
                            <td>{item.confidenceHigh ? Math.round(item.confidenceHigh) : 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ForecastVisualization;
