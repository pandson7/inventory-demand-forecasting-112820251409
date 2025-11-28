import React, { useState } from 'react';

const ReportExport = ({ apiBaseUrl }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({
    productId: '',
    startDate: '',
    endDate: ''
  });

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleExport = async () => {
    setLoading(true);
    setMessage('');

    try {
      const queryParams = new URLSearchParams();
      
      if (filters.productId) queryParams.append('productId', filters.productId);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);

      const url = `${apiBaseUrl}/reports?${queryParams.toString()}`;
      
      const response = await fetch(url);

      if (response.ok) {
        const csvContent = await response.text();
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `forecast-report-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);

        setMessage('Report exported successfully!');
      } else {
        setMessage('Error exporting report');
      }
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-export">
      <h2>Export Forecast Reports</h2>
      
      <div className="export-form">
        <h3>Filter Options</h3>
        
        <div className="form-group">
          <label>Product ID (optional):</label>
          <input
            type="text"
            name="productId"
            value={filters.productId}
            onChange={handleFilterChange}
            placeholder="Leave empty for all products"
          />
        </div>

        <div className="form-group">
          <label>Start Date (optional):</label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
          />
        </div>

        <div className="form-group">
          <label>End Date (optional):</label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
          />
        </div>

        <button 
          onClick={handleExport}
          disabled={loading}
          className="export-button"
        >
          {loading ? 'Exporting...' : 'Export CSV Report'}
        </button>

        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="export-info">
        <h3>Export Information</h3>
        <ul>
          <li>Reports are exported in CSV format</li>
          <li>Include all forecast data with confidence intervals</li>
          <li>Filter by product ID and date range as needed</li>
          <li>Files are automatically downloaded to your device</li>
        </ul>
      </div>
    </div>
  );
};

export default ReportExport;
