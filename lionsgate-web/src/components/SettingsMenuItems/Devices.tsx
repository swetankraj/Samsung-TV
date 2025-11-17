import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';
import DeviceRemovalPopup from './DeviceRemovalPopup';

interface DevicesProps {
  hasFocus: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const Devices: React.FC<DevicesProps> = ({ hasFocus, onReleaseFocus }) => {
  const [focusedItem, setFocusedItem] = useState<number>(0);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<number | null>(null);

  useEffect(() => {
    if (hasFocus) {
      setFocusedItem(0);
    }
  }, [hasFocus]);

  useRemoteControl((keyCode) => {
    if (!hasFocus || showPopup) return false; // Don't handle keys when popup is open

    switch (keyCode) {
      case RemoteKey.ARROW_DOWN:
        if (focusedItem < 2) {
          setFocusedItem(focusedItem + 1);
        }
        return true; // Event handled

      case RemoteKey.ARROW_UP:
        if (focusedItem > 0) {
          setFocusedItem(focusedItem - 1);
        }
        return true; // Event handled

      case RemoteKey.ARROW_LEFT:
        if (onReleaseFocus) {
          onReleaseFocus();
        }
        return true; // Important: Stop propagation

      case RemoteKey.ENTER:
        // Show popup when device is selected
        setSelectedDevice(focusedItem);
        setShowPopup(true);
        return true; // Event handled
    }
    
    return false;
  });

  const devices = [
    { name: 'LG webOS TV', type: 'tv', lastActive: 'Active now' },
    { name: 'Samsung Galaxy S21', type: 'mobile', lastActive: '2 hours ago' },
    { name: 'Chrome Browser', type: 'desktop', lastActive: 'Yesterday' },
  ];

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'tv':
        return '/icons/settings/television.svg';
      case 'mobile':
        return '/icons/settings/mobile.svg';
      case 'desktop':
        return '/icons/settings/desktop.svg';
      default:
        return '/icons/settings/desktop.svg';
    }
  };

  const handleDelete = () => {
    console.log('Device deletion confirmed:', selectedDevice);
    // TODO: Implement device deletion logic
    setShowPopup(false);
    setSelectedDevice(null);
  };

  const handleCancel = () => {
    setShowPopup(false);
    setSelectedDevice(null);
  };

  return (
    <div className="settings-content">
      <h1 className="profile-title">Devices</h1>
      <div>
        {devices.map((device, index) => (
          <div 
            key={index}
            className={`profile-item parental-item device-item ${hasFocus && focusedItem === index ? 'parental-item-focused' : ''}`}
          >
            <div className="device-icon">
              <img src={getDeviceIcon(device.type)} alt={device.type} />
            </div>
            <div className="device-info">
              <h1>{device.name}</h1>
              <p>{device.lastActive}</p>
            </div>
            <div className="device-delete">
              <img src="/icons/settings/delete.svg" alt="delete" />
            </div>
          </div>
        ))}
      </div>

      {/* Device Removal Popup */}
      {showPopup && selectedDevice !== null && (
        <DeviceRemovalPopup
          deviceName={devices[selectedDevice].name}
          onDelete={handleDelete}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
};

export default Devices;
