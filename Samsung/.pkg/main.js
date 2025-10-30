/*
  Samsung TV host shell for loading external React (TypeScript) app via iframe
  - Loads URL from appconfig.json (dev/prod)
  - Registers Tizen TV input keys and forwards key events via postMessage
  - Displays loader and error states; shows iframe when ready
*/
(function() {
    'use strict';

    var IFRAME_ID = 'app-frame';
    var LOADER_ID = 'loader';
    var ERROR_ID = 'error';
    var CONFIG_PATH = 'appconfig.json';
    var APP_READY_MESSAGE = 'LGPTV_APP_READY';
    var HOST_READY_MESSAGE = 'HOST_READY';

    var iframeEl, loaderEl, errorEl, appOrigin = '*', config = null;

    function $(id) { return document.getElementById(id); }

    function show(el) { if (el) el.style.display = 'block'; }
    function hide(el) { if (el) el.style.display = 'none'; }

    function setError(message) {
        hide(loaderEl);
        if (errorEl) {
            errorEl.textContent = message || 'An unknown error occurred.';
            show(errorEl);
        }
    }

    function resolveAppUrl() {
        if (!config) return null;
        var env = (config.env || 'development').toLowerCase();
        var url = env === 'production' ? (config.prodUrl || '') : (config.devUrl || '');
        return url && url.replace(/\/$/, '');
    }

    function applyIframeAttributes() {
        if (!iframeEl || !config || !config.iframe) return;
        if (config.iframe.sandbox) iframeEl.setAttribute('sandbox', config.iframe.sandbox);
        if (config.iframe.allow) iframeEl.setAttribute('allow', config.iframe.allow);
    }

    function registerTizenKeys() {
        if (!window.tizen || !tizen.tvinputdevice) return;
        try {
            // Per Samsung docs, Arrow/Enter/Back are detected automatically and need no registration
            // Register additional keys we care about
            var supportedKeys = [
                'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue',
                'MediaPlay', 'MediaPause', 'MediaStop', 'MediaRewind', 'MediaFastForward', 'MediaPlayPause',
                'VolumeUp', 'VolumeDown', 'VolumeMute',
                'ChannelUp', 'ChannelDown', 'ChannelList', 'PreviousChannel',
                'Info', 'Tools', 'Source', 'Exit', 'Caption', 'Guide', 'Menu'
            ];
            tizen.tvinputdevice.registerKeyBatch(supportedKeys);
        } catch (e) {
            // Ignore key registration errors on non-TV environments
        }
    }

    function onKeyDown(e) {
        // Forward minimal key info to iframe
        if (!iframeEl || !iframeEl.contentWindow) return;
        var payload = {
            type: 'TV_KEY',
            key: e.key || e.code,
            code: e.keyCode || e.which,
            altKey: !!e.altKey,
            ctrlKey: !!e.ctrlKey,
            shiftKey: !!e.shiftKey,
            metaKey: !!e.metaKey
        };
        try { iframeEl.contentWindow.postMessage(payload, appOrigin); } catch (_) {}

        // Prevent default back behavior if app wants to handle it (Back auto-detected on Tizen)
        if ((e.key === 'Backspace' || e.key === 'Back') && typeof e.preventDefault === 'function') {
            e.preventDefault();
        }
    }

    function onMessage(event) {
        // Optionally validate origin against whitelist
        if (config && Array.isArray(config.whitelistOrigins) && config.whitelistOrigins.length > 0) {
            if (config.whitelistOrigins.indexOf(event.origin) === -1) {
                return;
            }
            appOrigin = event.origin;
        }

        var data = event.data;
        if (data === APP_READY_MESSAGE || (data && data.type === 'APP_READY')) {
            hide($(LOADER_ID));
            hide($(ERROR_ID));
            if (iframeEl) iframeEl.style.display = 'block';
            return;
        }

        // App requested host info
        if (data && data.type === 'REQUEST_HOST_READY') {
            try { iframeEl.contentWindow.postMessage({ type: HOST_READY_MESSAGE }, appOrigin); } catch (_) {}
        }
    }

    function boot() {
        iframeEl = $(IFRAME_ID);
        loaderEl = $(LOADER_ID);
        errorEl = $(ERROR_ID);

        registerTizenKeys();
        document.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('message', onMessage);

        fetch(CONFIG_PATH).then(function(r) { return r.json(); }).then(function(json) {
            config = json || {};
            var url = resolveAppUrl();
            if (!url) {
                setError('App URL not configured. Please set devUrl/prodUrl in appconfig.json');
                return;
            }
            applyIframeAttributes();
            if (iframeEl) {
                // Ensure iframe is focusable so keydown can reach the app directly
                try { iframeEl.setAttribute('tabindex', '0'); } catch (_) {}
                iframeEl.onload = function() {
                    // Focus the iframe and notify app that host is ready
                    try { iframeEl.focus(); } catch (_) {}
                    try { iframeEl.contentWindow.postMessage({ type: HOST_READY_MESSAGE }, '*'); } catch (_) {}
                    // Fallback: if app doesn't send ready message, reveal iframe after onload
                    setTimeout(function(){
                        if (iframeEl && iframeEl.style.display !== 'block') {
                            hide($(LOADER_ID));
                            hide($(ERROR_ID));
                            iframeEl.style.display = 'block';
                        }
                    }, 500);
                };
                iframeEl.onerror = function() {
                    setError('Failed to load app iframe.');
                };
                iframeEl.src = url;
            }
        }).catch(function(err) {
            setError('Failed to read appconfig.json');
        });
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        boot();
    } else {
        document.addEventListener('DOMContentLoaded', boot);
    }
})();

