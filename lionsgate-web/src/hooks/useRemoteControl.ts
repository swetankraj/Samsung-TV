// Custom hook for handling TV remote control inputs
// This file is identical across all platforms

import { useEffect, useCallback, useRef } from 'react';
import type { RemoteKeyHandler, RemoteKeyType } from '../platform/remote';
import { RemoteKey, isKeySupported } from '../platform/remote';

export const useRemoteControl = (onKeyPress: RemoteKeyHandler, dependencies: any[] = [], useCapture: boolean = true) => {
  // Ref to track the last key press time for throttling
  const lastKeyTime = useRef(0);
  const THROTTLE_MS = 150; // 150ms throttle to prevent double-presses

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const now = Date.now();
      // Ignore if key pressed too quickly
      if (now - lastKeyTime.current < THROTTLE_MS) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      
      lastKeyTime.current = now;

      const keyCode = event.keyCode as RemoteKeyType;

      // Only handle known TV remote keys
      if (isKeySupported(keyCode)) {
        console.log(`Remote key pressed: ${keyCode} (${event.key})`);
        const handled = onKeyPress(keyCode, event);
        
        // If handler returns explicit false, do NOT prevent default
        if (handled !== false) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }
    },
    [onKeyPress, ...dependencies] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Handle messages from Tizen Parent Window (Iframe Bridge)
  const handleBridgeMessage = useCallback((event: MessageEvent) => {
    if (event.data && event.data.type === 'TIZEN_REMOTE_KEY') {
      const { keyCode, key } = event.data;
      
      if (isKeySupported(keyCode)) {
        console.log(`[Bridge] Remote key: ${keyCode}`);
        
        // Create a mock event since we can't pass the real DOM event across frames
        const mockEvent = {
          preventDefault: () => {},
          stopPropagation: () => {},
          stopImmediatePropagation: () => {},
          key: key,
          keyCode: keyCode,
          type: 'keydown'
        } as unknown as KeyboardEvent;

        onKeyPress(keyCode, mockEvent);
      }
    }
  }, [onKeyPress, ...dependencies]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Attach event listener to document for global key capture
    document.addEventListener('keydown', handleKeyDown, useCapture);
    // Listen for bridge events (from Tizen parent)
    window.addEventListener('message', handleBridgeMessage);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, useCapture);
      window.removeEventListener('message', handleBridgeMessage);
    };
  }, [handleKeyDown, handleBridgeMessage, useCapture]);
};

export { RemoteKey };

