import { useState } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';
import './DeviceRemovalPopup.css';
import * as React from "react";

interface DeviceRemovalPopupProps {
  deviceName: string;
  onDelete: () => void;
  onCancel: () => void;
}

type FocusedButton = 'delete' | 'cancel';

const DeviceRemovalPopup: React.FC<DeviceRemovalPopupProps> = ({
                                                                   onDelete,
  onCancel,
}) => {
  const [focusedButton, setFocusedButton] = useState<FocusedButton>('delete');

  useRemoteControl((keyCode) => {
    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        setFocusedButton('cancel');
        break;

      case RemoteKey.ARROW_UP:
        setFocusedButton('delete');
        break;

      case RemoteKey.ENTER:
        if (focusedButton === 'delete') {
          onDelete();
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
        <h2 className="popup-title">Remove Device ?</h2>
        <div className="popup-buttons">
          <button
            className={`popup-btn popup-btn-delete ${focusedButton === 'delete' ? 'popup-btn-focused' : ''}`}
            onClick={onDelete}
          >
            DELETE
          </button>
          <button
            className={`popup-btn popup-btn-cancel ${focusedButton === 'cancel' ? 'popup-btn-focused' : ''}`}
            onClick={onCancel}
          >
            CANCEL
          </button>
        </div>
    </div>
  );
};

export default DeviceRemovalPopup;
