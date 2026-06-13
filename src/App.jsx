import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

const welcomeQuotes = [
  "Welcome to Tomodachi Island! Please select a music file and check the ownership box.",
  "Is that a new song? I can't wait to hear it!",
  "Hello! I am your host. Let's get some music playing on our island!"
];

const tapQuotes = [
  "Nice beat!",
  "Yeah!",
  "Ooh, nice timing!",
  "Tap! Tap!",
  "Perfect!",
  "Keep it up!",
  "Sweet rhythm!",
  "Heck yes!"
];

const idleSwapQuotes = [
  "Whoaa!",
  "Do you like it?",
  "This is so relaxing!",
  "Island vibes!",
  "I love this song!",
  "La la la...",
  "Are you enjoying the music?",
  "What a cozy island day!",
  "So peaceful...",
  "Do you have a favorite track?",
  "Ooh, sweet rhythm!"
];

const cdLabelColors = [
  "#ffb3d1", // Pastel Pink
  "#98e2ff", // Sky Blue
  "#bce6ff", // Light Teal
  "#5fe38c", // Soft Green
  "#ff9e53", // Pastel Orange
  "#dca9f7", // Light Lavender
  "#ffd3e1"  // Bright Cream Pink
];

const themes = {
  dreamy: {
    name: 'Dreamy Pink',
    class: 'dreamy',
    gradient: 'linear-gradient(135deg, #ffd3b6 0%, #ffaaa5 50%, #ff8b94 100%)',
    bg: '#fff7d6',
    ledColor: '#ff8b94',
    hingeColor: '#ff8b94',
    volTrackColor: '#b25860',
    primaryBtn: 'linear-gradient(to bottom, #7cfaaa, #5fe38c)',
    secondaryBtn: 'linear-gradient(to bottom, #ffbe88, #ff9e53)',
    visualizer: 'rgba(255, 139, 148, 0.45)',
    btnThemeColor: '#ffd3b6'
  },
  neon: {
    name: 'Neon Ocean',
    class: 'neon',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #0369a1 50%, #0284c7 100%)',
    bg: '#020617',
    ledColor: '#38bdf8',
    hingeColor: '#0369a1',
    volTrackColor: '#1e293b',
    primaryBtn: 'linear-gradient(to bottom, #38bdf8, #0284c7)',
    secondaryBtn: 'linear-gradient(to bottom, #fb7185, #f43f5e)',
    visualizer: 'rgba(56, 189, 248, 0.65)',
    btnThemeColor: '#0284c7'
  },
  sunbeam: {
    name: 'Sunbeam Gold',
    class: 'sunbeam',
    gradient: 'linear-gradient(135deg, #fef08a 0%, #f97316 50%, #ea580c 100%)',
    bg: '#fef3c7',
    ledColor: '#facc15',
    hingeColor: '#f97316',
    volTrackColor: '#c2410c',
    primaryBtn: 'linear-gradient(to bottom, #fde047, #eab308)',
    secondaryBtn: 'linear-gradient(to bottom, #f472b6, #db2777)',
    visualizer: 'rgba(234, 88, 12, 0.5)',
    btnThemeColor: '#f97316'
  },
  mystic: {
    name: 'Mystic Lavender',
    class: 'mystic',
    gradient: 'linear-gradient(135deg, #e9d5ff 0%, #a855f7 50%, #6b21a8 100%)',
    bg: '#faf5ff',
    ledColor: '#c084fc',
    hingeColor: '#a855f7',
    volTrackColor: '#581c87',
    primaryBtn: 'linear-gradient(to bottom, #e9d5ff, #c084fc)',
    secondaryBtn: 'linear-gradient(to bottom, #86efac, #22c55e)',
    visualizer: 'rgba(168, 85, 247, 0.55)',
    btnThemeColor: '#a855f7'
  }
};

const DB_NAME = 'TomodachiRhythmDB';
const DB_VERSION = 2;
const PLAYLISTS_STORE = 'playlists';
const TRACKS_STORE = 'tracks';

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      
      // Recreate stores to shift to the relational schema
      if (db.objectStoreNames.contains('playlists')) {
        db.deleteObjectStore('playlists');
      }
      if (db.objectStoreNames.contains('tracks')) {
        db.deleteObjectStore('tracks');
      }
      
      const pStore = db.createObjectStore(PLAYLISTS_STORE, { keyPath: 'id' });
      pStore.createIndex('username', 'username', { unique: false });
      
      const tStore = db.createObjectStore(TRACKS_STORE, { keyPath: 'id' });
      tStore.createIndex('playlistId', 'playlistId', { unique: false });
    };
    
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

const savePlaylistToDB = async (playlistMeta) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYLISTS_STORE, 'readwrite');
    const store = transaction.objectStore(PLAYLISTS_STORE);
    const request = store.put(playlistMeta);
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject(e.target.error);
  });
};

const loadPlaylistsFromDB = async (username) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYLISTS_STORE, 'readonly');
    const store = transaction.objectStore(PLAYLISTS_STORE);
    const index = store.index('username');
    const request = index.getAll(username);
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

const deletePlaylistFromDB = async (playlistId) => {
  const db = await openDB();
  await clearPlaylistTracksFromDB(playlistId);
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYLISTS_STORE, 'readwrite');
    const store = transaction.objectStore(PLAYLISTS_STORE);
    const request = store.delete(playlistId);
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject(e.target.error);
  });
};

const saveTrackToDB = async (track) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TRACKS_STORE, 'readwrite');
    const store = transaction.objectStore(TRACKS_STORE);
    const request = store.put(track);
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject(e.target.error);
  });
};

const loadTracksFromDB = async (playlistId) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TRACKS_STORE, 'readonly');
    const store = transaction.objectStore(TRACKS_STORE);
    const index = store.index('playlistId');
    const request = index.getAll(playlistId);
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

const deleteTrackFromDB = async (trackId) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TRACKS_STORE, 'readwrite');
    const store = transaction.objectStore(TRACKS_STORE);
    const request = store.delete(trackId);
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject(e.target.error);
  });
};

const clearPlaylistTracksFromDB = async (playlistId) => {
  const db = await openDB();
  const tracks = await loadTracksFromDB(playlistId);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TRACKS_STORE, 'readwrite');
    const store = transaction.objectStore(TRACKS_STORE);
    const promises = tracks.map(track => {
      return new Promise((res, rej) => {
        const req = store.delete(track.id);
        req.onsuccess = () => res();
        req.onerror = () => rej();
      });
    });
    Promise.all(promises).then(() => resolve()).catch(reject);
  });
};
const getNow = () => Date.now();
const getRandom = () => Math.random();

const generateRandomId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random()}`;

const generateStarParticles = (starCount) => {
  const newStars = [];
  const baseId = Date.now();
  for (let i = 0; i < starCount; i++) {
    newStars.push({
      id: `${baseId}_${i}_${Math.random()}`,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 1.5}s`,
      duration: `${1.5 + Math.random() * 2}s`,
      size: `${14 + Math.random() * 16}px`,
      color: cdLabelColors[Math.floor(Math.random() * cdLabelColors.length)]
    });
  }
  return newStars;
};

const getRandomCdLabelColor = () => cdLabelColors[Math.floor(Math.random() * cdLabelColors.length)];

const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

function App() {
  // Authentication States
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const session = localStorage.getItem('tomodachi_rhythm_session');
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  });
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Playlist States
  const [playlistsList, setPlaylistsList] = useState([]);
  const [currentPlaylistId, setCurrentPlaylistId] = useState('');
  const [playlist, setPlaylist] = useState([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [speechText, setSpeechText] = useState('');
  const [facialExpression, setFacialExpression] = useState(''); // Decoupled facial animation
  const [isTalking, setIsTalking] = useState(false); // Decoupled speech animation
  const [labelColor, setLabelColor] = useState('#ffb3d1');
  const [ripples, setRipples] = useState([]);
  const [sparks, setSparks] = useState([]);
  const [isPlayerPanel, setIsPlayerPanel] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('dreamy');
  const [character, setCharacter] = useState('mii'); // 'mii', 'girl', 'animal'
  const [starParticles, setStarParticles] = useState([]);
  const [ambientParticles, setAmbientParticles] = useState([]);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'deck', 'host', 'skin'
  const [lastInteraction, setLastInteraction] = useState(() => Date.now());

  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const addPlaylistInputRef = useRef(null);
  const physicalVolTrackRef = useRef(null);
  const canvasRef = useRef(null);
  const talkTimeoutRef = useRef(null);
  const expressionTimeoutRef = useRef(null);
  const miiRef = useRef(null);
  const recordPlayerRef = useRef(null);
  const consoleRef = useRef(null);
  const playlistRef = useRef(playlist);

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  // Clean up AudioContext and revoke all Blob URLs on unmount to prevent memory leaks in RAM
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(err => console.warn("Failed to close audio context:", err));
      }
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      if (playlistRef.current) {
        playlistRef.current.forEach(track => {
          if (track.url) URL.revokeObjectURL(track.url);
        });
      }
    };
  }, []);

  // Function to make host speak (declared early to avoid hoisting issues)
  const speak = (text) => {
    if (talkTimeoutRef.current) clearTimeout(talkTimeoutRef.current);
    
    setSpeechText(text);
    setIsTalking(true);
    
    const textDuration = Math.min(Math.max(text.length * 60, 1200), 4500);
    talkTimeoutRef.current = setTimeout(() => {
      setIsTalking(false);
    }, textDuration);
  };
  
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationFrameIdRef = useRef(null);

  // Sync active theme with ref to prevent stale closure inside animation loop
  const activeThemeRef = useRef(themes[currentTheme]);
  useEffect(() => {
    activeThemeRef.current = themes[currentTheme];
  }, [currentTheme]);

  // Initialize Web Audio API components
  const initAudioContext = useCallback(() => {
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return;
    }
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64; // Gives 32 bins
      
      const source = audioCtx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (err) {
      console.warn("Could not create Web Audio context:", err);
    }
  }, []);

  // Web Audio retro sound synthesizer
  const playRetroSound = useCallback((type) => {
    try {
      initAudioContext();
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'a') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'b') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'x') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'y') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'dpad') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.06);
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.linearRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch (err) {
      console.warn("Synth failed:", err);
    }
  }, [initAudioContext]);

  // Emitters for star rain effect
  const triggerStarRain = () => {
    setStarParticles(generateStarParticles(35));
    
    setTimeout(() => {
      setStarParticles([]);
    }, 5000);
  };

  // Emitter for ambient rising bubbles
  useEffect(() => {
    if (!isPlaying) return;
    const spawnBubble = () => {
      const bId = generateRandomId('b');
      setAmbientParticles((prev) => [
        ...prev,
        {
          id: bId,
          left: `${10 + getRandom() * 80}%`,
          size: `${8 + getRandom() * 14}px`,
          duration: `${4 + getRandom() * 3}s`,
          color: getRandomCdLabelColor()
        }
      ]);

      setTimeout(() => {
        setAmbientParticles((prev) => prev.filter((p) => p.id !== bId));
      }, 7000);
    };

    const interval = setInterval(spawnBubble, 400);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Initial speech based on auth state and load user playlists from IndexedDB
  useEffect(() => {
    const loadUserPlaylists = async () => {
      if (currentUser) {
        try {
          const userPlaylists = await loadPlaylistsFromDB(currentUser.username);
          let activePlaylists = [...userPlaylists];
          
          if (activePlaylists.length === 0) {
            // Create default playlist
            const defaultPlaylist = {
              id: 'pl_' + Date.now(),
              name: 'My Playlist',
              username: currentUser.username
            };
            await savePlaylistToDB(defaultPlaylist);
            activePlaylists = [defaultPlaylist];
          }
          
          setPlaylistsList(activePlaylists);
          const firstPlaylist = activePlaylists[0];
          setCurrentPlaylistId(firstPlaylist.id);
          
          // Load tracks for the first playlist
          const storedTracks = await loadTracksFromDB(firstPlaylist.id);
          if (storedTracks && storedTracks.length > 0) {
            const tracksWithUrls = storedTracks.map(t => ({
              id: t.id,
              name: t.name,
              file: t.file,
              url: URL.createObjectURL(t.file)
            }));
            setPlaylist(tracksWithUrls);
            setCurrentTrackIndex(0);
            setIsPlayerPanel(true);
            setActiveTab('deck');
            
            // Prime the audio player with the first track
            if (audioRef.current && tracksWithUrls[0]) {
              audioRef.current.src = tracksWithUrls[0].url;
              audioRef.current.load();
            }
            
            const randomQuote = welcomeQuotes[Math.floor(Math.random() * welcomeQuotes.length)];
            speak(randomQuote.replace("Welcome to Tomodachi Island!", `Welcome back, ${currentUser.username}! Loaded playlist "${firstPlaylist.name}".`));
          } else {
            setPlaylist([]);
            setCurrentTrackIndex(-1);
            setIsPlayerPanel(false);
            setActiveTab('upload');
            
            const randomQuote = welcomeQuotes[Math.floor(Math.random() * welcomeQuotes.length)];
            speak(randomQuote.replace("Welcome to Tomodachi Island!", `Welcome back, ${currentUser.username}! Add music to "${firstPlaylist.name}".`));
          }
        } catch (err) {
          console.warn("Could not load playlists from IndexedDB:", err);
          speak(`Welcome back, ${currentUser.username}!`);
        }
      } else {
        speak("Welcome to Tomodachi Island! Please sign in or register to start playing music!");
      }
    };
    
    loadUserPlaylists();
  }, [currentUser]);

  // Character auto-change timer (4s idle trigger)
  useEffect(() => {
    if (!currentUser) return;
    const timer = setTimeout(() => {
      setCharacter((prev) => {
        if (prev === 'mii') return 'girl';
        if (prev === 'girl') return 'animal';
        if (prev === 'animal') return 'cat';
        return 'mii';
      });
      const randomQuote = idleSwapQuotes[Math.floor(Math.random() * idleSwapQuotes.length)];
      speak(randomQuote);
      setLastInteraction(Date.now());
    }, 4000);

    return () => clearTimeout(timer);
  }, [lastInteraction, currentUser]);

  // Reset console beating transforms when music pauses or resets
  const resetPulsingStyles = () => {
    const mii = document.getElementById('mii-avatar');
    if (mii) mii.style.transform = 'none';

    const recordPlayer = document.querySelector('.record-player-container');
    if (recordPlayer) recordPlayer.style.transform = 'none';

    const consoleDev = document.getElementById('game-console');
    if (consoleDev) {
      consoleDev.style.transform = 'none';
      consoleDev.style.boxShadow = `inset 0 4px 0 rgba(255, 255, 255, 0.5), 0 12px 0 var(--shadow-color), 0 24px 35px rgba(0, 0, 0, 0.3)`;
    }
  };

  // Live Canvas render loop (Zero React render overhead during playback)
  useEffect(() => {
    if (isPlaying && analyserRef.current) {
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const renderVisualizer = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        // Render Canvas Bars
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          const barWidth = (canvas.width / bufferLength) * 1.4;
          const barGap = 3;
          
          for (let i = 0; i < bufferLength; i++) {
            const val = dataArray[i];
            const barHeight = (val / 255) * canvas.height;
            ctx.fillStyle = activeThemeRef.current.ledColor;
            ctx.beginPath();
            ctx.roundRect(i * (barWidth + barGap), canvas.height - barHeight, barWidth, barHeight, 3);
            ctx.fill();
          }
        }

        // Direct DOM modulation for scale/glow pulses on beat
        const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
        
        const mii = document.getElementById('mii-avatar');
        if (mii) {
          mii.style.transform = `scale(${1 + (avg / 255) * 0.08})`;
        }

        const recordPlayer = document.querySelector('.record-player-container');
        if (recordPlayer) {
          recordPlayer.style.transform = `scale(${1 + (avg / 255) * 0.05})`;
        }

        const consoleDev = document.getElementById('game-console');
        if (consoleDev) {
          consoleDev.style.transform = `translateY(-8px) scale(${1 + (avg / 255) * 0.02})`;
          consoleDev.style.boxShadow = `inset 0 4px 0 rgba(255, 255, 255, 0.5), 0 12px 0 var(--shadow-color), 0 24px 35px rgba(0, 0, 0, 0.45), 0 0 ${24 + (avg / 255) * 50}px ${activeThemeRef.current.ledColor}cc`;
        }

        animationFrameIdRef.current = requestAnimationFrame(renderVisualizer);
      };
      
      renderVisualizer();
    } else {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      resetPulsingStyles();

      // Clear canvas visualizer
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isPlaying]);


  // Volume slider effect
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    initAudioContext();
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      setAmbientParticles([]);
    } else {
      // Ensure we have the correct track URL loaded
      if (playlist.length > 0) {
        const activeIndex = currentTrackIndex >= 0 ? currentTrackIndex : 0;
        const currentTrack = playlist[activeIndex];
        
        // If the audio source is empty, invalid, or doesn't match the current track's URL, load it
        if (!audioRef.current.src || audioRef.current.src === '' || audioRef.current.src === window.location.href || audioRef.current.src !== currentTrack.url) {
          audioRef.current.src = currentTrack.url;
          audioRef.current.load();
          if (currentTrackIndex < 0) {
            setCurrentTrackIndex(0);
          }
        }
      }

      audioRef.current.play().then(() => {
        setIsPlaying(true);
        // Trigger star rain and show feedback speech when starting playback
        if (playlist.length > 0) {
          const activeIndex = currentTrackIndex >= 0 ? currentTrackIndex : 0;
          triggerStarRain();
          speak(`Playing: ${playlist[activeIndex].name}. Enjoy the music!`);
        }
      }).catch(err => {
        console.error("Audio playback error:", err);
        // Fallback: retry loading the track URL directly if it fails
        if (playlist.length > 0) {
          const activeIndex = currentTrackIndex >= 0 ? currentTrackIndex : 0;
          const currentTrack = playlist[activeIndex];
          audioRef.current.src = currentTrack.url;
          audioRef.current.load();
          audioRef.current.play().then(() => {
            setIsPlaying(true);
            triggerStarRain();
          }).catch(e => {
            console.error("Retry audio playback error:", e);
            speak("Oops! I couldn't play that file. Please make sure it's a valid audio track!");
          });
        } else {
          speak("Oops! I couldn't play that file. Please make sure it's a valid audio track!");
        }
      });
    }
  };

  // Click/tap interaction
  const handleConsoleClick = (e) => {
    setLastInteraction(getNow()); // Reset inactivity timer

    // Avoid triggering if clicking interactive elements
    if (
      e.target.tagName === 'INPUT' || 
      e.target.closest('.vol-track') ||
      e.target.closest('.upload-container') ||
      e.target.closest('.agreement-container') ||
      e.target.closest('.game-btn') ||
      e.target.closest('.theme-card') ||
      e.target.closest('.char-card') ||
      e.target.closest('.ds-tab') ||
      e.target.closest('.ds-round-btn') ||
      e.target.closest('.d-pad')
    ) {
      return;
    }

    playRetroSound('tap');

    const x = e.pageX;
    const y = e.pageY;
    const clickId = getNow() + getRandom();

    setRipples((prev) => [...prev, { id: clickId, x, y }]);
    setSparks((prev) => [...prev, { id: clickId, x, y }]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== clickId));
      setSparks((prev) => prev.filter((s) => s.id !== clickId));
    }, 450);

    // Instantly set expression with zero lag
    const newExpression = getRandom() > 0.45 ? 'happy' : 'surprised';
    setFacialExpression(newExpression);

    if (expressionTimeoutRef.current) clearTimeout(expressionTimeoutRef.current);
    expressionTimeoutRef.current = setTimeout(() => {
      setFacialExpression('');
    }, 600);

    // Instant quote speech bubble response
    if (isPlaying) {
      const randomTapQuote = getRandomItem(tapQuotes);
      speak(randomTapQuote);
    }
  };

  // Auth Submit Handler
  const handleAuthSubmit = () => {
    if (!authUsername.trim() || !authPassword.trim()) {
      speak("Hey! Please enter both a username and password.");
      playRetroSound('b');
      return;
    }
    
    // Get accounts from local storage
    let accounts;
    try {
      const stored = localStorage.getItem('tomodachi_rhythm_accounts');
      accounts = stored ? JSON.parse(stored) : [];
    } catch {
      accounts = [];
    }
    
    const usernameLower = authUsername.trim().toLowerCase();
    
    if (isRegisterMode) {
      const userExists = accounts.some(acc => acc.username.toLowerCase() === usernameLower);
      if (userExists) {
        speak("Oh no! That username is already taken. Try another!");
        playRetroSound('b');
      } else {
        const newUser = { username: authUsername.trim(), password: authPassword };
        accounts.push(newUser);
        localStorage.setItem('tomodachi_rhythm_accounts', JSON.stringify(accounts));
        localStorage.setItem('tomodachi_rhythm_session', JSON.stringify(newUser));
        setCurrentUser(newUser);
        setAuthUsername('');
        setAuthPassword('');
        playRetroSound('x');
      }
    } else {
      const user = accounts.find(acc => acc.username.toLowerCase() === usernameLower && acc.password === authPassword);
      if (user) {
        localStorage.setItem('tomodachi_rhythm_session', JSON.stringify(user));
        setCurrentUser(user);
        setAuthUsername('');
        setAuthPassword('');
        playRetroSound('x');
      } else {
        speak("Hmm, that username or password didn't match. Try again!");
        playRetroSound('b');
      }
    }
  };

  // Auth Logout Handler
  const handleLogout = () => {
    playRetroSound('b');
    
    // Revoke all urls in playlist
    playlist.forEach(track => {
      if (track.url) URL.revokeObjectURL(track.url);
    });
    
    setPlaylist([]);
    setCurrentTrackIndex(-1);
    setIsPlaying(false);
    setAmbientParticles([]);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    
    localStorage.removeItem('tomodachi_rhythm_session');
    setCurrentUser(null);
    setIsPlayerPanel(false);
    setAgreementChecked(false);
    setCurrentTime(0);
    setDuration(0);
    setActiveTab('upload');
  };

  // File selection
  const triggerFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const triggerAddFileInput = () => {
    if (addPlaylistInputRef.current) addPlaylistInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handlePlaylistSwitch = async (playlistId) => {
    // Revoke current URLs to avoid memory leaks
    playlist.forEach(t => {
      if (t.url) URL.revokeObjectURL(t.url);
    });
    
    // Stop audio playback
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    setIsPlaying(false);
    setAmbientParticles([]);
    setCurrentTime(0);
    setDuration(0);
    
    setCurrentPlaylistId(playlistId);
    
    const selectedPlaylist = playlistsList.find(pl => pl.id === playlistId);
    const playlistName = selectedPlaylist ? selectedPlaylist.name : "Playlist";
    
    try {
      const storedTracks = await loadTracksFromDB(playlistId);
      if (storedTracks && storedTracks.length > 0) {
        const tracksWithUrls = storedTracks.map(t => ({
          id: t.id,
          name: t.name,
          file: t.file,
          url: URL.createObjectURL(t.file)
        }));
        setPlaylist(tracksWithUrls);
        setCurrentTrackIndex(0);
        setIsPlayerPanel(true);
        setActiveTab('deck');
        
        // Prime the audio player with the first track of the new playlist
        if (audioRef.current && tracksWithUrls[0]) {
          audioRef.current.src = tracksWithUrls[0].url;
          audioRef.current.load();
        }
        
        speak(`Switched to playlist "${playlistName}". Ready to play!`);
      } else {
        setPlaylist([]);
        setCurrentTrackIndex(-1);
        setIsPlayerPanel(false);
        setActiveTab('upload');
        speak(`Playlist "${playlistName}" is empty. Upload some files!`);
      }
    } catch (err) {
      console.error("Failed to load tracks for playlist switch:", err);
      setPlaylist([]);
      setCurrentTrackIndex(-1);
      setIsPlayerPanel(false);
      setActiveTab('upload');
    }
  };

  const createNewPlaylist = async () => {
    const plName = prompt("Enter a name for your new playlist:");
    if (!plName || !plName.trim()) return;
    
    const newPl = {
      id: generateRandomId('pl'),
      name: plName.trim(),
      username: currentUser.username
    };
    
    try {
      await savePlaylistToDB(newPl);
      setPlaylistsList(prev => [...prev, newPl]);
      playRetroSound('x');
      
      // Auto-switch to the new empty playlist
      await handlePlaylistSwitch(newPl.id);
    } catch (err) {
      console.error("Failed to create new playlist:", err);
      speak("Oops! I couldn't create that playlist. Try again!");
    }
  };

  const deleteCurrentPlaylist = async () => {
    if (playlistsList.length <= 1) {
      speak("You must keep at least one playlist on your island!");
      playRetroSound('b');
      return;
    }
    
    const currentPl = playlistsList.find(pl => pl.id === currentPlaylistId);
    const plName = currentPl ? currentPl.name : "this playlist";
    
    const confirmDelete = confirm(`Are you sure you want to delete "${plName}" and all of its tracks?`);
    if (!confirmDelete) return;
    
    try {
      await deletePlaylistFromDB(currentPlaylistId);
      playRetroSound('b');
      
      const updatedList = playlistsList.filter(pl => pl.id !== currentPlaylistId);
      setPlaylistsList(updatedList);
      
      // Switch to the first remaining playlist
      const nextPl = updatedList[0];
      await handlePlaylistSwitch(nextPl.id);
    } catch (err) {
      console.error("Failed to delete playlist:", err);
      speak("Oops! I couldn't delete this playlist.");
    }
  };

  const handleAddMoreFiles = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const audioFiles = Array.from(e.target.files).filter(file => file.type.startsWith('audio/'));
      if (audioFiles.length === 0) {
        speak("Oh no! That doesn't look like audio. Try MP3 or WAV files!");
        return;
      }
      
      const newTracks = audioFiles.map(file => ({
        id: Date.now() + Math.random(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        file: file,
        url: URL.createObjectURL(file)
      }));
      
      // Save to IndexedDB
      if (currentUser && currentPlaylistId) {
        for (const track of newTracks) {
          try {
            await saveTrackToDB({
              id: track.id,
              playlistId: currentPlaylistId,
              name: track.name,
              file: track.file
            });
          } catch (err) {
            console.error("Failed to save track to DB:", err);
          }
        }
      }
      
      setPlaylist(prev => {
        const updated = [...prev, ...newTracks];
        if (currentTrackIndex === -1 && updated.length > 0) {
          // Play the first new track if nothing was active
          setTimeout(() => playTrackInList(updated, prev.length), 100);
        }
        return updated;
      });
      
      speak(`Added and saved ${newTracks.length} song(s) to your queue!`);
    }
  };

  const handleFiles = async (files) => {
    const audioFiles = Array.from(files).filter(file => file.type.startsWith('audio/'));
    if (audioFiles.length === 0) {
      speak("Oh no! Those don't look like audio files. Try MP3 or WAV!");
      return;
    }
    
    // Revoke any existing playlist item URLs
    playlist.forEach(t => URL.revokeObjectURL(t.url));
    
    const newTracks = audioFiles.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name.replace(/\.[^/.]+$/, ""),
      file: file,
      url: URL.createObjectURL(file)
    }));
    
    // Save to IndexedDB
    if (currentUser && currentPlaylistId) {
      for (const track of newTracks) {
        try {
          await saveTrackToDB({
            id: track.id,
            playlistId: currentPlaylistId,
            name: track.name,
            file: track.file
          });
        } catch (err) {
          console.error("Failed to save track to DB:", err);
        }
      }
    }
    
    setPlaylist(newTracks);
    setCurrentTrackIndex(0);
    speak(`Awesome! ${newTracks.length} song(s) loaded and saved. Check the agreement box to start!`);
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Play a specific track in a given list to avoid async state stale references
  const playTrackInList = (list, index) => {
    if (index < 0 || index >= list.length) return;
    setCurrentTrackIndex(index);
    const track = list[index];
    
    const randomColor = getRandomCdLabelColor();
    setLabelColor(randomColor);
    
    initAudioContext();
    triggerStarRain();
    
    if (audioRef.current) {
      audioRef.current.src = track.url;
      audioRef.current.load();
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          speak(`Now playing: ${track.name}. Enjoy the island vibes!`);
        })
        .catch(err => {
          console.error("Audio playback error:", err);
          speak(`Oops! I couldn't play "${track.name}". Skipping to next!`);
          setTimeout(() => {
            const nextIndex = (index + 1) % list.length;
            playTrackInList(list, nextIndex);
          }, 1500);
        });
    }
  };

  const playTrack = (index) => {
    playTrackInList(playlist, index);
  };

  const playNextTrack = () => {
    if (playlist.length === 0) return;
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    playTrack(nextIndex);
  };

  const playPrevTrack = () => {
    if (playlist.length === 0) return;
    const prevIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    playTrack(prevIndex);
  };

  const deleteTrack = async (indexToDelete, e) => {
    e.stopPropagation();
    const trackToClose = playlist[indexToDelete];
    if (trackToClose) {
      if (trackToClose.url) URL.revokeObjectURL(trackToClose.url);
      
      // Delete from DB
      try {
        await deleteTrackFromDB(trackToClose.id);
      } catch (err) {
        console.error("Failed to delete track from DB:", err);
      }
    }
    
    const updated = playlist.filter((_, idx) => idx !== indexToDelete);
    if (updated.length === 0) {
      handleReset();
      return;
    }
    
    setPlaylist(updated);
    
    if (currentTrackIndex === indexToDelete) {
      const nextIndex = indexToDelete % updated.length;
      playTrackInList(updated, nextIndex);
    } else if (currentTrackIndex > indexToDelete) {
      setCurrentTrackIndex(prev => prev - 1);
    }
  };

  // Enter console deck with playlist
  const handleStart = () => {
    if (playlist.length === 0) return;
    initAudioContext();
    setIsPlayerPanel(true);
    setActiveTab('deck');
    playTrack(0);
  };

  // Load another song reset / Clear Playlist
  const handleReset = async () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    
    // Clear from DB
    if (currentPlaylistId) {
      try {
        await clearPlaylistTracksFromDB(currentPlaylistId);
      } catch (err) {
        console.error("Failed to clear tracks from DB:", err);
      }
    }
    
    // Revoke all URLs
    playlist.forEach(t => URL.revokeObjectURL(t.url));
    
    setIsPlaying(false);
    setAmbientParticles([]);
    setPlaylist([]);
    setCurrentTrackIndex(-1);
    setAgreementChecked(false);
    setIsPlayerPanel(false);
    setCurrentTime(0);
    setDuration(0);
    setActiveTab('upload');

    speak("Cleared current playlist! Select more tracks!");
  };

  // Time format
  const formatTime = (secs) => {
    if (isNaN(secs) || secs === Infinity) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  // Physical slider volume click sync
  const handlePhysicalVolClick = (e) => {
    if (!physicalVolTrackRef.current) return;
    const rect = physicalVolTrackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const constrainedX = Math.min(Math.max(clickX - 6, 0), 28);
    const newVolume = constrainedX / 28;
    setVolume(newVolume);
  };

  // Tab selector click
  const selectTab = (tabName) => {
    initAudioContext();
    playRetroSound('dpad');
    setActiveTab(tabName);
  };

  const selectCharacter = (charName) => {
    initAudioContext();
    if (charName === 'mii') playRetroSound('a');
    else if (charName === 'girl') playRetroSound('x');
    else playRetroSound('y');
    setCharacter(charName);
  };

  const selectTheme = useCallback((themeName) => {
    initAudioContext();
    playRetroSound('a');
    setCurrentTheme(themeName);
  }, [initAudioContext, playRetroSound]);

  // Keyboard controls for Arrow keys (characters) and X/Y/A/B keys (themes)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore key events if typing in form fields
      if (
        document.activeElement.tagName === 'INPUT' || 
        document.activeElement.tagName === 'TEXTAREA' ||
        document.activeElement.isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const charsList = ['mii', 'girl', 'animal', 'cat'];
      const currentIndex = charsList.indexOf(character);

      // Character Switch Triggers (Arrow keys)
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        playRetroSound('dpad');
        const nextIndex = (currentIndex + 1) % charsList.length;
        const nextChar = charsList[nextIndex];
        setCharacter(nextChar);
        speak(`Switched character to ${nextChar === 'mii' ? 'Island Host' : nextChar === 'girl' ? 'Tomodachi Girl' : nextChar === 'animal' ? 'Villager' : 'Cozy Cat'}!`);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        playRetroSound('dpad');
        const nextIndex = (currentIndex - 1 + charsList.length) % charsList.length;
        const nextChar = charsList[nextIndex];
        setCharacter(nextChar);
        speak(`Switched character to ${nextChar === 'mii' ? 'Island Host' : nextChar === 'girl' ? 'Tomodachi Girl' : nextChar === 'animal' ? 'Villager' : 'Cozy Cat'}!`);
      }

      // Theme Switch Triggers (X, Y, A, B keys)
      if (key === 'x') {
        e.preventDefault();
        selectTheme('dreamy');
        speak("Theme changed to Dreamy Pink!");
      } else if (key === 'y') {
        e.preventDefault();
        selectTheme('neon');
        speak("Theme changed to Neon Ocean!");
      } else if (key === 'a') {
        e.preventDefault();
        selectTheme('sunbeam');
        speak("Theme changed to Sunbeam Gold!");
      } else if (key === 'b') {
        e.preventDefault();
        selectTheme('mystic');
        speak("Theme changed to Mystic Lavender!");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [character, currentUser, playRetroSound, selectTheme]);

  const handleDpadClick = (e) => {
    // Get click position relative to D-pad button (48px x 48px)
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const charsList = ['mii', 'girl', 'animal', 'cat'];
    const currentIndex = charsList.indexOf(character);
    let nextIndex;

    // Determine direction based on relative position to center (24, 24)
    if (Math.abs(x - 24) > Math.abs(y - 24)) {
      // Horizontal action
      if (x < 24) {
        playRetroSound('dpad');
        nextIndex = (currentIndex - 1 + charsList.length) % charsList.length;
      } else {
        playRetroSound('dpad');
        nextIndex = (currentIndex + 1) % charsList.length;
      }
    } else {
      // Vertical action
      if (y < 24) {
        playRetroSound('dpad');
        nextIndex = (currentIndex - 1 + charsList.length) % charsList.length;
      } else {
        playRetroSound('dpad');
        nextIndex = (currentIndex + 1) % charsList.length;
      }
    }

    const nextChar = charsList[nextIndex];
    setCharacter(nextChar);
    speak(`Switched character to ${nextChar === 'mii' ? 'Island Host' : nextChar === 'girl' ? 'Tomodachi Girl' : nextChar === 'animal' ? 'Villager' : 'Cozy Cat'}!`);
  };

  const activeTheme = themes[currentTheme];

  return (
    <div 
      className={`app-container ${activeTheme.class}`} 
      onClick={handleConsoleClick}
    >
      {/* Ambient Rising Bubble Particles in Background */}
      {ambientParticles.map((p) => (
        <div
          key={p.id}
          className="ambient-particle"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDuration: p.duration
          }}
        />
      ))}

      {/* Rainy Falling Stars Effect */}
      {starParticles.map((star) => (
        <div
          key={star.id}
          className="rainy-star"
          style={{
            left: star.left,
            animationDelay: star.delay,
            animationDuration: star.duration,
            width: star.size,
            height: star.size,
            backgroundColor: star.color
          }}
        />
      ))}

      {/* Dynamic Sparkles and Ripples */}
      {ripples.map((ripple) => (
        <div
          key={ripple.id}
          className="click-ripple"
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}
      {sparks.map((spark) => (
        <div
          key={spark.id}
          className="hit-spark"
          style={{ left: spark.x, top: spark.y }}
        />
      ))}

      {/* Main Game Console Device (Premium 3DS Styling) */}
      <main 
        className="console-device" 
        id="game-console"
        onMouseDown={() => setLastInteraction(Date.now())} // Keep activity timer reset
        style={{
          '--console-gradient': activeTheme.gradient,
          '--led-color': activeTheme.ledColor,
          '--hinge-color': activeTheme.hingeColor,
          '--vol-track-color': activeTheme.volTrackColor,
          '--visualizer-color': activeTheme.visualizer,
        }}
      >
        <div className="console-hinge left"></div>
        <div className="console-hinge right"></div>

        {/* TOP SCREEN: Stage Mode */}
        <section className="screen-wrapper top">
          <div className="speaker speaker-left">
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
          </div>

          <div className="screen top-screen" id="top-screen">
            <div className="screen-glare"></div>
            <header className="screen-header">
              <span>STAGE MODE{currentUser ? ` | ${currentUser.username.toUpperCase()}` : ''}</span>
            </header>

            {/* Resident Host + Speech Bubble */}
            <div className="mii-container">
              <div className="mii-avatar-wrapper">
                <div 
                  className={`mii-avatar ${facialExpression} ${isTalking ? 'talking' : ''} character-${character}`} 
                  id="mii-avatar"
                >
                  {character === 'animal' && (
                    <div className="animal-ears">
                      <div className="ear left"></div>
                      <div className="ear right"></div>
                    </div>
                  )}
                  {character === 'girl' && (
                    <div className="girl-ponytail"></div>
                  )}
                  {character === 'cat' && (
                    <>
                      <div className="cat-ears">
                        <div className="ear left"></div>
                        <div className="ear right"></div>
                      </div>
                      <div className="cat-whiskers">
                        <div className="whisker left-1"></div>
                        <div className="whisker left-2"></div>
                        <div className="whisker right-1"></div>
                        <div className="whisker right-2"></div>
                      </div>
                    </>
                  )}

                  {character !== 'cat' && <div className="mii-hair"></div>}
                  <div className="mii-face">
                    <div className="eyes">
                      <div className="eye left"></div>
                      <div className="eye right"></div>
                    </div>
                    <div className="blush">
                      <div className="cheek left"></div>
                      <div className="cheek right"></div>
                    </div>
                    <div className={`mii-nose ${character === 'animal' ? 'animal-nose' : ''}`}></div>
                    <div className="mouth"></div>
                  </div>
                </div>
              </div>
              <div className="speech-bubble" id="speech-bubble">
                {speechText}
              </div>
            </div>

            {/* Stage Visualizer */}
            <div className="stage-visual">
              {/* Live High-performance Canvas visualizer */}
              <canvas ref={canvasRef} className="frequency-canvas" width="220" height="70"></canvas>

              <svg
                className={`note-icon note-animation-1 ${isPlaying ? '' : 'hidden'}`}
                id="float-note-1"
                viewBox="0 0 24 24"
                style={{ fill: activeTheme.ledColor }}
              >
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
              <svg
                className={`note-icon note-animation-2 ${isPlaying ? '' : 'hidden'}`}
                id="float-note-2"
                viewBox="0 0 24 24"
                style={{ fill: activeTheme.ledColor }}
              >
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>

              <div className="record-player-wrapper">
                <div className="record-player-container">
                  <div className={`vinyl-record ${isPlaying ? 'spinning' : ''}`} id="vinyl-record">
                    <div className="vinyl-grooves"></div>
                    <div
                      className="record-label"
                      id="record-label"
                      style={{ backgroundColor: labelColor }}
                    ></div>
                  </div>
                  <div className={`tone-arm ${isPlaying ? 'active' : ''}`} id="tone-arm">
                    <div className="arm-base"></div>
                    <div className="arm-shaft"></div>
                    <div className="arm-head"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="speaker speaker-right">
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
            <div className="dot"></div><div className="dot"></div><div className="dot"></div>
          </div>
        </section>

        {/* MIDDLE CONSOLE SEPARATOR */}
        <div className="console-separator">
          <div className="volume-slider-physical" id="physical-vol-slider-container">
            <div className="vol-label">VOL</div>
            <div
              className="vol-track"
              ref={physicalVolTrackRef}
              onClick={handlePhysicalVolClick}
            >
              <div
                className="vol-handle"
                id="physical-vol-handle"
                style={{ left: `${Math.round(volume * 28)}px` }}
              ></div>
            </div>
          </div>
        </div>

        {/* BOTTOM SCREEN: Touch Controls Tabbed Deck */}
        <section className="screen-wrapper bottom">
          <div className="screen bottom-screen" id="bottom-screen">
            <div className="screen-glare"></div>
            <header className="screen-header">
              {currentUser ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '0 6px' }}>
                  <span>TOUCH CONTROL</span>
                  <button 
                    onClick={handleLogout}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      color: '#ef4444', 
                      fontSize: '9px', 
                      fontWeight: 'bold', 
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      letterSpacing: 'normal'
                    }}
                  >
                    LOGOUT
                  </button>
                </div>
              ) : (
                <span>ISLAND SIGN IN</span>
              )}
            </header>

            <div className="touch-content">
              {!currentUser ? (
                <div className="auth-panel">
                  <div className="auth-title">
                    {isRegisterMode ? 'CREATE ACCOUNT' : 'ISLAND LOGIN'}
                  </div>
                  <div className="auth-form">
                    <div className="auth-input-group">
                      <span className="auth-label">USER:</span>
                      <input
                        type="text"
                        className="auth-input"
                        placeholder="Username"
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        maxLength={15}
                      />
                    </div>
                    <div className="auth-input-group">
                      <span className="auth-label">PASS:</span>
                      <input
                        type="password"
                        className="auth-input"
                        placeholder="Password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                      />
                    </div>
                    <div className="auth-actions">
                      <button
                        className="game-btn auth-btn"
                        onClick={handleAuthSubmit}
                        style={{ background: activeTheme.primaryBtn }}
                      >
                        {isRegisterMode ? 'Register' : 'Login'}
                      </button>
                    </div>
                    <button
                      className="auth-toggle-btn"
                      onClick={() => {
                        playRetroSound('dpad');
                        setIsRegisterMode(!isRegisterMode);
                        speak(isRegisterMode ? "Sign in to access your playlist!" : "Register a new account. Just choose a username and password!");
                      }}
                    >
                      {isRegisterMode ? 'Already have an account? Sign In' : 'New to the island? Create Account'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="tab-scroll-content">
                    {/* UPLOAD TAB */}
                    {activeTab === 'upload' && !isPlayerPanel && (
                      <div className="panel" id="agreement-panel">
                        {/* Playlist Select Bar */}
                        <div className="playlist-select-bar">
                          <span className="playlist-select-label">PLAYLIST:</span>
                          <select
                            className="playlist-select-dropdown"
                            value={currentPlaylistId}
                            onChange={(e) => handlePlaylistSwitch(e.target.value)}
                          >
                            {playlistsList.map(pl => (
                              <option key={pl.id} value={pl.id}>{pl.name}</option>
                            ))}
                          </select>
                          <button className="playlist-action-btn" onClick={createNewPlaylist}>
                            + New
                          </button>
                          <button className="playlist-action-btn delete" onClick={deleteCurrentPlaylist}>
                            Del
                          </button>
                        </div>

                        <div
                          className="upload-container"
                          id="upload-target"
                          onClick={triggerFileInput}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                        >
                          <div className="upload-graphic" style={{ backgroundColor: activeTheme.ledColor }}></div>
                          <span className="upload-text">
                            {playlist.length > 0 ? `${playlist.length} Song(s) Selected!` : 'Click or Drag Music Here'}
                          </span>
                          <input
                            type="file"
                            id="audio-input"
                            accept="audio/*"
                            multiple
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                          />
                          {playlist.length > 0 && (
                            <div className="file-name-display">
                              {playlist.map(t => t.name).join(', ')}
                            </div>
                          )}
                        </div>

                        <label className="agreement-container">
                          <input
                            type="checkbox"
                            id="agreement-check"
                            className="agreement-checkbox"
                            checked={agreementChecked}
                            onChange={(e) => setAgreementChecked(e.target.checked)}
                          />
                          <div className="checkbox-custom" style={{ '--btn-primary': activeTheme.ledColor }}></div>
                          <span className="agreement-text">
                            I certify that I own these music files, or have permission to play them on my island.
                          </span>
                        </label>

                        <button
                          className="game-btn"
                          id="start-btn"
                          onClick={handleStart}
                          disabled={playlist.length === 0 || !agreementChecked}
                          style={{
                            background: activeTheme.primaryBtn,
                            opacity: (playlist.length === 0 || !agreementChecked) ? 0.6 : 1
                          }}
                        >
                          Let's Play!
                        </button>
                      </div>
                    )}

                    {/* DECK/QUEUE TAB */}
                    {activeTab === 'deck' && isPlayerPanel && (
                      <div className="playlist-tab-content">
                        {/* Playlist Select Bar */}
                        <div className="playlist-select-bar">
                          <span className="playlist-select-label">PLAYLIST:</span>
                          <select
                            className="playlist-select-dropdown"
                            value={currentPlaylistId}
                            onChange={(e) => handlePlaylistSwitch(e.target.value)}
                          >
                            {playlistsList.map(pl => (
                              <option key={pl.id} value={pl.id}>{pl.name}</option>
                            ))}
                          </select>
                          <button className="playlist-action-btn" onClick={createNewPlaylist}>
                            + New
                          </button>
                          <button className="playlist-action-btn delete" onClick={deleteCurrentPlaylist}>
                            Del
                          </button>
                        </div>

                        {/* Playlist Queue Section */}
                        <div className="playlist-section">
                          <div className="playlist-header">
                            <span className="playlist-title">PLAYLIST QUEUE</span>
                            <span className="playlist-title" style={{ opacity: 0.7 }}>
                              {playlist.length} track(s)
                            </span>
                          </div>

                          <div className="playlist-queue">
                            {playlist.map((track, idx) => (
                              <div
                                key={track.id}
                                className={`playlist-item ${currentTrackIndex === idx ? 'active' : ''}`}
                                onClick={() => playTrack(idx)}
                              >
                                <span className="playlist-item-name">
                                  {idx + 1}. {track.name}
                                </span>
                                <button
                                  className="playlist-item-remove"
                                  onClick={(e) => deleteTrack(idx, e)}
                                  title="Remove from playlist"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="playlist-footer-actions">
                            <button className="playlist-action-link" onClick={triggerAddFileInput}>
                              + Add Songs
                            </button>
                            <input
                              type="file"
                              id="playlist-add-input"
                              accept="audio/*"
                              multiple
                              ref={addPlaylistInputRef}
                              onChange={handleAddMoreFiles}
                              className="file-input-hidden"
                            />
                            <button className="playlist-action-link danger" onClick={handleReset}>
                              Clear Playlist
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* HOST TAB */}
                    {activeTab === 'host' && (
                      <div className="char-panel">
                        <div className="char-options">
                          <div 
                            className={`char-card ${character === 'mii' ? 'active' : ''}`}
                            onClick={() => selectCharacter('mii')}
                            style={{ '--led-color': activeTheme.ledColor }}
                          >
                            <div className="char-card-left">
                              <div className="char-mini-avatar-wrapper">
                                <div className="char-mini-avatar mii">
                                  <div className="mini-hair"></div>
                                  <div className="mini-face">
                                    <div className="mini-eyes">
                                      <div className="mini-eye"></div>
                                      <div className="mini-eye"></div>
                                    </div>
                                    <div className="mini-mouth"></div>
                                  </div>
                                </div>
                              </div>
                              <div className="char-info">
                                <span className="char-name">Island Host</span>
                                <span className="char-desc">The vintage Tomodachi Life Mii.</span>
                              </div>
                            </div>
                            {character === 'mii' && <span className="theme-check">✓</span>}
                          </div>

                          <div 
                            className={`char-card ${character === 'girl' ? 'active' : ''}`}
                            onClick={() => selectCharacter('girl')}
                            style={{ '--led-color': activeTheme.ledColor }}
                          >
                            <div className="char-card-left">
                              <div className="char-mini-avatar-wrapper">
                                <div className="mini-girl-bow"></div>
                                <div className="mini-girl-ponytail"></div>
                                <div className="char-mini-avatar girl">
                                  <div className="mini-hair"></div>
                                  <div className="mini-face">
                                    <div className="mini-eyes">
                                      <div className="mini-eye"></div>
                                      <div className="mini-eye"></div>
                                    </div>
                                    <div className="mini-blush">
                                      <div className="mini-cheek"></div>
                                      <div className="mini-cheek"></div>
                                    </div>
                                    <div className="mini-mouth"></div>
                                  </div>
                                </div>
                              </div>
                              <div className="char-info">
                                <span className="char-name">Tomodachi Girl</span>
                                <span className="char-desc">Cute pink bow with side ponytail hair.</span>
                              </div>
                            </div>
                            {character === 'girl' && <span className="theme-check">✓</span>}
                          </div>

                          <div 
                            className={`char-card ${character === 'animal' ? 'active' : ''}`}
                            onClick={() => selectCharacter('animal')}
                            style={{ '--led-color': activeTheme.ledColor }}
                          >
                            <div className="char-card-left">
                              <div className="char-mini-avatar-wrapper">
                                <div className="mini-animal-ears">
                                  <div className="mini-ear left"></div>
                                  <div className="mini-ear right"></div>
                                </div>
                                <div className="char-mini-avatar animal">
                                  <div className="mini-face">
                                    <div className="mini-eyes">
                                      <div className="mini-eye"></div>
                                      <div className="mini-eye"></div>
                                    </div>
                                    <div className="mini-nose"></div>
                                    <div className="mini-mouth"></div>
                                  </div>
                                </div>
                              </div>
                              <div className="char-info">
                                <span className="char-name">Villager (AC)</span>
                                <span className="char-desc">Cute round animal ears and triangle nose.</span>
                              </div>
                            </div>
                            {character === 'animal' && <span className="theme-check">✓</span>}
                          </div>

                          <div 
                            className={`char-card ${character === 'cat' ? 'active' : ''}`}
                            onClick={() => selectCharacter('cat')}
                            style={{ '--led-color': activeTheme.ledColor }}
                          >
                            <div className="char-card-left">
                              <div className="char-mini-avatar-wrapper">
                                <div className="mini-cat-ears">
                                  <div className="mini-ear left"></div>
                                  <div className="mini-ear right"></div>
                                </div>
                                <div className="char-mini-avatar cat">
                                  <div className="mini-face">
                                    <div className="mini-eyes">
                                      <div className="mini-eye"></div>
                                      <div className="mini-eye"></div>
                                    </div>
                                    <div className="mini-cat-whiskers">
                                      <div className="mini-whisker left-1"></div>
                                      <div className="mini-whisker right-1"></div>
                                    </div>
                                    <div className="mini-mouth-cat"></div>
                                  </div>
                                </div>
                              </div>
                              <div className="char-info">
                                <span className="char-name">Cozy Cat (Rover)</span>
                                <span className="char-desc">Cute triangle cat ears and whiskers.</span>
                              </div>
                            </div>
                            {character === 'cat' && <span className="theme-check">✓</span>}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SKIN TAB */}
                    {activeTab === 'skin' && (
                      <div className="theme-panel">
                        <div className="theme-options">
                          {Object.keys(themes).map((tKey) => (
                            <div 
                              key={tKey}
                              className={`theme-card ${currentTheme === tKey ? 'active' : ''}`}
                              onClick={() => selectTheme(tKey)}
                            >
                              <div className="theme-card-left">
                                <div 
                                  className="theme-color-dot" 
                                  style={{ background: themes[tKey].btnThemeColor }}
                                ></div>
                                <span className="theme-card-name">{themes[tKey].name}</span>
                              </div>
                              {currentTheme === tKey && <span className="theme-check">✓</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PERSISTENT PLAYER CONTROLS */}
                  {isPlayerPanel && (
                    <div className="persistent-player-controls">
                      {/* Current Track Display */}
                      <div style={{ fontSize: '11px', fontWeight: 'bold', textAlign: 'center', width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--border-color)', marginBottom: '-4px' }}>
                        {playlist[currentTrackIndex] ? playlist[currentTrackIndex].name : 'No Song Playing'}
                      </div>

                      <div className="time-slider-container">
                        <input
                          type="range"
                          className="music-slider"
                          min="0"
                          max={duration ? Math.floor(duration) : 0}
                          value={Math.floor(currentTime)}
                          step="1"
                          onChange={(e) => {
                            const newTime = Number(e.target.value);
                            setCurrentTime(newTime);
                            if (audioRef.current) {
                              audioRef.current.currentTime = newTime;
                            }
                          }}
                          style={{ '--btn-secondary': activeTheme.ledColor }}
                        />
                        <div className="slider-labels">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>

                      <div className="playback-controls-container">
                        <button
                          className="game-btn skip-btn"
                          onClick={playPrevTrack}
                          aria-label="Previous Track"
                          style={{ background: activeTheme.secondaryBtn }}
                        >
                          <div className="prev-icon-css"></div>
                        </button>

                        <button
                          className="game-btn play-pause-btn"
                          onClick={togglePlay}
                          aria-label="Play or Pause"
                          style={{ background: activeTheme.primaryBtn }}
                        >
                          <div className={isPlaying ? 'pause-icon-css' : 'play-icon-css'}></div>
                        </button>

                        <button
                          className="game-btn skip-btn"
                          onClick={playNextTrack}
                          aria-label="Next Track"
                          style={{ background: activeTheme.secondaryBtn }}
                        >
                          <div className="next-icon-css"></div>
                        </button>
                      </div>

                      <div className="volume-row">
                        <div className="volume-icon-css"></div>
                        <input
                          type="range"
                          className="volume-slider"
                          min="0"
                          max="1"
                          step="0.05"
                          value={volume}
                          onChange={(e) => setVolume(parseFloat(e.target.value))}
                          style={{ '--btn-primary': activeTheme.ledColor }}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* DS folder touch tabs */}
            {currentUser && (
              <div className="ds-tabs" style={{ '--led-color': activeTheme.ledColor }}>
                <button 
                  className={`ds-tab ${(!isPlayerPanel && activeTab === 'upload') || (isPlayerPanel && activeTab === 'deck') ? 'active' : ''}`}
                  onClick={() => selectTab(!isPlayerPanel ? 'upload' : 'deck')}
                >
                  {!isPlayerPanel ? 'UPLOAD' : 'QUEUE'}
                </button>
                <button 
                  className={`ds-tab ${activeTab === 'host' ? 'active' : ''}`}
                  onClick={() => selectTab('host')}
                >
                  HOST
                </button>
                <button 
                  className={`ds-tab ${activeTab === 'skin' ? 'active' : ''}`}
                  onClick={() => selectTab('skin')}
                >
                  SKIN
                </button>
              </div>
            )}
          </div>
        </section>

        {/* PHYSICAL CONSOLE DECORATIONS */}
        <footer className="console-buttons">
          <div className="d-pad-wrapper">
            <button 
              className="d-pad" 
              onClick={handleDpadClick} 
              aria-label="Console D-pad character changer"
            >
              <div className="d-pad-center"></div>
            </button>
          </div>

          <div className="status-indicator">
            <div className="led-label">POWER</div>
            <div 
              className={`power-led ${isPlaying ? 'active' : ''}`} 
              id="power-led" 
              aria-label="Power LED Indicator"
              style={{ '--led-color': activeTheme.ledColor }}
            />
          </div>

          <div className="action-buttons-ds">
            <div className="button-container x-btn">
              <button 
                className="ds-round-btn ds-round-btn-x" 
                onClick={() => {
                  selectTheme('dreamy');
                  speak("Theme changed to Dreamy Pink!");
                }}
              >
                X
              </button>
            </div>
            <div className="button-container y-btn">
              <button 
                className="ds-round-btn ds-round-btn-y" 
                onClick={() => {
                  selectTheme('neon');
                  speak("Theme changed to Neon Ocean!");
                }}
              >
                Y
              </button>
            </div>
            <div className="button-container a-btn">
              <button 
                className="ds-round-btn ds-round-btn-a" 
                onClick={() => {
                  selectTheme('sunbeam');
                  speak("Theme changed to Sunbeam Gold!");
                }}
              >
                A
              </button>
            </div>
            <div className="button-container b-btn">
              <button 
                className="ds-round-btn ds-round-btn-b" 
                onClick={() => {
                  selectTheme('mystic');
                  speak("Theme changed to Mystic Lavender!");
                }}
              >
                B
              </button>
            </div>
          </div>
        </footer>
      </main>

      <audio
        ref={audioRef}
        id="audio-player"
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
          }
        }}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onEnded={() => {
          triggerStarRain();
          if (playlist.length > 1) {
            speak("Awesome track! Moving to the next one...");
            playNextTrack();
          } else {
            setIsPlaying(false);
            setAmbientParticles([]);
            speak("The playlist has finished! Add more tracks or hit replay!");
          }
        }}
      />
    </div>
  );
}

export default App;
