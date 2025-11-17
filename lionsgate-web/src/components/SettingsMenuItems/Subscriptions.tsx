import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';

interface SubscriptionsProps {
  hasFocus: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const Subscriptions: React.FC<SubscriptionsProps> = ({ hasFocus, onRequestFocus: _onRequestFocus, onReleaseFocus }) => {
  const [focusedItem, setFocusedItem] = useState<number>(0); // 0: subscription card, 1: privacy policy, 2: terms & conditions

  useEffect(() => {
    if (hasFocus) {
      setFocusedItem(0); // Reset to first item when gaining focus
    }
  }, [hasFocus]);

  useRemoteControl((keyCode) => {
    if (!hasFocus) return false;

    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        if (focusedItem === 0) {
          setFocusedItem(1);
        } else if (focusedItem === 1) {
          setFocusedItem(2);
        }
        return true;

      case RemoteKey.ARROW_UP:
        if (focusedItem === 2) {
          setFocusedItem(1);
        } else if (focusedItem === 1) {
          setFocusedItem(0);
        }
        return true;

      case RemoteKey.ARROW_LEFT:
        if (onReleaseFocus) {
          onReleaseFocus();
        }
        return true;

      case RemoteKey.ARROW_RIGHT:
        if (focusedItem === 1) {
          setFocusedItem(2);
        }
        return true;

      case RemoteKey.ENTER:
        if (focusedItem === 1) {
          console.log('Privacy Policy selected');
        } else if (focusedItem === 2) {
          console.log('Terms & Conditions selected');
        }
        return true;
    }

    return false;
  });

  return (
    <div className="settings-content">
      <h1 className="profile-title">Subscriptions</h1>
      <div className={`subscription-container ${hasFocus && focusedItem === 0 ? 'subscription-focused' : ''}`}>
        <div className="sub-image">
          <img src="/lionsgate_play.svg" alt="Lionsgate Play" style={{ height: '60px', width: 'auto' }} />
        </div>
        <div className="sub-details">
          <h1>Active</h1>
          <svg width="50" height="50" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
          </svg>
        </div>
      </div>
      <div>
        <div className="sub-buttons">
          <div className={`sub-button ${hasFocus && focusedItem === 1 ? 'sub-button-focused' : ''}`}>
            <h2>Privacy Policy</h2>
          </div>
          <div className={`sub-button ${hasFocus && focusedItem === 2 ? 'sub-button-focused' : ''}`}>
            <h2>Terms & Conditions</h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
