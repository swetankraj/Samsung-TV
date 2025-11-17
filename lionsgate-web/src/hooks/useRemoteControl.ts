// Custom hook for handling TV remote control inputs
// This file is identical across all platforms

import { useEffect, useCallback } from 'react';
import type { RemoteKeyHandler, RemoteKeyType } from '../platform/remote';
import { RemoteKey, isKeySupported } from '../platform/remote';

export const useRemoteControl = (onKeyPress: RemoteKeyHandler, dependencies: any[] = []) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const keyCode = event.keyCode as RemoteKeyType;

      // Only handle known TV remote keys
      if (isKeySupported(keyCode)) {
        event.preventDefault();
        event.stopPropagation();
        
        console.log(`Remote key pressed: ${keyCode} (${event.key})`);
        onKeyPress(keyCode, event);
      }
    },
    [onKeyPress, ...dependencies] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    // Attach event listener to document for global key capture
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [handleKeyDown]);
};

export { RemoteKey };

