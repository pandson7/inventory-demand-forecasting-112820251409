import React, { useState } from 'react';

const DataUpload = ({ apiBaseUrl }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [sampleData, setSampleData] = useState('');

  const generateSampleData = () => {
    const sample = `productId,date,quantity,price
prod-1732825200000,2024-01-01,15,29.99
prod-1732825200000,2024-01-02,12,29.99
prod-1732825200000,2024-01-03,18,29.99
prod-1732825200000,2024-01-04,22,29.99
prod-1732825200000,2024-01-05,8,29.99
prod-1732825200000,2024-01-06,25,29.99
prod-1732825200000,2024-01-07,19,29.99`;
    setSampleData(sample);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const parseCSV = (csvText) => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, index) => {
        row[header.trim()] = values[index]?.trim();
      });
      data.push(row);
    }

    return data;
  };

  const handleUpload = async () => {
    if (!file && !sampleData) {
      setMessage('Please select a file or use sample data');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      let salesData;
      
      if (sampleData) {
        salesData = parseCSV(sampleData);
      } else {
        const fileText = await file.text();
        salesData = parseCSV(fileText);
      }

      const response = await fetch(`${apiBaseUrl}/sales-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ salesData }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`Success! ${result.recordsProcessed} records uploaded.`);
        setFile(null);
        setSampleData('');
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = '';
      } else {
        setMessage('Error: ' + result.error);
      }
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="data-upload">
      <h2>Historical Sales Data Upload</h2>
      
      <div className="upload-section">
        <h3>Upload CSV File</h3>
        <p>Expected format: productId, date, quantity, price</p>
        
        <div className="file-input">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
          />
        </div>

        <div className="sample-data-section">
          <h4>Or Use Sample Data</h4>
          <button onClick={generateSampleData}>Generate Sample Data</button>
          
          {sampleData && (
            <div className="sample-preview">
              <h5>Sample Data Preview:</h5>
              <textarea
                value={sampleData}
                onChange={(e) => setSampleData(e.target.value)}
                rows="8"
                cols="50"
              />
            </div>
          )}
        </div>

        <button 
          onClick={handleUpload} 
          disabled={loading || (!file && !sampleData)}
          className="upload-button"
        >
          {loading ? 'Uploading...' : 'Upload Data'}
        </button>

        {message && (
          <div className={`message ${message.includes('Success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="format-info">
        <h3>CSV Format Requirements</h3>
        <ul>
          <li>First row should contain headers: productId, date, quantity, price</li>
          <li>Date format: YYYY-MM-DD</li>
          <li>Quantity and price should be numeric values</li>
          <li>ProductId should match existing products in the system</li>
        </ul>
      </div>
    </div>
  );
};

export default DataUpload;
