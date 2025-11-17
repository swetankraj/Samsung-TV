// Video Player Page - Plays content with DRM support using Bitmovin Player

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Player, PlayerEvent } from 'bitmovin-player';
import 'bitmovin-player-ui/dist/css/bitmovinplayer-ui.css';
import { ContentService } from '../services/contentService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import '../styles/VideoPlayer.css';

// Bitmovin License Key (from the config API)
const BITMOVIN_LICENSE_KEY = '9c89f7d3-2fe7-4986-aaaf-dacaf8f37b93';

interface VideoPlayerState {
  titleId: string;
  title: string;
  isTrailer?: boolean;
}

const VideoPlayerPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as VideoPlayerState;
  
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Remote control handler
  useRemoteControl((keyCode) => {
    switch (keyCode) {
      case RemoteKey.ENTER:
        togglePlayPause();
        break;
      case RemoteKey.BACK:
        if (playerRef.current) {
          playerRef.current.destroy();
        }
        navigate(-1);
        break;
    }
  });

  useEffect(() => {
    console.log('VideoPlayerPage mounted, state:', state);
    
    if (!state?.titleId) {
      console.error('No titleId in state');
      setError('No content selected');
      setLoading(false);
      return;
    }

    // Initialize Bitmovin Player
    const initPlayer = async () => {
      console.log('Waiting for player container...');
      
      // Wait for DOM to be ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (!playerContainerRef.current) {
        console.error('Player container not available');
        setError('Player container not ready');
        setLoading(false);
        return;
      }

      console.log('Player container available, initializing Bitmovin Player');

      try {
        // Create Bitmovin Player configuration
        const playerConfig: any = {
          key: BITMOVIN_LICENSE_KEY,
          playback: {
            autoplay: true,
            muted: false,
          },
        };

        console.log('Creating Bitmovin Player with config');
        
        // Create player instance
        const player = new Player(playerContainerRef.current, playerConfig);
        playerRef.current = player;
        console.log('Bitmovin Player instance created');

        // Set up event listeners
        player.on(PlayerEvent.Ready, () => {
          console.log('Player is ready');
        });

        player.on(PlayerEvent.Play, () => {
          console.log('Video started playing');
          setLoading(false);
        });

        player.on(PlayerEvent.Error, (event: any) => {
          console.error('Bitmovin Player Error:', event);
          console.error('Error code:', event.code);
          console.error('Error name:', event.name);
          
          // Only show error for critical issues, ignore DRM warnings if playback continues
          if (event.code !== 2003) { // Ignore DRM license failures if video plays anyway
            setError('Playback error: ' + (event.message || 'Unknown error'));
            setLoading(false);
          } else {
            console.warn('DRM error occurred but attempting to continue playback');
          }
        });

        player.on(PlayerEvent.PlaybackFinished, () => {
          console.log('Playback finished');
          navigate(-1);
        });

        // Load content
        console.log('Starting to load video content for:', state.titleId);
        await loadVideoContent(player);

      } catch (err) {
        console.error('Error initializing Bitmovin Player:', err);
        setError('Failed to initialize video player: ' + err);
        setLoading(false);
      }
    };

    initPlayer();

    // Cleanup
    return () => {
      console.log('Cleaning up Bitmovin Player');
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, []);

  const loadVideoContent = async (player: any) => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading video for title:', state.titleId);

      // Get title details
      const titleDetails = await ContentService.getTitleDetails(state.titleId);
      
      console.log('Title details:', titleDetails);

      // Get media content
      const mediaContent = titleDetails.mediaContent?.[0];
      if (!mediaContent) {
        throw new Error('No media content available');
      }

      // Get streaming URL (trailer or main video)
      let streamingUrl = '';
      let releasePids: string[] = [];
      
      if (state.isTrailer && mediaContent.content?.trailer) {
        streamingUrl = mediaContent.content.trailer;
        console.log('Playing trailer:', streamingUrl);
      } else if (mediaContent.content?.video?.streamingUrl) {
        streamingUrl = mediaContent.content.video.streamingUrl;
        releasePids = mediaContent.content.video.releasePid || [];
        console.log('Playing main video:', streamingUrl);
        console.log('Release PIDs:', releasePids);
      } else {
        throw new Error('No streaming URL available');
      }

      // Prepare source configuration
      const sourceConfig: any = {
        dash: streamingUrl,
        title: state.title,
      };

      // Add DRM configuration if content is encrypted
      if (releasePids.length > 0) {
        console.log('Getting playback token for DRM...');
        
        const tokenResponse = await ContentService.getPlaybackToken(releasePids);
        const playbackToken = tokenResponse.playbackToken;
        console.log('Playback token received:', playbackToken);
        
        // Configure Widevine DRM for Bitmovin Player
        // Using the same license domain as PlayReady (from manifest)
        sourceConfig.drm = {
          widevine: {
            LA_URL: 'https://widevine-license.drm.technology/rightsmanager.asmx',
            headers: {
              'customdata': playbackToken
            },
            videoRobustness: 'SW_SECURE_CRYPTO',
            audioRobustness: 'SW_SECURE_CRYPTO',
            withCredentials: false,
            preferredKeySystems: ['com.widevine.alpha'],
            prepareMessage: (message: any, messageType: string) => {
              console.log('Prepare DRM message, type:', messageType);
              return message;
            },
            prepareLicense: (license: any) => {
              console.log('License received, size:', license.byteLength || 0, 'bytes');
              return license;
            }
          }
        };
        
        console.log('DRM configuration added with correct license server');
      }

      // Load the source into Bitmovin Player
      console.log('Loading source into Bitmovin Player...');
      console.log('Source config:', sourceConfig);
      
      await player.load(sourceConfig);
      console.log('Source loaded successfully!');
      setLoading(false);

    } catch (err: any) {
      console.error('Failed to load video:', err);
      setError(err.message || 'Failed to load video. Please try again.');
      setLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (!playerRef.current) return;

    if (playerRef.current.isPaused()) {
      playerRef.current.play();
    } else {
      playerRef.current.pause();
    }
  };

  return (
    <div className="video-player-page">
      <div 
        ref={playerContainerRef}
        className="bitmovin-player-container"
        style={{ width: '100%', height: '100vh' }}
      />
      
      {loading && (
        <div className="video-player-loading">
          <div className="loading-spinner"></div>
          <p>Loading video...</p>
        </div>
      )}

      {error && (
        <div className="video-player-error">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
      )}
    </div>
  );
};

export default VideoPlayerPage;

