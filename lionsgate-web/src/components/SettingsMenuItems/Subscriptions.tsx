import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../../hooks/useRemoteControl';

interface SubscriptionsProps {
  hasFocus: boolean;
  onRequestFocus?: () => void;
  onReleaseFocus?: () => void;
}

const Subscriptions: React.FC<SubscriptionsProps> = ({ hasFocus, onRequestFocus: _onRequestFocus, onReleaseFocus }) => {
  const [focusedItem, setFocusedItem] = useState<number>(0); // 0: subscription card, 1: privacy policy, 2: terms & conditions
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  
  // Reset scroll when opening modals
  useEffect(() => {
    if (showTerms || showPrivacy) {
      setScrollOffset(0);
    }
  }, [showTerms, showPrivacy]);

  useEffect(() => {
    if (hasFocus) {
      setFocusedItem(0); // Reset to first item when gaining focus
    }
  }, [hasFocus]);

  useRemoteControl((keyCode) => {
    // Handle Modal Scrolling
    if (showTerms || showPrivacy) {
      const SCROLL_STEP = 150; // Pixels to scroll per key press
      const MAX_SCROLL = 5000; // Approximate max height

      if (keyCode === RemoteKey.BACK || keyCode === RemoteKey.ESCAPE) {
        setShowTerms(false);
        setShowPrivacy(false);
        return true;
      }
      
      if (keyCode === RemoteKey.ARROW_DOWN) {
        setScrollOffset(prev => Math.min(prev + SCROLL_STEP, MAX_SCROLL));
        return true;
      }
      
      if (keyCode === RemoteKey.ARROW_UP) {
        setScrollOffset(prev => Math.max(0, prev - SCROLL_STEP));
        return true;
      }
      
      return true; // Block all other keys while modal is open
    }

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
          setShowPrivacy(true);
        } else if (focusedItem === 2) {
          setShowTerms(true);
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

      {/* Terms & Conditions Overlay */}
      {showTerms && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: '#000',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ 
            padding: '2vh 3vw', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#1a1a1a',
            borderBottom: '1px solid #333',
            zIndex: 10001
          }}>
            <h2 style={{ margin: 0, color: '#fff' }}>Terms & Conditions</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#999', fontSize: '14px' }}>Use UP/DOWN to scroll • Press BACK to close</span>
              <button 
                onClick={() => setShowTerms(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid #fff',
                  color: '#fff',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
          <div style={{ 
            flex: 1, 
            position: 'relative', 
            overflow: 'hidden', 
            backgroundColor: '#fff' 
          }}>
            <div style={{ 
              transform: `translateY(-${scrollOffset}px)`,
              transition: 'transform 0.1s ease-out',
              width: '100%'
            }}>
              <iframe 
                src="https://lionsgateplay.com/en/termsandconditions" 
                style={{ 
                  width: '100%', 
                  height: '8000px', 
                  border: 'none',
                  display: 'block',
                  pointerEvents: 'none'
                }} 
                title="Terms and Conditions"
                scrolling="no"
              />
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Overlay */}
      {showPrivacy && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: '#000',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ 
            padding: '2vh 3vw', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#1a1a1a',
            borderBottom: '1px solid #333',
            zIndex: 10001
          }}>
            <h2 style={{ margin: 0, color: '#fff' }}>Privacy Policy</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#999', fontSize: '14px' }}>Use UP/DOWN to scroll • Press BACK to close</span>
              <button 
                onClick={() => setShowPrivacy(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid #fff',
                  color: '#fff',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
          <div style={{ 
            flex: 1, 
            position: 'relative', 
            overflow: 'hidden', 
            backgroundColor: '#fff' 
          }}>
            <div style={{ 
              transform: `translateY(-${scrollOffset}px)`,
              transition: 'transform 0.1s ease-out',
              width: '100%'
            }}>
              <iframe 
                src="https://lionsgateplay.com/en/privacypolicy" 
                style={{ 
                  width: '100%', 
                  height: '8000px', 
                  border: 'none',
                  display: 'block',
                  pointerEvents: 'none'
                }} 
                title="Privacy Policy"
                scrolling="no"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
