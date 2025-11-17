import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';
import * as React from "react";

interface ProfileProps {
  hasFocus?: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const Profile: React.FC<ProfileProps> = ({ hasFocus, onReleaseFocus }) => {
  const [focusedItem, setFocusedItem] = useState<number>(0);

  useEffect(() => {
    if (hasFocus) {
      setFocusedItem(0);
    }
  }, [hasFocus]);

  useRemoteControl((keyCode) => {
    if (!hasFocus) return false;

    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        if (focusedItem < 2) {
          setFocusedItem(focusedItem + 1);
        }
        return true;

      case RemoteKey.ARROW_UP:
        if (focusedItem > 0) {
          setFocusedItem(focusedItem - 1);
        }
        return true;

      case RemoteKey.ARROW_LEFT:
        if (onReleaseFocus) {
          onReleaseFocus();
        }
        return true;

      case RemoteKey.ENTER:
        console.log('Profile item selected:', focusedItem);
        return true;
    }
    
    return false;
  });

  const profileItems = [
    { label: 'First Name', value: 'Swetank' },
    { label: 'Last Name', value: 'Sharma' },
    { label: 'Email Address / Mobile Number', value: 'swetank@example.com' },
  ];

  return (
    <div className="settings-content">
      <h1 className="profile-title">Profile</h1>
      <div>
        {profileItems.map((item, index) => (
          <div 
            key={index}
            className={`profile-item ${hasFocus && focusedItem === index ? 'parental-item-focused' : ''}`}
          >
            <h1>{item.label}</h1>
            <p>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Profile;