// Numeric Keypad Component for OTP Entry

import { useState, useEffect } from 'react';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import '../styles/NumericKeypad.css';

interface NumericKeypadProps {
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
  onResendOTP: () => void;
  onLoginWithPassword?: () => void;
  canResend: boolean;
  resendCount: number;
  maxResendAttempts: number;
  resendButtonText?: string;
  isActive?: boolean;
  onNavigateRight?: () => void;
  onNavigateDown?: () => void;
  onBackPress?: () => void; // New prop for Back button action
  backButtonFocused?: boolean; // New prop to control Back button focus externally
}

type FocusArea = 'keypad' | 'resend' | 'back'; // Added 'back' area

const NumericKeypad: React.FC<NumericKeypadProps> = ({
  onKeyPress,
  onBackspace,
  onResendOTP,
  onLoginWithPassword,
  canResend,
  resendCount,
  maxResendAttempts,
  resendButtonText = 'RESEND OTP',
  isActive = true,
  onNavigateRight,
  onNavigateDown,
  onBackPress,
  backButtonFocused = false,
}) => {
  const [focusedArea, setFocusedArea] = useState<FocusArea>('keypad');
  const [focusedKey, setFocusedKey] = useState({ row: 0, col: 0 });

  // Sync external focus state
  useEffect(() => {
    if (backButtonFocused) {
      setFocusedArea('back');
    } else if (focusedArea === 'back' && !backButtonFocused) {
      setFocusedArea('keypad'); // Reset if focus removed externally
    }
  }, [backButtonFocused]);

  const keypadLayout = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', 'BACK'],
  ];

  useRemoteControl((keyCode) => {
    if (!isActive) return;

    const layout = keypadLayout;

    if (focusedArea === 'keypad') {
      const { row, col } = focusedKey;

      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          if (row > 0) {
            const newRow = row - 1;
            const newCol = Math.min(col, layout[newRow].filter(k => k).length - 1);
            setFocusedKey({ row: newRow, col: newCol });
          }
          break;

        case RemoteKey.ARROW_DOWN:
          if (row < layout.length - 1) {
            const newRow = row + 1;
            const newCol = Math.min(col, layout[newRow].filter(k => k).length - 1);
            setFocusedKey({ row: newRow, col: newCol });
          } else {
            // Move to buttons row - default to Back button (left)
            setFocusedArea('back');
          }
          break;

        case RemoteKey.ARROW_LEFT:
          if (col > 0) {
            let newCol = col - 1;
            while (newCol >= 0 && !layout[row][newCol]) {
              newCol--;
            }
            if (newCol >= 0) {
              setFocusedKey({ ...focusedKey, col: newCol });
            }
          }
          break;

        case RemoteKey.ARROW_RIGHT:
          if (col < layout[row].length - 1) {
            let newCol = col + 1;
            while (newCol < layout[row].length && !layout[row][newCol]) {
              newCol++;
            }
            if (newCol < layout[row].length && layout[row][newCol]) {
              setFocusedKey({ ...focusedKey, col: newCol });
            }
          } else if (onNavigateRight) {
            onNavigateRight();
          }
          break;

        case RemoteKey.ENTER:
          const key = layout[row][col];
          if (key) handleKeyClick(key);
          break;
      }
    } else if (focusedArea === 'resend') {
      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          setFocusedArea('keypad');
          setFocusedKey({ row: layout.length - 1, col: 0 });
          break;
        case RemoteKey.ARROW_LEFT:
          setFocusedArea('back');
          break;
        case RemoteKey.ARROW_RIGHT:
          if (onNavigateRight) onNavigateRight();
          break;
        case RemoteKey.ENTER:
          if (canResend) onResendOTP();
          break;
      }
    } else if (focusedArea === 'back') {
      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          setFocusedArea('keypad');
          setFocusedKey({ row: layout.length - 1, col: 0 });
          break;
        case RemoteKey.ARROW_RIGHT:
          setFocusedArea('resend');
          break;
        case RemoteKey.ENTER:
          if (onBackPress) onBackPress();
          break;
      }
    }
  });

  const handleKeyClick = (key: string) => {
    if (key === 'BACK') {
      onBackspace();
    } else if (key) {
      onKeyPress(key);
    }
  };

  const getKeyClass = (key: string, rowIndex: number, colIndex: number): string => {
    if (!key) return 'key key-empty';
    
    const classes = ['key'];
    
    if (key === 'BACK') {
      classes.push('key-backspace');
    }
    
    if (isActive && focusedArea === 'keypad' && focusedKey.row === rowIndex && focusedKey.col === colIndex) {
      classes.push('key-focused');
    }
    
    return classes.join(' ');
  };

  return (
    <div className="numeric-keypad-wrapper">
      {/* Numeric Keypad */}
      <div className="numeric-keypad">
        {keypadLayout.map((row, rowIndex) => (
          <div key={rowIndex} className="keypad-row">
            {row.map((key, colIndex) => (
              <button
                key={`${rowIndex}-${colIndex}`}
                className={getKeyClass(key, rowIndex, colIndex)}
                onClick={() => key && handleKeyClick(key)}
                disabled={!key}
              >
                {key === 'BACK' ? '⌫' : key}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Action Buttons Row */}
      <div className="keypad-actions">
        {/* Back Button */}
        <button
          className={`action-btn back-btn ${isActive && focusedArea === 'back' ? 'action-btn-focused' : ''}`}
          onClick={onBackPress}
          type="button"
        >
          BACK
        </button>

        {/* Resend OTP Button */}
        <button
          className={`action-btn resend-btn ${isActive && focusedArea === 'resend' ? 'action-btn-focused' : ''}`}
          onClick={onResendOTP}
          disabled={!canResend}
          type="button"
        >
          {resendButtonText}
          {resendCount > 0 && maxResendAttempts > 1 && ` (${resendCount}/${maxResendAttempts})`}
        </button>
      </div>
    </div>
  );
};

export default NumericKeypad;

