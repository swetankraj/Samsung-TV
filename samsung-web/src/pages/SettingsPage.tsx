// Settings Page

import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { AuthService } from '../services/authService';
import '../styles/CommonPage.css';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const user = AuthService.getUserData();
  

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      AuthService.logout();
      navigate('/activation', { replace: true });
    }
  };

  return (
    <PageLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Settings</h1>
        </div>
        
        <div className="page-content">
          <div className="settings-section">
            <h2>Account</h2>
            <p>User: {user?.firstName} {user?.lastName}</p>
            <p>User ID: {user?.globalUserId}</p>
            <p>Account Status: {user?.settings.accountStatus}</p>
          </div>

          <div className="settings-actions">
            <button className="page-logout-btn focused" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default SettingsPage;

