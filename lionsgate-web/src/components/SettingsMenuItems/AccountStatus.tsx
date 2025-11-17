import { useEffect } from 'react';
import { useRemoteControl } from '../../hooks/useRemoteControl';

interface AccountStatusProps {
  hasFocus?: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const AccountStatus: React.FC<AccountStatusProps> = ({ hasFocus, onReleaseFocus }) => {
  // Immediately return focus to menu if it gains focus
  useEffect(() => {
    if (hasFocus && onReleaseFocus) {
      onReleaseFocus();
    }
  }, [hasFocus, onReleaseFocus]);

  useRemoteControl(() => {
    if (!hasFocus) return false;

    // Handle any key press by returning focus to menu
    if (onReleaseFocus) {
      onReleaseFocus();
    }
    return true;
  });

  return (
    <div className="settings-content">
      <h1 className="profile-title">Account Status</h1>
      <div className="account-status-container">
        <p className="account-status">
          Your Lionsgate Play subscription is currently Active. It will be
          automatically renewed on 2025-10-24.
        </p>
      </div>
    </div>
  );
};

export default AccountStatus;
