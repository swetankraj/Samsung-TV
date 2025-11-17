import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';

interface ParentalControlProps {
  hasFocus: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const ParentalControl: React.FC<ParentalControlProps> = ({ hasFocus, onRequestFocus: _onRequestFocus, onReleaseFocus }) => {
  const [focusedItem, setFocusedItem] = useState<number>(0); // 0: U, 1: UA-7, 2: UA-13, 3: A

  useEffect(() => {
    if (hasFocus) {
      setFocusedItem(0); // Reset to first item when gaining focus
    }
  }, [hasFocus]);

  useRemoteControl((keyCode) => {
    if (!hasFocus) return false;

    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        if (focusedItem < 3) {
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
        console.log('Parental control rating selected:', focusedItem);
        return true;
    }
    
    return false;
  });

  const ratings = [
    { code: 'U', description: 'Suitable for All' },
    { code: 'UA - 7', description: 'Parental Guidance for children below 7 years' },
    { code: 'UA - 13', description: 'Parental Guidance for children below 13 years' },
    { code: 'A', description: 'Restricted to adults' },
  ];

  return (
    <div className="settings-content">
      <h1 className="profile-title">Parental Control</h1>
      <div>
        {ratings.map((rating, index) => (
          <div 
            key={index}
            className={`profile-item parental-item ${hasFocus && focusedItem === index ? 'parental-item-focused' : ''}`}
          >
            <h1>{rating.code}</h1>
            <p>{rating.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParentalControl;
