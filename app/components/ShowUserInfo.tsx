// =====================================
// components/ShowUserInfo.tsx - Component hiển thị đầy đủ localStorage
'use client';

import React from 'react';

export default function ShowUserInfo() {
  const [userInfo, setUserInfo] = React.useState<any>(null);
  const [isLoaded, setIsLoaded] = React.useState(false);

  React.useEffect(() => {
    // Lấy data từ localStorage (key 'user')
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        setUserInfo(parsed);
        console.log('📄 Complete LocalStorage data:', parsed);
      }
    } catch (error) {
      console.error('❌ Error reading localStorage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Refresh data khi cần
  const refreshData = () => {
    try {
      const stored = localStorage.getItem('user');
      setUserInfo(stored ? JSON.parse(stored) : null);
    } catch (error) {
      console.error('❌ Error refreshing:', error);
    }
  };

  if (!isLoaded) return <div>Loading...</div>;
  if (!userInfo) return <div>No user data in localStorage</div>;

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', fontFamily: 'Arial, sans-serif' }}>
      <h3>📋 Complete User Info from localStorage:</h3>
      
      {/* Core User Information */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ color: '#333', borderBottom: '2px solid #007bff', paddingBottom: '5px' }}>
          👤 Core Information
        </h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px' }}>
          <tbody>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>MongoDB _id:</td>
              <td style={{ padding: '8px', fontFamily: 'monospace', border: '1px solid #dee2e6', backgroundColor: '#e9ecef' }}>
                {userInfo._id}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Username:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{userInfo.username || 'N/A'}</td>
            </tr>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Email:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{userInfo.email || 'N/A'}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Role:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                <span style={{ 
                  backgroundColor: userInfo.role === 'admin' ? '#dc3545' : '#28a745', 
                  color: 'white', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  fontSize: '12px' 
                }}>
                  {userInfo.role || 'N/A'}
                </span>
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Phone:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{userInfo.phone || 'N/A'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Authentication Info */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ color: '#333', borderBottom: '2px solid #28a745', paddingBottom: '5px' }}>
          🔐 Authentication & Status
        </h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px' }}>
          <tbody>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Provider:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{userInfo.provider || 'N/A'}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Provider ID:</td>
              <td style={{ padding: '8px', fontFamily: 'monospace', border: '1px solid #dee2e6' }}>
                {userInfo.providerId || 'N/A'}
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>OTP Verified:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                <span style={{ 
                  backgroundColor: userInfo.otpVerified ? '#28a745' : '#dc3545', 
                  color: 'white', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  fontSize: '12px' 
                }}>
                  {userInfo.otpVerified ? '✅ Verified' : '❌ Not Verified'}
                </span>
              </td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Status:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                <span style={{ 
                  backgroundColor: userInfo.status === 1 ? '#28a745' : '#dc3545', 
                  color: 'white', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  fontSize: '12px' 
                }}>
                  {userInfo.status === 1 ? '🟢 Active' : '🔴 Inactive'} ({userInfo.status})
                </span>
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>OTP:</td>
              <td style={{ padding: '8px', fontFamily: 'monospace', border: '1px solid #dee2e6' }}>
                {userInfo.otp || 'N/A'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Address Information */}
      {userInfo.address && userInfo.address.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ color: '#333', borderBottom: '2px solid #17a2b8', paddingBottom: '5px' }}>
            📍 Addresses ({userInfo.address.length})
          </h4>
          {userInfo.address.map((addr: any, index: number) => (
            <div key={addr._id || index} style={{ 
              border: '1px solid #dee2e6', 
              borderRadius: '6px', 
              padding: '12px', 
              marginBottom: '10px',
              backgroundColor: addr.isDefault ? '#e8f5e8' : '#ffffff'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong>Address #{index + 1}</strong>
                {addr.isDefault && (
                  <span style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '2px 8px', 
                    borderRadius: '12px', 
                    fontSize: '11px' 
                  }}>
                    🏠 DEFAULT
                  </span>
                )}
              </div>
              <table style={{ width: '100%', fontSize: '14px' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold', width: '120px' }}>Full Name:</td>
                    <td style={{ padding: '4px' }}>{addr.fullName || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold' }}>Phone:</td>
                    <td style={{ padding: '4px' }}>{addr.phone || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold' }}>Province:</td>
                    <td style={{ padding: '4px' }}>{addr.province || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold' }}>Ward:</td>
                    <td style={{ padding: '4px' }}>{addr.ward || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold' }}>Street:</td>
                    <td style={{ padding: '4px' }}>{addr.street || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px', fontWeight: 'bold' }}>Address ID:</td>
                    <td style={{ padding: '4px', fontFamily: 'monospace', fontSize: '12px' }}>
                      {addr._id || 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Timestamps */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ color: '#333', borderBottom: '2px solid #ffc107', paddingBottom: '5px' }}>
          🕒 Timestamps
        </h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px' }}>
          <tbody>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Created At:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                {userInfo.createdAt ? new Date(userInfo.createdAt).toLocaleString('vi-VN') : 'N/A'}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Updated At:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                {userInfo.updatedAt ? new Date(userInfo.updatedAt).toLocaleString('vi-VN') : 'N/A'}
              </td>
            </tr>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Login At:</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                {userInfo.loginAt ? new Date(userInfo.loginAt).toLocaleString('vi-VN') : 'N/A'}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '8px', fontWeight: 'bold', border: '1px solid #dee2e6' }}>Version (__v):</td>
              <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{userInfo.__v || 0}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Action Buttons */}
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={refreshData}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          🔄 Refresh Data
        </button>
        
        <button 
          onClick={() => {
            localStorage.removeItem('user');
            setUserInfo(null);
            console.log('✅ Cleared localStorage manually');
          }}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          🗑️ Clear Data
        </button>

        <button 
          onClick={() => {
            const dataStr = JSON.stringify(userInfo, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `user_data_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ 
            padding: '10px 20px', 
            marginLeft: '10px',
            backgroundColor: '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          💾 Export JSON
        </button>
      </div>

      {/* Raw JSON Data */}
      <details style={{ marginTop: '15px' }}>
        <summary style={{ 
          cursor: 'pointer', 
          fontWeight: 'bold', 
          padding: '10px',
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '4px'
        }}>
          📄 Raw JSON Data (Click to expand)
        </summary>
        <pre style={{ 
          background: '#f8f9fa', 
          padding: '15px', 
          borderRadius: '4px',
          fontSize: '12px',
          overflow: 'auto',
          border: '1px solid #dee2e6',
          marginTop: '10px',
          maxHeight: '400px'
        }}>
          {JSON.stringify(userInfo, null, 2)}
        </pre>
      </details>

      {/* Stats Summary */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        backgroundColor: '#e9ecef', 
        borderRadius: '6px',
        fontSize: '14px'
      }}>
        <strong>📊 Quick Stats:</strong>
        <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
          <li>Total Addresses: <strong>{userInfo.address?.length || 0}</strong></li>
          <li>Has Default Address: <strong>{userInfo.address?.some((a: any) => a.isDefault) ? 'Yes' : 'No'}</strong></li>
          <li>Account Age: <strong>
            {userInfo.createdAt ? 
              Math.floor((new Date().getTime() - new Date(userInfo.createdAt).getTime()) / (1000 * 60 * 60 * 24)) + ' days'
              : 'Unknown'
            }
          </strong></li>
          <li>Last Login: <strong>
            {userInfo.loginAt ? 
              Math.floor((new Date().getTime() - new Date(userInfo.loginAt).getTime()) / (1000 * 60)) + ' minutes ago'
              : 'Just now'
            }
          </strong></li>
        </ul>
      </div>
    </div>
  );
}

// =====================================
// Helper function để lấy _id từ localStorage
export function getMongoIdFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed._id || null;
    }
  } catch (error) {
    console.error('❌ Error getting MongoDB _id:', error);
  }
  
  return null;
}

// =====================================
// Hook để lấy MongoDB _id
export function useMongoId() {
  const [mongoId, setMongoId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const id = getMongoIdFromStorage();
    setMongoId(id);
    
    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        const newId = getMongoIdFromStorage();
        setMongoId(newId);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return mongoId;
}