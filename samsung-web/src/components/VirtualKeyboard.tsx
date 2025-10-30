// Virtual Keyboard Component for TV

import { useState } from 'react';
import { useRemoteControl, LGRemoteKey } from '../hooks/useRemoteControl';
import '../styles/VirtualKeyboard.css';

interface VirtualKeyboardProps {
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onBack: () => void;
  onNext: () => void;
  isProcessing?: boolean;
  nextButtonText?: string;
}

type FocusArea = 'keyboard' | 'back' | 'next';

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onSubmit,
  onBack,
  onNext,
  isProcessing = false,
  nextButtonText = 'NEXT',
}) => {
  const [focusedArea, setFocusedArea] = useState<FocusArea>('keyboard');
  const [focusedKey, setFocusedKey] = useState({ row: 1, col: 0 }); // Start at 'q'
  const [showNumbers, setShowNumbers] = useState(false);

  const keyboardLayouts = {
    alpha: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '@'],
      ['', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '.', 'BACK'],
      ['123?', '◄', '►', 'SPACE', '-', '_', 'ENTER'],
    ],
    numeric: [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['ABC', '0', 'BACK'],
      ['◄', '►', 'SPACE', 'ENTER'],
    ],
  };

  const getCurrentLayout = () => (showNumbers ? keyboardLayouts.numeric : keyboardLayouts.alpha);

  useRemoteControl((keyCode) => {
    const layout = getCurrentLayout();

    if (focusedArea === 'keyboard') {
      const { row, col } = focusedKey;

      switch (keyCode) {
        case LGRemoteKey.ARROW_UP:
          if (row > 0) {
            setFocusedKey({ row: row - 1, col: Math.min(col, layout[row - 1].length - 1) });
          }
          break;

        case LGRemoteKey.ARROW_DOWN:
          if (row < layout.length - 1) {
            setFocusedKey({ row: row + 1, col: Math.min(col, layout[row + 1].length - 1) });
          } else {
            // Move to BACK button
            setFocusedArea('back');
          }
          break;

        case LGRemoteKey.ARROW_LEFT:
          if (col > 0) {
            let newCol = col - 1;
            // Skip empty keys
            while (newCol >= 0 && !layout[row][newCol]) {
              newCol--;
            }
            if (newCol >= 0) {
              setFocusedKey({ ...focusedKey, col: newCol });
            }
          }
          break;

        case LGRemoteKey.ARROW_RIGHT:
          if (col < layout[row].length - 1) {
            let newCol = col + 1;
            // Skip empty keys
            while (newCol < layout[row].length && !layout[row][newCol]) {
              newCol++;
            }
            if (newCol < layout[row].length && layout[row][newCol]) {
              setFocusedKey({ ...focusedKey, col: newCol });
            }
          }
          break;

        case LGRemoteKey.ENTER:
          handleKeyClick(layout[row][col]);
          break;

        case LGRemoteKey.BACK:
          onBack();
          break;
      }
    } else if (focusedArea === 'back') {
      switch (keyCode) {
        case LGRemoteKey.ARROW_UP:
          setFocusedArea('keyboard');
          setFocusedKey({ row: layout.length - 1, col: 0 });
          break;
        case LGRemoteKey.ARROW_RIGHT:
          setFocusedArea('next');
          break;
        case LGRemoteKey.ENTER:
          onBack();
          break;
      }
    } else if (focusedArea === 'next') {
      switch (keyCode) {
        case LGRemoteKey.ARROW_UP:
          setFocusedArea('keyboard');
          setFocusedKey({ row: layout.length - 1, col: layout[layout.length - 1].length - 1 });
          break;
        case LGRemoteKey.ARROW_LEFT:
          setFocusedArea('back');
          break;
        case LGRemoteKey.ENTER:
          onNext();
          break;
      }
    }
  });

  const handleKeyClick = (key: string) => {
    switch (key) {
      case 'BACK':
        onBackspace();
        break;
      case 'ENTER':
        onSubmit();
        break;
      case 'SPACE':
        onKeyPress(' ');
        break;
      case '123?':
        setShowNumbers(true);
        break;
      case 'ABC':
        setShowNumbers(false);
        break;
      case '◄':
      case '►':
        // Arrow keys on keyboard (no action)
        break;
      default:
        onKeyPress(key);
        break;
    }
  };

  const getKeyClass = (key: string, rowIndex: number, colIndex: number): string => {
    const classes = ['key'];
    
    // Special keys
    if (['BACK', 'ENTER', '123?', 'ABC', 'SPACE', '◄', '►'].includes(key)) {
      classes.push('key-special');
    }
    
    // Enter button
    if (key === 'ENTER') {
      classes.push('key-enter');
    }

    // Space bar
    if (key === 'SPACE') {
      classes.push('key-space');
    }
    
    // Focused key
    if (focusedArea === 'keyboard' && focusedKey.row === rowIndex && focusedKey.col === colIndex) {
      classes.push('key-focused');
    }
    
    return classes.join(' ');
  };

  return (
    <div className="virtual-keyboard-wrapper">
      <div className="virtual-keyboard">
        {getCurrentLayout().map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((key, colIndex) => (
              key ? (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  className={getKeyClass(key, rowIndex, colIndex)}
                  onClick={() => handleKeyClick(key)}
                >
                  {key === 'BACK' ? '⌫' : key === 'SPACE' ? '' : key}
                </button>
              ) : (
                <div key={`${rowIndex}-${colIndex}`} className="key key-empty"></div>
              )
            ))}
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="keyboard-actions">
        <button
          className={`action-btn ${focusedArea === 'back' ? 'action-btn-focused' : ''}`}
          onClick={onBack}
        >
          BACK
        </button>
        <button
          className={`action-btn ${focusedArea === 'next' ? 'action-btn-focused' : ''}`}
          onClick={onNext}
          disabled={isProcessing}
        >
          {isProcessing ? 'LOADING...' : nextButtonText}
        </button>
      </div>
    </div>
  );
};

export default VirtualKeyboard;

