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
                console.warn('⚠️ Tizen APIs not available - running in browser mode');
                return;
            }
            
            // Register remote control keys
            registerRemoteKeys();
            
            // Get device information
            getDeviceInfo();
            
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
            console.warn('⚠️ TV Input Device API not available');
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
     * Handle back button press
     */
    window.addEventListener('keydown', function(e) {
        const keyCode = e.keyCode;
        
        // Samsung TV Back button
        if (keyCode === 10009) {
            e.preventDefault();
            console.log('⬅️ Back button pressed');
            
            // Send back button event to iframe
            sendMessageToIframe({
                type: 'BACK_BUTTON'
            });
            
            // If iframe doesn't handle it, exit after delay
            setTimeout(function() {
                // The iframe should handle navigation or send EXIT_APP message
            }, 100);
        }
    });
    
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
