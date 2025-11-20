/// <reference path="../../index.d.ts" />

/**
 * Lionsgate Play TV - Samsung Tizen App
 * Main JavaScript for Tizen SDK Integration
 */

(function() {
    'use strict';
    
    const iframe = document.getElementById('app-iframe');
    const loading = document.getElementById('loading');
    let deviceInfo = {};
    
    console.log('🎬 Lionsgate Play TV - Samsung Tizen Edition');
    console.log('Initializing app...');
    
    /**
     * Hide loading screen when iframe loads
     */
    iframe.onload = function() {
        console.log('✅ App loaded successfully');
        loading.style.display = 'none';
    };

    /**
     * Handle iframe loading errors
     */
    iframe.onerror = function(error) {
        console.error('❌ Failed to load app:', error);
        loading.innerHTML = '<div class="loading-spinner"></div><div class="loading-text">Failed to load app. Please check your connection.</div>';
    };
    
    /**
     * Initialize Tizen TV APIs and register remote control keys
     */
    function initializeTizen() {
        console.log('🔧 Initializing Tizen APIs...');
        
        try {
            // Check if Tizen APIs are available
            if (typeof tizen === 'undefined') {
                console.warn('⚠️ Tizen APIs not available - running in browser/simulator mode');
                console.log('📝 Setting up key handlers anyway for simulator testing...');
            } else {
                // Register remote control keys (only works on real TV)
                registerRemoteKeys();
                
                // Get device information
                getDeviceInfo();
            }
            
            // Setup remote key event handlers (works in simulator too)
            setupRemoteKeyHandlers();
            
            // Setup application lifecycle handlers
            setupLifecycleHandlers();
            
            console.log('✅ Tizen initialization complete');
            
        } catch (error) {
            console.error('❌ Tizen initialization error:', error);
        }
    }
    
    /**
     * Register Samsung TV remote control keys
     */
    function registerRemoteKeys() {
        console.log('🎮 Registering remote control keys...');
        
        if (!window.tizen || !tizen.tvinputdevice) {
            console.warn('⚠️ TV Input Device API not available (Simulator or Browser mode)');
            console.log('📝 Navigation keys (arrows, enter) will still work via standard keyboard events');
            return;
        }
        
        // List of keys to register for Samsung TV remote
        const remoteKeys = [
            'MediaPlay',
            'MediaPause',
            'MediaStop',
            'MediaRewind',
            'MediaFastForward',
            'MediaPlayPause',
            'MediaRecord',
            'MediaTrackPrevious',
            'MediaTrackNext',
            'ColorF0Red',
            'ColorF1Green',
            'ColorF2Yellow',
            'ColorF3Blue',
            '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
        ];
        
        let registeredKeys = 0;
        
        remoteKeys.forEach(function(key) {
            try {
                tizen.tvinputdevice.registerKey(key);
                registeredKeys++;
            } catch (error) {
                console.log('Could not register key:', key);
            }
        });
        
        console.log(`✅ Registered ${registeredKeys} remote control keys`);
    }
    
    /**
     * Get Samsung TV device information
     */
    function getDeviceInfo() {
        console.log('📱 Getting device information...');
        
        try {
            if (window.webapis && webapis.productinfo) {
                deviceInfo = {
                    model: webapis.productinfo.getModel() || 'Unknown',
                    firmware: webapis.productinfo.getFirmware() || 'Unknown',
                    deviceId: webapis.productinfo.getDuid() || 'Unknown',
                    platform: 'Samsung Tizen',
                    screenWidth: window.screen.width,
                    screenHeight: window.screen.height,
                    resolution: window.screen.width + 'x' + window.screen.height
                };
                
                console.log('📺 Samsung TV Model:', deviceInfo.model);
                console.log('🔧 Firmware:', deviceInfo.firmware);
                console.log('🆔 Device UID:', deviceInfo.deviceId);
                console.log('📐 Resolution:', deviceInfo.resolution);
                
                // Send device info to iframe when loaded
                sendMessageToIframe({
                    type: 'DEVICE_INFO',
                    data: deviceInfo
                });
            } else {
                console.warn('⚠️ Product Info API not available');
            }
        } catch (error) {
            console.error('❌ Error getting device info:', error);
        }
    }
    
    /**
     * Setup application lifecycle handlers
     */
    function setupLifecycleHandlers() {
        console.log('🔄 Setting up lifecycle handlers...');
        
        // Handle app visibility changes
        document.addEventListener('visibilitychange', function() {
            if (document.hidden) {
                console.log('📴 App hidden');
                sendMessageToIframe({ type: 'APP_HIDDEN' });
            } else {
                console.log('📱 App visible');
                sendMessageToIframe({ type: 'APP_VISIBLE' });
            }
        });
        
        // Handle window focus
        window.addEventListener('focus', function() {
            console.log('👁️ App focused');
            sendMessageToIframe({ type: 'APP_FOCUSED' });
        });
        
        window.addEventListener('blur', function() {
            console.log('👁️‍🗨️ App blurred');
            sendMessageToIframe({ type: 'APP_BLURRED' });
        });
    }
    
    /**
     * Send message to iframe
     */
    function sendMessageToIframe(message) {
        try {
            if (iframe && iframe.contentWindow) {
                iframe.contentWindow.postMessage(message, '*');
            }
        } catch (error) {
            console.error('Error sending message to iframe:', error);
        }
    }
    
    /**
     * Handle messages from iframe
     */
    window.addEventListener('message', function(event) {
        // Only accept messages from the iframe
        if (event.source !== iframe.contentWindow) {
            return;
        }
        
        const message = event.data;
        
        switch (message.type) {
            case 'REQUEST_DEVICE_INFO':
                console.log('📤 Sending device info to iframe');
                sendMessageToIframe({
                    type: 'DEVICE_INFO',
                    data: deviceInfo
                });
                break;
                
            case 'EXIT_APP':
                console.log('👋 Exiting app...');
                exitApp();
                break;
                
            case 'LOG':
                console.log('📝 [Iframe]:', message.data);
                break;
                
            default:
                // console.log('Received message from iframe:', message);
                break;
        }
    });
    
    /**
     * Samsung TV Remote Key Codes
     */
    const RemoteKeys = {
        // Navigation
        UP: 38,
        DOWN: 40,
        LEFT: 37,
        RIGHT: 39,
        ENTER: 13,
        
        // Special
        BACK: 10009,
        EXIT: 10182,
        HOME: 10182,
        
        // Media Controls
        PLAY: 415,
        PAUSE: 19,
        STOP: 413,
        PLAY_PAUSE: 10252,
        REWIND: 412,
        FAST_FORWARD: 417,
        
        // Color Buttons
        RED: 403,
        GREEN: 404,
        YELLOW: 405,
        BLUE: 406,
        
        // Volume & Channels
        VOLUME_UP: 447,
        VOLUME_DOWN: 448,
        MUTE: 449,
        CHANNEL_UP: 427,
        CHANNEL_DOWN: 428,
        
        // Number Keys
        NUM_0: 48,
        NUM_1: 49,
        NUM_2: 50,
        NUM_3: 51,
        NUM_4: 52,
        NUM_5: 53,
        NUM_6: 54,
        NUM_7: 55,
        NUM_8: 56,
        NUM_9: 57,
        
        // Additional Keys
        MENU: 18,
        INFO: 457,
        TOOLS: 10135,
        SOURCE: 10072,
        GUIDE: 458,
        CAPTION: 10221,
        SEARCH: 10225
    };
    
    /**
     * Get key name from keycode for logging
     */
    function getKeyName(keyCode) {
        for (const [name, code] of Object.entries(RemoteKeys)) {
            if (code === keyCode) {
                return name;
            }
        }
        return 'UNKNOWN_' + keyCode;
    }
    
    /**
     * Setup remote key event handlers
     * This function is called during Tizen initialization
     */
    function setupRemoteKeyHandlers() {
        console.log('🎮 Setting up remote key event handlers...');
        
        /**
         * Handle all remote control navigation
         */
        window.addEventListener('keydown', function(e) {
            const keyCode = e.keyCode;
            const keyName = getKeyName(keyCode);
            
            console.log('🎮 Remote key pressed:', keyName, '(' + keyCode + ')');
            
            // Always prevent default for known TV keys
            if (Object.values(RemoteKeys).includes(keyCode)) {
                e.preventDefault();
                e.stopPropagation();
            }
            
            // Special handling for BACK button
            if (keyCode === RemoteKeys.BACK) {
                console.log('⬅️ Back button - sending to iframe');
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: 'BACK',
                    key: e.key
                });
                
                // Also send BACK_BUTTON for backwards compatibility
                sendMessageToIframe({
                    type: 'BACK_BUTTON'
                });
                return;
            }
            
            // Special handling for EXIT/HOME button
            if (keyCode === RemoteKeys.EXIT || keyCode === RemoteKeys.HOME) {
                console.log('🏠 Exit/Home button - sending to iframe');
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key
                });
                return;
            }
            
            // Forward all navigation keys to iframe
            if (keyCode === RemoteKeys.UP || keyCode === RemoteKeys.DOWN || 
                keyCode === RemoteKeys.LEFT || keyCode === RemoteKeys.RIGHT || 
                keyCode === RemoteKeys.ENTER) {
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key
                });
                return;
            }
            
            // Forward media control keys
            if (keyCode === RemoteKeys.PLAY || keyCode === RemoteKeys.PAUSE || 
                keyCode === RemoteKeys.STOP || keyCode === RemoteKeys.PLAY_PAUSE ||
                keyCode === RemoteKeys.REWIND || keyCode === RemoteKeys.FAST_FORWARD) {
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key
                });
                return;
            }
            
            // Forward color buttons
            if (keyCode === RemoteKeys.RED || keyCode === RemoteKeys.GREEN || 
                keyCode === RemoteKeys.YELLOW || keyCode === RemoteKeys.BLUE) {
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key
                });
                return;
            }
            
            // Forward number keys
            if (keyCode >= RemoteKeys.NUM_0 && keyCode <= RemoteKeys.NUM_9) {
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key,
                    number: keyCode - RemoteKeys.NUM_0
                });
                return;
            }
            
            // Forward other recognized keys
            if (Object.values(RemoteKeys).includes(keyCode)) {
                sendMessageToIframe({
                    type: 'REMOTE_KEY',
                    keyCode: keyCode,
                    keyName: keyName,
                    key: e.key
                });
            }
        });
        
        console.log('✅ Remote key event handlers registered');
    }
    
    /**
     * Exit the application
     */
    function exitApp() {
        try {
            if (window.tizen && tizen.application) {
                console.log('Exiting Tizen app...');
                tizen.application.getCurrentApplication().exit();
            } else {
                console.warn('Cannot exit - Tizen API not available');
            }
        } catch (error) {
            console.error('Error exiting app:', error);
        }
    }
    
    /**
     * Initialize when page loads
     */
    window.addEventListener('load', function() {
        console.log('📱 Page loaded, initializing Tizen...');
        initializeTizen();
    });
    
    /**
     * Log unhandled errors
     */
    window.addEventListener('error', function(e) {
        console.error('❌ Unhandled error:', e.error);
    });
    
    // Expose utility functions globally
    window.LionsgateTV = {
        getDeviceInfo: function() { return deviceInfo; },
        exitApp: exitApp,
        sendToIframe: sendMessageToIframe
    };
    
    console.log('✅ Main script loaded');
    
})();
