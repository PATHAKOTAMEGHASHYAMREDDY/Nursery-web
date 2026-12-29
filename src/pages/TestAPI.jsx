import { useState } from 'react';
import { APP_CONFIG } from '../shared/constants/config';
import axiosInstance from '../shared/api/axios';

function TestAPI() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    try {
      // Use environment variable for API base URL
      const healthUrl = `${APP_CONFIG.apiBaseUrl.replace('/api/v1', '')}/health`;
      const response = await fetch(healthUrl);
      const data = await response.json();
      setResult({ success: true, data });
    } catch (error) {
      setResult({ success: false, error: error.message });
    }
    setLoading(false);
  };

  const testOTP = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/auth/request-login-otp', { 
        email: 'customer@nursery.com' 
      });
      setResult({ success: true, data: response });
    } catch (error) {
      setResult({ success: false, error: error.message || error });
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'monospace' }}>
      <h1>🧪 API Connection Test</h1>
      
      <div style={{ marginBottom: '20px', padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
        <h3>Configuration</h3>
        <p><strong>API Base URL:</strong> {APP_CONFIG.apiBaseUrl}</p>
        <p><strong>Environment:</strong> {import.meta.env.MODE}</p>
        <p><strong>DEV Mode:</strong> {import.meta.env.DEV ? 'Yes' : 'No'}</p>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button 
          onClick={testConnection}
          disabled={loading}
          style={{
            padding: '10px 20px',
            background: '#16a34a',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Testing...' : 'Test Health Endpoint'}
        </button>

        <button 
          onClick={testOTP}
          disabled={loading}
          style={{
            padding: '10px 20px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Testing...' : 'Test OTP Request'}
        </button>
      </div>

      {result && (
        <div style={{
          padding: '20px',
          background: result.success ? '#d1fae5' : '#fee2e2',
          border: `2px solid ${result.success ? '#16a34a' : '#dc2626'}`,
          borderRadius: '8px'
        }}>
          <h3>{result.success ? '✅ Success' : '❌ Error'}</h3>
          <pre style={{ 
            background: 'white', 
            padding: '15px', 
            borderRadius: '4px',
            overflow: 'auto',
            maxHeight: '400px'
          }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ marginTop: '40px', padding: '20px', background: '#fef3c7', borderRadius: '8px' }}>
        <h3>📝 Instructions</h3>
        <ol>
          <li>Click "Test Health Endpoint" to verify backend is running</li>
          <li>Click "Test OTP Request" to test the auth endpoint</li>
          <li>Check browser console for detailed logs</li>
          <li>Check backend terminal for OTP code</li>
        </ol>
        <p><strong>Test User:</strong> customer@nursery.com / customer123</p>
      </div>
    </div>
  );
}

export default TestAPI;
