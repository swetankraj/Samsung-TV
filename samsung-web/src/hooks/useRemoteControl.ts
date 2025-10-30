// Custom hook for handling LG TV remote control inputs

import { useEffect, useCallback } from 'react';
import type { RemoteKeyHandler, LGRemoteKeyType } from '../types/remote';
import { LGRemoteKey } from '../types/remote';

export const useRemoteControl = (onKeyPress: RemoteKeyHandler, dependencies: any[] = []) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const keyCode = event.keyCode as LGRemoteKeyType;

      // Only handle known TV remote keys
      if (Object.values(LGRemoteKey).includes(keyCode)) {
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

export { LGRemoteKey };

