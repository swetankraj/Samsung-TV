import { useState } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';
import './LogoutPopup.css';
import * as React from "react";

interface LogoutPopupProps {
  onConfirm: () => void;
  onCancel: () => void;
}

type FocusedButton = 'yes' | 'no';

const LogoutPopup: React.FC<LogoutPopupProps> = ({ onConfirm, onCancel }) => {
  const [focusedButton, setFocusedButton] = useState<FocusedButton>('yes');

  useRemoteControl((keyCode) => {
    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        setFocusedButton('no');
        break;

      case RemoteKey.ARROW_UP:
        setFocusedButton('yes');
        break;

      case RemoteKey.ENTER:
        if (focusedButton === 'yes') {
          onConfirm();
        } else {
          onCancel();
        }
        break;

      case RemoteKey.BACK:
        onCancel();
        break;
    }

    return true; // Prevent event propagation
  });

  return (
    <div className="popup-overlay">
      <h2 className="popup-title">Log out</h2>
      <p className="popup-message">Are you sure you want to logout from this device?</p>
      
      <div className="popup-buttons">
        <button
          className={`popup-btn popup-btn-yes ${focusedButton === 'yes' ? 'popup-btn-focused' : ''}`}
          onClick={onConfirm}
        >
          YES
        </button>
        <button
          className={`popup-btn popup-btn-no ${focusedButton === 'no' ? 'popup-btn-focused' : ''}`}
          onClick={onCancel}
        >
          NO
        </button>
      </div>
    </div>
  );
};

export default LogoutPopup;
