// Virtual Keyboard Component for TV

import { useState } from 'react';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import '../styles/VirtualKeyboard.css';

interface VirtualKeyboardProps {
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onBack: () => void;
  onNext: () => void;
  isProcessing?: boolean;
  isNextDisabled?: boolean;
  nextButtonText?: string;
  onArrowLeft?: () => void; // Add arrow callbacks
  onArrowRight?: () => void;
  isActive?: boolean;
  onNavigateRight?: () => void;
}

type FocusArea = 'keyboard' | 'back' | 'next';

interface KeyConfig {
  primary: string;
  secondary?: string;
  type: 'dual' | 'letter' | 'symbol' | 'shift' | 'backspace' | 'space' | 'mode-toggle' | 'arrow' | 'enter';
  wide?: boolean;
}

// Add new type for shift states after the existing interfaces
type ShiftState = 'none' | 'shift' | 'capsLock';

const ShiftIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4L4 12H9V19H15V12H20L12 4Z" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

const ShiftFilledIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4L4 12H9V19H15V12H20L12 4Z" stroke="none"/>
  </svg>
);

const CapsLockIcon = () => (
  <div className="capslock-icon">
    <ShiftFilledIcon />
    <div className="capslock-line"></div>
  </div>
);

const ArrowRightIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z"/>
  </svg>
);

const SpaceBarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 9v4H6V9H4v6h16V9h-2z" opacity="0.8"/>
  </svg>
);

// Special character layout
const specialCharacterLayout: KeyConfig[][] = [
  // Row 1: Keep just numbers
  [
    { primary: '1', type: 'symbol' },
    { primary: '2', type: 'symbol' },
    { primary: '3', type: 'symbol' },
    { primary: '4', type: 'symbol' },
    { primary: '5', type: 'symbol' },
    { primary: '6', type: 'symbol' },
    { primary: '7', type: 'symbol' },
    { primary: '8', type: 'symbol' },
    { primary: '9', type: 'symbol' },
    { primary: '0', type: 'symbol' },
  ],
  // Special characters rows - reorganized
  [
    { primary: '!', type: 'symbol' },
    { primary: '@', type: 'symbol' },
    { primary: '#', type: 'symbol' },
    { primary: '$', type: 'symbol' },
    { primary: '%', type: 'symbol' },
    { primary: '^', type: 'symbol' },
    { primary: '&', type: 'symbol' },
    { primary: '*', type: 'symbol' },
    { primary: '(', type: 'symbol' },
    { primary: ')', type: 'symbol' },
  ],
  [
    { primary: '~', type: 'symbol' },
    { primary: '+', type: 'symbol' },
    { primary: '=', type: 'symbol' },
    { primary: '{', type: 'symbol' },
    { primary: '}', type: 'symbol' },
    { primary: '[', type: 'symbol' },
    { primary: ']', type: 'symbol' },
    { primary: '|', type: 'symbol' },
    { primary: '\\', type: 'symbol' },
    { primary: ':', type: 'symbol' },
  ],
  [
    { primary: '⇧', type: 'shift' },
    { primary: ';', type: 'symbol' },
    { primary: '"', type: 'symbol' },
    { primary: '\'', type: 'symbol' },
    { primary: '<', type: 'symbol' },
    { primary: '>', type: 'symbol' },
    { primary: ',', type: 'symbol' },
    { primary: '.', type: 'symbol' },
    { primary: '?', type: 'symbol' },
    { primary: '⌫', type: 'backspace' },
  ],
  // Bottom row stays the same
  [
    { primary: 'ABC', type: 'mode-toggle' },
    { primary: '◄', type: 'arrow' },
    { primary: '►', type: 'arrow' },
    { primary: 'space', type: 'space', wide: true },
    { primary: '-', type: 'symbol' },
    { primary: '_', type: 'symbol' },
    { primary: '⏎', type: 'enter' },
  ],
];

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onSubmit,
  onBack,
  onNext,
  isProcessing = false,
  isNextDisabled = false,
  nextButtonText = 'NEXT',
  onArrowLeft,
  onArrowRight,
  isActive = true,
  onNavigateRight,
}) => {
  const [focusedArea, setFocusedArea] = useState<FocusArea>('keyboard');
  const [focusedKey, setFocusedKey] = useState({ row: 0, col: 0 }); // Start at first key
  const [isSymbolMode, setIsSymbolMode] = useState(false);
  const [shiftState, setShiftState] = useState<ShiftState>('none');

  // Keyboard layout matching the image
  const keyboardLayout: KeyConfig[][] = [
    // Row 1: Dual character keys (number primary, symbol secondary)
    [
      { primary: '1', secondary: '!', type: 'dual' },
      { primary: '2', secondary: '@', type: 'dual' },
      { primary: '3', secondary: '#', type: 'dual' },
      { primary: '4', secondary: '$', type: 'dual' },
      { primary: '5', secondary: '%', type: 'dual' },
      { primary: '6', secondary: '^', type: 'dual' },
      { primary: '7', secondary: '&', type: 'dual' },
      { primary: '8', secondary: '*', type: 'dual' },
      { primary: '9', secondary: '(', type: 'dual' },
      { primary: '0', secondary: ')', type: 'dual' },
    ],
    // Row 2: QWERTY top
    [
      { primary: 'q', type: 'letter' },
      { primary: 'w', type: 'letter' },
      { primary: 'e', type: 'letter' },
      { primary: 'r', type: 'letter' },
      { primary: 't', type: 'letter' },
      { primary: 'y', type: 'letter' },
      { primary: 'u', type: 'letter' },
      { primary: 'i', type: 'letter' },
      { primary: 'o', type: 'letter' },
      { primary: 'p', type: 'letter' },
    ],
    // Row 3: QWERTY middle
    [
      { primary: 'a', type: 'letter' },
      { primary: 's', type: 'letter' },
      { primary: 'd', type: 'letter' },
      { primary: 'f', type: 'letter' },
      { primary: 'g', type: 'letter' },
      { primary: 'h', type: 'letter' },
      { primary: 'j', type: 'letter' },
      { primary: 'k', type: 'letter' },
      { primary: 'l', type: 'letter' },
      { primary: '@', type: 'symbol' },
    ],
    // Row 4: QWERTY bottom
    [
      { primary: '⇧', type: 'shift' },
      { primary: 'z', type: 'letter' },
      { primary: 'x', type: 'letter' },
      { primary: 'c', type: 'letter' },
      { primary: 'v', type: 'letter' },
      { primary: 'b', type: 'letter' },
      { primary: 'n', type: 'letter' },
      { primary: 'm', type: 'letter' },
      { primary: '.', type: 'symbol' },
      { primary: '⌫', type: 'backspace' },
    ],
    // Row 5: Bottom row
    [
      { primary: '123?', type: 'mode-toggle' },
      { primary: '◄', type: 'arrow' },
      { primary: '►', type: 'arrow' },
      { primary: 'space', type: 'space', wide: true },
      { primary: '-', type: 'symbol' },
      { primary: '_', type: 'symbol' },
      { primary: '⏎', type: 'enter' },
    ],
  ];

  const currentLayout = isSymbolMode ? specialCharacterLayout : keyboardLayout;

  useRemoteControl((keyCode) => {
    if (!isActive) return;

    const layout = currentLayout;

    if (focusedArea === 'keyboard') {
      const { row, col } = focusedKey;

      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          if (row > 0) {
            setFocusedKey({ row: row - 1, col: Math.min(col, layout[row - 1].length - 1) });
          }
          break;

        case RemoteKey.ARROW_DOWN:
          if (row < layout.length - 1) {
            setFocusedKey({ row: row + 1, col: Math.min(col, layout[row + 1].length - 1) });
          } else {
            // Move to BACK button
            setFocusedArea('back');
          }
          break;

        case RemoteKey.ARROW_LEFT:
          if (col > 0) {
            setFocusedKey({ ...focusedKey, col: col - 1 });
          }
          break;

        case RemoteKey.ARROW_RIGHT:
          if (col < layout[row].length - 1) {
            setFocusedKey({ ...focusedKey, col: col + 1 });
          } else if (onNavigateRight) {
            onNavigateRight();
          }
          break;

        case RemoteKey.ENTER:
          handleKeyClick(layout[row][col]);
          break;

        case RemoteKey.BACK:
          onBack();
          break;
      }
    } else if (focusedArea === 'back') {
      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          setFocusedArea('keyboard');
          setFocusedKey({ row: layout.length - 1, col: 0 });
          break;

        case RemoteKey.ARROW_RIGHT:
          setFocusedArea('next');
          break;

        case RemoteKey.ENTER:
          onBack();
          break;
      }
    } else if (focusedArea === 'next') {
      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          setFocusedArea('keyboard');
          setFocusedKey({ row: layout.length - 1, col: layout[layout.length - 1].length - 1 });
          break;

        case RemoteKey.ARROW_LEFT:
          setFocusedArea('back');
          break;

        case RemoteKey.ENTER:
          onNext();
          break;
      }
    }
  });

  const handleKeyClick = (keyConfig: KeyConfig) => {
    const { primary, secondary, type } = keyConfig;

    switch (type) {
      case 'shift':
        // Cycle through shift states
        setShiftState(current => {
          switch (current) {
            case 'none': return 'shift';
            case 'shift': return 'capsLock';
            case 'capsLock': return 'none';
          }
        });
        break;

      case 'letter':
        const letter = shiftState !== 'none' ? primary.toUpperCase() : primary;
        onKeyPress(letter);
        // Auto-disable temporary shift
        if (shiftState === 'shift') {
          setShiftState('none');
        }
        break;

      case 'dual':
        // Use secondary when shift is active, otherwise primary
        const char = shiftState !== 'none' ? secondary : primary;
        if (char) {
        onKeyPress(char);
        }
        // Don't auto-disable shift for dual keys
        break;

      case 'symbol':
        onKeyPress(primary);
        break;

      case 'space':
        onKeyPress(' ');
        break;

      case 'backspace':
        onBackspace();
        break;

      case 'mode-toggle':
        setIsSymbolMode(!isSymbolMode);
        break;

      case 'arrow':
        // Handle arrow key presses
        if (primary === '◄' && onArrowLeft) {
          onArrowLeft();
        } else if (primary === '►' && onArrowRight) {
          onArrowRight();
        }
        break;

      case 'enter':
        onSubmit();
        break;
    }
  };

  const getKeyClass = (keyConfig: KeyConfig, rowIndex: number, colIndex: number): string => {
    const classes = ['key'];

    // Add type-specific classes
    if (keyConfig.type === 'dual') {
      classes.push('key-dual');
      // Add active state to dual keys when shift is pressed
      if (shiftState !== 'none') {
        classes.push('key-active');
      }
    }

    if (keyConfig.type === 'letter' && (shiftState === 'shift' || shiftState === 'capsLock')) {
      classes.push('key-uppercase');
    }

    // Add type-specific classes
    if (keyConfig.type === 'dual') {
      classes.push('key-dual');
    }

    if (['shift', 'backspace', 'mode-toggle', 'arrow'].includes(keyConfig.type)) {
      classes.push('key-special');
    }

    // Add explicit class for arrow keys so we can style them smaller
    if (keyConfig.type === 'arrow') {
      classes.push('key-arrow');
    }

    // Add explicit classes for styling shift / mode-toggle / backspace separately
    if (keyConfig.type === 'shift') {
      classes.push('key-shift');
      if (shiftState !== 'none') {
        classes.push('key-active');
      }
      if (shiftState === 'capsLock') {
        classes.push('key-capslock');
      }
    }
    if (keyConfig.type === 'mode-toggle') {
      classes.push('key-mode-toggle');
    }
    if (keyConfig.type === 'backspace') {
      classes.push('key-backspace');
    }

    if (keyConfig.type === 'space') {
      classes.push('key-space');
    }

    // Focused key
    if (isActive && focusedArea === 'keyboard' && focusedKey.row === rowIndex && focusedKey.col === colIndex) {
      classes.push('key-focused');
    }

    // Last key in bottom row has special styling
    if (rowIndex === 4 && colIndex === 5) {
      classes.push('key-last');
    }

    return classes.join(' ');
  };

  const getKeyContent = (keyConfig: KeyConfig) => {
    const { primary, secondary, type } = keyConfig;

    if (type === 'shift') {
      switch (shiftState) {
        case 'none': return <ShiftIcon />;
        case 'shift': return <ShiftFilledIcon />;
        case 'capsLock': return <CapsLockIcon />;
      }
    }

    if (type === 'enter') {
      return <ArrowRightIcon />;
    }

    if (type === 'space') {
      return <SpaceBarIcon />;
    }

    if (type === 'letter') {
      return primary;  // Return as-is, let CSS handle the transformation
    }

    if (type === 'dual') {
      const isShiftOrCapsActive = shiftState !== 'none';
      return (
        <div className="key-dual-content">
          <span className="key-secondary">{isShiftOrCapsActive ? primary : secondary}</span>
          <span className="key-primary">{isShiftOrCapsActive ? secondary : primary}</span>
        </div>
      );
    }

    if (type === 'mode-toggle') {
      return isSymbolMode ? 'ABC' : '123?';
    }

    return primary;
  };

  return (
    <div className="virtual-keyboard-wrapper">
      <div className="virtual-keyboard">
        {currentLayout.map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((keyConfig, colIndex) => (
              <button
                key={colIndex}
                className={getKeyClass(keyConfig, rowIndex, colIndex)}
                onClick={() => handleKeyClick(keyConfig)}
                type="button"
              >
                {getKeyContent(keyConfig)}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="keyboard-actions">
        <button
          className={`action-btn ${isActive && focusedArea === 'back' ? 'action-btn-focused' : ''}`}
          onClick={onBack}
          type="button"
        >
          BACK
        </button>
        <button
          className={`action-btn ${isActive && focusedArea === 'next' ? 'action-btn-focused' : ''}`}
          onClick={onNext}
          disabled={isProcessing || isNextDisabled}
          type="button"
        >
          {isProcessing ? 'LOADING...' : nextButtonText}
        </button>
      </div>
    </div>
  );
};

export default VirtualKeyboard;
