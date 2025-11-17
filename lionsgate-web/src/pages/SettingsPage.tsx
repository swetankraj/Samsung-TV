// Settings Page

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { AuthService } from '../services/authService';
import { usePageTracking } from '../hooks/useAnalytics';
import '../styles/CommonPage.css';
import '../styles/SettingsPage.css';
import SettingsMenu from '../components/SettingsMenu';
import Profile from '../components/SettingsMenuItems/Profile';
import Subscriptions from '../components/SettingsMenuItems/Subscriptions';
import ParentalControl from '../components/SettingsMenuItems/ParentalControl';
import AccountStatus from '../components/SettingsMenuItems/AccountStatus';
import Devices from '../components/SettingsMenuItems/Devices';
import Help from '../components/SettingsMenuItems/Help';
import LogoutPopup from '../components/SettingsMenuItems/LogoutPopup';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  // const user = AuthService.getUserData(); // TODO: Use user data when needed
  const [selectedMenuItem, setSelectedMenuItem] = useState('Profile');
  const [focusArea, setFocusArea] = useState<'menu' | 'content'>('menu');

  // Track page view
  usePageTracking('Settings Screen');
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);

  const handleMenuSelect = (item: string) => {
    console.log('Menu item selected:', item);
    
    // Handle menu item actions
    switch (item) {
      case 'Log out':
        setShowLogoutPopup(true);
        break;
      default:
        console.log(`Selected: ${item}`);
    }
  };

  const handleLogoutConfirm = () => {
    AuthService.logout();
    navigate('/activation', { replace: true });
  };

  const handleLogoutCancel = () => {
    setShowLogoutPopup(false);
    setFocusArea('menu'); // Restore focus to menu
  };

  const renderContent = () => {
    const contentProps = {
      hasFocus: focusArea === 'content',
      onRequestFocus: () => setFocusArea('content'),
      onReleaseFocus: () => setFocusArea('menu'),
    };

    switch (selectedMenuItem) {
      case 'Profile':
        return <Profile {...contentProps} />;
      case 'Subscriptions':
        return <Subscriptions {...contentProps} />;
      case 'Parental Control':
        return <ParentalControl {...contentProps} />;
      case 'Account Status':
        return <AccountStatus {...contentProps} />;
      case 'Devices':
        return <Devices {...contentProps} />;
      case 'Help':
        return <Help {...contentProps} />;
      case 'Log out':
        return null;
      default:
        return <Profile {...contentProps} />;
    }
  };

  return (
    <PageLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Settings</h1>
        </div>
        
        <div className="settings-layout">
          <SettingsMenu 
            selectedMenuItem={selectedMenuItem} 
            setSelectedMenuItem={setSelectedMenuItem}
            onSelect={handleMenuSelect}
            hasFocus={focusArea === 'menu' && !showLogoutPopup}
            onReleaseFocus={() => setFocusArea('content')}
          />
          <div className="settings-content-wrapper">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* Logout Confirmation Popup */}
      {showLogoutPopup && (
        <LogoutPopup
          onConfirm={handleLogoutConfirm}
          onCancel={handleLogoutCancel}
        />
      )}
    </PageLayout>
  );
};

export default SettingsPage;

