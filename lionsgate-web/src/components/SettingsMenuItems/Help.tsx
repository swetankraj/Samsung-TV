import { useEffect } from 'react';
import { useRemoteControl } from '../../hooks/useRemoteControl';
import * as React from "react";

interface HelpProps {
  hasFocus?: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const Help: React.FC<HelpProps> = ({ hasFocus, onReleaseFocus }) => {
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
      <h1 className="profile-title">Help</h1>
      <div className="">
        <div className="">
          <p className="">
            You can visit our FAQ's by visiting https://lionsgateplay.com/faq For
            further assistance please contact customer service at
            support@https://lionsgateplay.com
          </p>
        </div>
        
        <div className="version-info-simple">
          <p><strong>APP_VERSION:</strong> 2.4.2</p>
          <p><strong>WVL_VERSION:</strong> 15.0.62</p>
          <p><strong>SDK_VERSION:</strong> 15.01.17</p>
          <p><strong>publicVERSION:</strong> 4.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Help;
