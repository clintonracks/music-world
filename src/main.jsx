import { supabase } from './supabase';
import { App as CapacitorApp } from '@capacitor/app';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import musicWorldLogo from '../music-world-icon.png';
import bashdatSplash from './assets/bashdat-splash.jpg';
import notilCLogo from './assets/notil-c-logo.jpg';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { registerPlugin, Capacitor } from '@capacitor/core';
import './styles.css';

const COUNTRY_OPTIONS = ['Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon', 'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Costa Rica', 'Ivory Coast', 'Croatia', 'Cuba', 'Cyprus', 'Czechia', 'Democratic Republic of the Congo', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Republic of the Congo', 'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'];


async function loadShareArtwork(url) {
  if (!url) return null;

  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

function drawShareImageCover(ctx, image, x, y, width, height) {
  if (!image) return;

  const sourceRatio = image.width / image.height;
  const targetRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = image.width;
  let sh = image.height;

  if (sourceRatio > targetRatio) {
    sw = image.height * targetRatio;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / targetRatio;
    sy = (image.height - sh) / 2;
  }

  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

async function createMusicWorldShareImage({
  kind,
  title,
  artist,
  imageUrl
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create the share artwork.');

  const background = ctx.createLinearGradient(0, 0, 1080, 1350);
  background.addColorStop(0, '#242424');
  background.addColorStop(0.55, '#111111');
  background.addColorStop(1, '#080808');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#e50914';
  ctx.fillRect(0, 0, canvas.width, 18);
  ctx.fillRect(72, 110, 110, 10);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('BASHDAT PLAYS', 72, 82);

  ctx.fillStyle = '#bbbbbb';
  ctx.font = 'bold 25px Arial, sans-serif';
  ctx.fillText(
    kind === 'song' ? 'MUSIC SPOTLIGHT' : 'ARTIST SPOTLIGHT',
    72,
    168
  );

  const artwork = await loadShareArtwork(imageUrl);

  if (kind === 'artist') {
    const size = 490;
    const x = (canvas.width - size) / 2;
    const y = 230;

    ctx.save();
    ctx.beginPath();
    ctx.arc(
      canvas.width / 2,
      y + size / 2,
      size / 2,
      0,
      Math.PI * 2
    );
    ctx.clip();

    if (artwork) {
      drawShareImageCover(ctx, artwork, x, y, size, size);
    } else {
      ctx.fillStyle = '#303030';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#e50914';
      ctx.font = 'bold 180px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♫', canvas.width / 2, y + 300);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  } else {
    const size = 570;
    const x = (canvas.width - size) / 2;
    const y = 220;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 35;
    ctx.fillStyle = '#292929';
    ctx.fillRect(x, y, size, size);
    ctx.restore();

    if (artwork) {
      drawShareImageCover(ctx, artwork, x, y, size, size);
    } else {
      ctx.fillStyle = '#e50914';
      ctx.font = 'bold 180px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♫', canvas.width / 2, y + 390);
      ctx.textAlign = 'left';
    }
  }

  const safeTitle = String(title || (kind === 'song' ? 'Untitled Song' : 'Artist'));
  const safeArtist = String(artist || 'Bashdat Plays Artist');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Arial, sans-serif';
  ctx.fillText(
    safeTitle.length > 28 ? `${safeTitle.slice(0, 25)}...` : safeTitle,
    canvas.width / 2,
    850
  );

  if (kind === 'song') {
    ctx.fillStyle = '#cccccc';
    ctx.font = '34px Arial, sans-serif';
    ctx.fillText(
      safeArtist.length > 35 ? `${safeArtist.slice(0, 32)}...` : safeArtist,
      canvas.width / 2,
      910
    );
  }

  const logo = await loadShareArtwork(musicWorldLogo);
  if (logo) {
    ctx.drawImage(logo, 72, 1130, 105, 105);
  } else {
    ctx.fillStyle = '#e50914';
    ctx.fillRect(72, 1130, 105, 105);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial, sans-serif';
    ctx.fillText('MW', 124, 1195);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('NOW ON BASHDAT PLAYS', 205, 1180);

  ctx.fillStyle = '#999999';
  ctx.font = '25px Arial, sans-serif';
  ctx.fillText('Discover music. Discover artists.', 205, 1225);

  ctx.fillStyle = '#e50914';
  ctx.fillRect(72, 1290, 936, 5);

  return canvas.toDataURL('image/png').split(',')[1];
}

async function shareMusicWorldItem({
  kind,
  itemId,
  title,
  artist,
  imageUrl
}) {
  const base64 = await createMusicWorldShareImage({
    kind,
    title,
    artist,
    imageUrl
  });

  const path = `shares/${kind}-${Date.now()}.png`;

  await Filesystem.writeFile({
    path,
    data: base64,
    directory: Directory.Cache,
    recursive: true
  });

  const fileResult = await Filesystem.getUri({
    path,
    directory: Directory.Cache
  });

  const shareTitle = kind === 'song'
    ? `${title || 'Song'} — ${artist || 'Bashdat Plays'}`
    : `${title || 'Artist'} on Bashdat Plays`;

  const shareLink = itemId
    ? `musicworld://${kind}/${encodeURIComponent(itemId)}`
    : '';

  const webShareLink = itemId
    ? `https://bashdatplays.pages.dev/?${kind}=${encodeURIComponent(itemId)}`
    : '';

  const shareText = kind === 'song'
    ? `${title || 'Untitled Song'} by ${artist || 'a Bashdat Plays artist'}\nNOW ON BASHDAT PLAYS${webShareLink ? `\nListen here: ${webShareLink}` : ''}${shareLink ? `\nOpen in app: ${shareLink}` : ''}`
    : `${title || 'Artist'} on Bashdat Plays\nNOW ON BASHDAT PLAYS${webShareLink ? `\nView artist: ${webShareLink}` : ''}${shareLink ? `\nOpen in app: ${shareLink}` : ''}`;

  await Share.share({
    title: shareTitle,
    text: shareText,
    files: [fileResult.uri],
    dialogTitle: 'Share on Bashdat Plays'
  });
}

async function testSupabaseConnection() {
  const { error } = await supabase.auth.getSession();

  if (error) {
    console.error('Supabase connection test failed:', error.message);
    return false;
  }

  console.log('Supabase connection test passed.');
  return true;
}

testSupabaseConnection();


const DeviceMusic = registerPlugin('DeviceMusic');

async function copySelectedFileToCache(uri) {
  if (!uri) {
    throw new Error('No file URI provided.');
  }

  const result = await DeviceMusic.copyFileToCache({ uri });

  if (!result?.path) {
    throw new Error('The selected file could not be prepared for upload.');
  }

  return result;
}	
async function pickBrowserFiles(accept, multiple = false) {
  if (Capacitor.isNativePlatform()) {
    throw new Error('Browser file selection is only available on the web.');
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = multiple;
    input.style.display = 'none';
    document.body.appendChild(input);

    let finished = false;

    const finish = (files) => {
      if (finished) return;
      finished = true;
      input.remove();
      resolve(files);
    };

    input.addEventListener('change', () => {
      finish(Array.from(input.files || []));
    }, { once: true });

    input.addEventListener('cancel', () => {
      finish([]);
    }, { once: true });

    input.click();
  });
}

async function uploadCachedFile(fileOrCachePath, objectPath, contentType) {
  if (!fileOrCachePath) {
    throw new Error('No file is available for upload.');
  }

  let blob;

  if (typeof Blob !== 'undefined' && fileOrCachePath instanceof Blob) {
    blob = fileOrCachePath;
  } else {
    const file = await Filesystem.readFile({
      path: fileOrCachePath
    });

    if (!file?.data) {
      throw new Error('Unable to read the cached file.');
    }

    const byteCharacters = atob(file.data);
    const byteNumbers = new Uint8Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    blob = new Blob([byteNumbers], {
      type: contentType || 'application/octet-stream'
    });
  }

  const uploadContentType =
    contentType ||
    blob.type ||
    'application/octet-stream';

  const { data, error } = await supabase.storage
    .from('music')
    .upload(objectPath, blob, {
      contentType: uploadContentType,
      upsert: false
    });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

function App() {
  const openDeviceMusic = async () => {
    setDeviceMusicOpen(true);
    setDeviceMusicLoading(true);

    try {
      if (!Capacitor.isNativePlatform()) {
        const files = await pickBrowserFiles('audio/*', true);

        const selectedTracks = files.map((file) => {
          const title = file.name.replace(/\.[^.]+$/, '');

          return {
            id: `browser-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            uri: URL.createObjectURL(file),
            title,
            name: file.name,
            artist: 'Unknown Artist',
            album: '',
            mimeType: file.type || 'audio/mpeg',
            file
          };
        });

        setDeviceMusic(selectedTracks);
        return;
      }

      const permission = await DeviceMusic.requestPermission();

      if (!permission.granted) {
        setDeviceMusic([]);
        alert('Music permission is required to access music on this phone.');
        return;
      }

      const result = await DeviceMusic.getSongs();
      setDeviceMusic(result.songs || []);
    } catch (error) {
      console.error('Device Music error:', error);
      setDeviceMusic([]);
      alert('Device Music error: ' + (error?.message || error));
    } finally {
      setDeviceMusicLoading(false);
    }
  };
  const [tab, setTab] = useState('Discover');
  const [navigationStack, setNavigationStack] = useState(['Discover']);

  function navigateTo(screen) {
    setNavigationStack(prev => [...prev, screen]);
  }

  function navigateBack() {
    setNavigationStack(prev => {
      if (prev.length <= 1) return prev;

      return prev.slice(0, -1);
    });
  }
  const [playing, setPlaying] = useState(null);
  const webAudioRef = useRef(null);
  const [expandedPlayer, setExpandedPlayer] = useState(false);
  const audioRef = useRef(null);
  const playbackIdRef = useRef(null);
  const streamRecordedRef = useRef(null);
  const activeQueueRef = useRef([]);
  const endedPlaybackIdRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSongLoading, setIsSongLoading] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playerLyricsText, setPlayerLyricsText] = useState('');
  const [playerLyricsLoading, setPlayerLyricsLoading] = useState(false);
  const [playerLyricsError, setPlayerLyricsError] = useState('');
  const [playerLyricsTimedLines, setPlayerLyricsTimedLines] = useState([]);
  const activeLyricsLineRef = useRef(null);

  const parseTimestampedLyrics = text => {
    return String(text || '').split(/\r?\n/).map(line => {
      const match = line.match(/^\[(\d{1,2}):(\d{2})\]\s*(.*)$/);
      if (!match) return null;
      return {
        time: Number(match[1]) * 60 + Number(match[2]),
        text: match[3].trim()
      };
    }).filter(line => line && line.text);
  };

  const formatTimestampedLyrics = lines => {
    return (Array.isArray(lines) ? lines : []).map(line => {
      const seconds = Math.max(0, Number(line.time) || 0);
      const minutes = Math.floor(seconds / 60);
      const remainder = Math.floor(seconds % 60);
      return `[${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}] ${line.text || ''}`;
    }).join('\n');
  };

  const activeLyricsIndex = playerLyricsTimedLines.reduce(
    (active, line, index) => Number(line.time) <= currentTime ? index : active,
    -1
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchFilter, setSearchFilter] = useState('All');
  const [directoryResults, setDirectoryResults] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [favoriteSongs, setFavoriteSongs] = useState([]);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [recentlyPlayedSongs, setRecentlyPlayedSongs] = useState([]);
  const [recentlyPlayedOpen, setRecentlyPlayedOpen] = useState(false);
  const [listenerName, setListenerName] = useState('');
  const [listenerCountry, setListenerCountry] = useState('');
  const [listenerEmail, setListenerEmail] = useState('');
  const [listenerPassword, setListenerPassword] = useState('');
  const [listenerAuthLoading, setListenerAuthLoading] = useState(false);
  const [listenerAuthError, setListenerAuthError] = useState('');
  const [showSignIn, setShowSignIn] = useState(false);
  const [listenerAuthMode, setListenerAuthMode] = useState('signin');
  const [artistOpen, setArtistOpen] = useState(false);
  const [artistAuth, setArtistAuth] = useState(null);
  const [artistAccount, setArtistAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('musicWorldArtistAccount') || 'null');
    } catch {
      return null;
    }
  });
  const [artistAuthEmail, setArtistAuthEmail] = useState('');
  const [artistAuthPassword, setArtistAuthPassword] = useState('');
  const [artistAuthName, setArtistAuthName] = useState('');
  const [artistAuthCountry, setArtistAuthCountry] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadLyrics() {
      const songId = playing?.id;
      setPlayerLyricsText('');
      setPlayerLyricsTimedLines([]);
      setPlayerLyricsError('');

      if (!songId) {
        setPlayerLyricsLoading(false);
        return;
      }

      setPlayerLyricsLoading(true);
      try {
        const { data, error } = await supabase
          .from('song_lyrics')
          .select('lyrics_text, timed_lines')
          .eq('song_id', songId)
          .maybeSingle();

        if (error) throw error;
        if (!cancelled) {
          setPlayerLyricsText(data?.lyrics_text || '');
          setPlayerLyricsTimedLines(
            Array.isArray(data?.timed_lines) ? data.timed_lines : []
          );
        }
      } catch (error) {
        console.error('Player lyrics loading error:', error);
        if (!cancelled) setPlayerLyricsError('Lyrics could not be loaded right now.');
      } finally {
        if (!cancelled) setPlayerLyricsLoading(false);
      }
    }

    void loadLyrics();
    return () => { cancelled = true; };
  }, [playing?.id]);


  useEffect(() => {
    if (!expandedPlayer || activeLyricsIndex < 0) return;

    activeLyricsLineRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }, [activeLyricsIndex, expandedPlayer]);

  useEffect(() => {
    let listenerHandle = null;
    let disposed = false;

    const handleAppUrl = async ({ url } = {}) => {
      if (!url) return;

      let link;
      try {
        link = new URL(url);
      } catch {
        return;
      }

      const isNativeLink = link.protocol === 'musicworld:';
      const isWebShareLink =
        link.protocol === 'https:' &&
        link.hostname === 'bashdatplays.pages.dev';

      if (!isNativeLink && !isWebShareLink) return;

      if (isNativeLink && link.hostname === 'auth' && link.pathname === '/callback') {
        const params = new URLSearchParams(link.hash.slice(1));
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          try {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken
            });
          } catch (error) {
            console.error('Email confirmation link error:', error);
          }
        }
        return;
      }

      const linkKind = isWebShareLink
        ? (link.searchParams.has('artist')
            ? 'artist'
            : link.searchParams.has('song')
              ? 'song'
              : '')
        : link.hostname;

      const itemId = isWebShareLink
        ? (link.searchParams.get(linkKind) || '')
        : decodeURIComponent(link.pathname.replace(/^\/+/, ''));

      if (!itemId || !['artist', 'song'].includes(linkKind)) return;

      try {
        if (linkKind === 'artist') {
          await openPublicArtist({ id: itemId });
          return;
        }

        if (linkKind === 'song') {
          const { data: song, error } = await supabase
            .from('songs')
            .select('*')
            .eq('id', itemId)
            .eq('is_published', true)
            .maybeSingle();

          if (error) throw error;
          if (!song) throw new Error('This published song could not be found.');
          if (!song.audio_url) throw new Error('This song has no audio file.');

          const { data: audioData, error: audioError } =
            await supabase.storage
              .from('music')
              .createSignedUrl(song.audio_url, 3600);

          if (audioError) throw audioError;
          if (!audioData?.signedUrl) {
            throw new Error('Unable to prepare the song for playback.');
          }

          let artworkUrl = '';
          if (song.artwork_url) {
            const { data: artworkData, error: artworkError } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.artwork_url, 3600);

            if (artworkError) {
              console.error('Shared song artwork error:', artworkError);
            } else {
              artworkUrl = artworkData?.signedUrl || '';
            }
          }

          const sharedSong = {
            ...song,
            songId: song.id,
            title: song.title || 'Untitled Song',
            artist: song.artist || 'Unknown Artist',
            audioPath: song.audio_url,
            uri: audioData.signedUrl,
            audioUrl: audioData.signedUrl,
            artwork: artworkUrl,
            artworkUrl,
            status: 'Published',
            playbackQueue: [{
              ...song,
              songId: song.id,
              title: song.title || 'Untitled Song',
              artist: song.artist || 'Unknown Artist',
              uri: audioData.signedUrl,
              audioUrl: audioData.signedUrl,
              artwork: artworkUrl,
              artworkUrl
            }]
          };

          await startSong(sharedSong, false, false);
        }
      } catch (error) {
        console.error('Bashdat Plays deep link error:', error);
        alert(
          'Unable to open this Bashdat Plays link.\n\n' +
          (error?.message || String(error))
        );
      }
    };

    const setupListener = async () => {
      try {
        const handle = await CapacitorApp.addListener(
          'appUrlOpen',
          handleAppUrl
        );

        if (disposed) {
          await handle.remove();
          return;
        }

        listenerHandle = handle;

        const launchUrl = await CapacitorApp.getLaunchUrl();
        if (!disposed && launchUrl?.url) {
          await handleAppUrl(launchUrl);
        }
      } catch (error) {
        console.error('Bashdat Plays deep-link setup error:', error);
      }
    };

    setupListener();

    if (!Capacitor.isNativePlatform()) {
      void handleAppUrl({ url: window.location.href });
    }

    return () => {
      disposed = true;
      if (listenerHandle) {
        listenerHandle.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!artistAccount?.id) {
      setArtistFollowerCount(0);
      setArtistStreamCount(0);
      setArtistListenerCount(0);
      setArtistReleaseCount(0);
      setArtistAnalyticsData([]);
      return;
    }

    const loadArtistFollowers = async () => {
      const { count, error } = await supabase
        .from('artist_followers')
        .select('*', { count: 'exact', head: true })
        .eq('artist_id', artistAccount.id);

      if (error) {
        console.error('Unable to load artist followers:', error.message);
        return;
      }

      setArtistFollowerCount(count || 0);

      const { data: streamRows, error: streamError } = await supabase
        .from('streams')
        .select('listener_id, played_at')
        .eq('artist_id', artistAccount.id);

      if (streamError) {
        console.error('Unable to load artist streams:', streamError.message);
        return;
      }

      setArtistStreamCount(streamRows?.length || 0);
      setArtistListenerCount(
        new Set(
          (streamRows || [])
            .map((row) => row.listener_id)
            .filter(Boolean)
        ).size
      );

      const dailyPlays = {};

      (streamRows || []).forEach((row) => {
        if (!row.played_at) return;

        const dateKey = new Date(row.played_at).toISOString().slice(0, 10);
        dailyPlays[dateKey] = (dailyPlays[dateKey] || 0) + 1;
      });

      setArtistAnalyticsData(
        Object.entries(dailyPlays)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, plays]) => ({
            date,
            plays
          }))
      );

      const { count: releaseCount, error: releaseError } = await supabase
        .from('songs')
        .select('*', { count: 'exact', head: true })
        .eq('artist_id', artistAccount.id);

      if (releaseError) {
        console.error('Unable to load artist releases:', releaseError.message);
        return;
      }

      setArtistReleaseCount(releaseCount || 0);
    };

    loadArtistFollowers();

    const refreshArtistAnalytics = () => {
      loadArtistFollowers();
    };

    window.addEventListener(
      'bashdat-stream-recorded',
      refreshArtistAnalytics
    );

    return () => {
      window.removeEventListener(
        'bashdat-stream-recorded',
        refreshArtistAnalytics
      );
    };
  }, [artistAccount?.id]);

  async function toggleFavorite(song) {
    if (!song?.id) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert('Please sign in to favorite songs.');
        return;
      }

      const { data: existing, error: checkError } =
        await supabase
          .from('song_favorites')
          .select('id')
          .eq('listener_id', user.id)
          .eq('song_id', song.id)
          .maybeSingle();

      if (checkError) {
        throw new Error(checkError.message);
      }

      if (existing) {
        const { error } = await supabase
          .from('song_favorites')
          .delete()
          .eq('id', existing.id);

        if (error) {
          throw new Error(error.message);
        }

        setFavoriteSongs(current =>
          current.filter(favorite => favorite.id !== song.id)
        );
      } else {
        const { error } = await supabase
          .from('song_favorites')
          .insert({
            listener_id: user.id,
            song_id: song.id
          });

        if (error) {
          throw new Error(error.message);
        }

        setFavoriteSongs(current => [
          {
            ...song,
            favoriteCreatedAt: new Date().toISOString()
          },
          ...current.filter(favorite => favorite.id !== song.id)
        ]);
      }
    } catch (error) {
      console.error(
        'Unable to update favorite:',
        error.message
      );
      alert('Favorite error: ' + (error?.message || String(error)));
    }
  }

  async function loadFavoriteSongs(userId) {
    if (!userId) {
      setFavoriteSongs([]);
      return;
    }

    try {
      const { data: favoriteRows, error: favoriteError } =
        await supabase
          .from('song_favorites')
          .select('song_id, created_at')
          .eq('listener_id', userId)
          .order('created_at', { ascending: false });

      if (favoriteError) {
        throw new Error(favoriteError.message);
      }

      if (!favoriteRows?.length) {
        setFavoriteSongs([]);
        return;
      }

      const songIds = favoriteRows
        .map(row => row.song_id)
        .filter(Boolean);

      const { data: songs, error: songsError } =
        await supabase
          .from('songs')
          .select('*')
          .in('id', songIds);

      if (songsError) {
        throw new Error(songsError.message);
      }

      const songMap = new Map(
        (songs || []).map(song => [song.id, song])
      );

      const favorites = await Promise.all(
        favoriteRows.map(async favorite => {
          const song = songMap.get(favorite.song_id);

          if (!song) return null;

          let audioUrl = null;
          let artworkUrl = null;

          if (song.audio_url) {
            const { data: audioData } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.audio_url, 3600);

            audioUrl = audioData?.signedUrl || null;
          }

          if (song.artwork_url) {
            const { data: artworkData } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.artwork_url, 3600);

            artworkUrl = artworkData?.signedUrl || null;
          }

          return {
            ...song,
            audioUrl,
            artworkUrl,
            favoriteCreatedAt: favorite.created_at
          };
        })
      );

      setFavoriteSongs(favorites.filter(Boolean));
    } catch (error) {
      console.error(
        'Unable to load favorite songs:',
        error.message
      );
      setFavoriteSongs([]);
    }
  }

  useEffect(() => {
    const applyAuthSession = (session) => {
      const user = session?.user;

      setSignedIn(Boolean(session));

      if (!user) {
        setArtistAccount(null);
        setFavoriteSongs([]);
        setRecentlyPlayedSongs([]);
        setListenerCountryPreference('');
        localStorage.removeItem('musicWorldArtistAccount');
        return;
      }

      const isArtist = user.user_metadata?.accountType === 'artist';
      setListenerCountryPreference(
        user.user_metadata?.accountType === 'artist'
          ? ''
          : (user.user_metadata?.country || '')
      );


      if (!isArtist) {
        loadFavoriteSongs(user.id);
        loadRecentlyPlayed(user.id);

        if (publicArtist?.id) {
          loadArtistFollowerCount(publicArtist.id);
          loadArtistFollowState(publicArtist.id);
        }
      } else {
        setFavoriteSongs([]);
        setRecentlyPlayedSongs([]);
        setArtistFollowing(false);
      }

      if (isArtist) {
        const account = {
          id: user.id,
          email: user.email || '',
          artistName: user.user_metadata?.artistName || 'Bashdat Plays Artist',
                      country: user.user_metadata?.country || '',
          createdAt: user.created_at || new Date().toISOString(),
          verified: true
        };

        setArtistAccount(account);
        localStorage.setItem(
          'musicWorldArtistAccount',
          JSON.stringify(account)
        );
      } else {
        setArtistAccount(null);
        localStorage.removeItem('musicWorldArtistAccount');
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      applyAuthSession(data?.session || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        applyAuthSession(session || null);
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);


  const [artistProfile, setArtistProfile] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('musicWorldArtistProfile') || '{}'
      );
    } catch {
      return {};
    }
  });

  const [artistProfileEditOpen, setArtistProfileEditOpen] = useState(false);
  const [artistProfileName, setArtistProfileName] = useState('');
  const [artistProfileGenre, setArtistProfileGenre] = useState('');
  const [artistProfileCountry, setArtistProfileCountry] = useState('');
  const [artistProfileBio, setArtistProfileBio] = useState('');
  const [artistSocialOpen, setArtistSocialOpen] = useState(false);
  const [artistInstagram, setArtistInstagram] = useState('');
  const [artistFacebook, setArtistFacebook] = useState('');
  const [artistTikTok, setArtistTikTok] = useState('');
  const [artistX, setArtistX] = useState('');
  const [artistFollowerCount, setArtistFollowerCount] = useState(0);
  const [artistStreamCount, setArtistStreamCount] = useState(0);
  const [artistListenerCount, setArtistListenerCount] = useState(0);
  const [artistReleaseCount, setArtistReleaseCount] = useState(0);
  const [artistAnalyticsData, setArtistAnalyticsData] = useState([]);
  const [artistFollowing, setArtistFollowing] = useState(false);

  const [artistMusicOpen, setArtistMusicOpen] = useState(false);
  const [artistProfileOpen, setArtistProfileOpen] = useState(false);
  const [publicArtistOpen, setPublicArtistOpen] = useState(false);
  const [publicArtist, setPublicArtist] = useState(null);
  const [publicArtistTab, setPublicArtistTab] = useState('Music');
  const [publicSelectedReleaseId, setPublicSelectedReleaseId] = useState(null);
  const [pendingFollowArtist, setPendingFollowArtist] = useState(null);
  const [artistAnalyticsOpen, setArtistAnalyticsOpen] = useState(false);
  const [artistAnalyticsRange, setArtistAnalyticsRange] = useState('Overview');
  const [artistAudienceOpen, setArtistAudienceOpen] = useState(false);
  const [artistEarningsOpen, setArtistEarningsOpen] = useState(false);
const [artistReleaseOpen, setArtistReleaseOpen] = useState(() => {
  try {
    return (
      localStorage.getItem('musicWorldArtistReleaseStudioOpen') === 'true'
    );
  } catch {
    return false;
  }
});
const [artistReleaseStep, setArtistReleaseStep] = useState(1);
const [artistReleaseAudio, setArtistReleaseAudio] = useState(null);
const [artistReleaseAudioTracks, setArtistReleaseAudioTracks] = useState([]);
const [artistReleaseArtwork, setArtistReleaseArtwork] = useState(null);
const [artistReleasePublishing, setArtistReleasePublishing] = useState(false);
const [artistReleases, setArtistReleases] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('musicWorldArtistReleases') || '[]');
  } catch {
    return [];
  }
});
const [artistReleaseTitle, setArtistReleaseTitle] = useState('');
const [artistReleaseArtist, setArtistReleaseArtist] = useState('');
const [artistReleaseType, setArtistReleaseType] = useState('Single');
const [artistReleaseGenre, setArtistReleaseGenre] = useState('');

const [selectedReleaseId, setSelectedReleaseId] = useState(null);
const [editingReleaseId, setEditingReleaseId] = useState(null);
const [editingReleaseTitle, setEditingReleaseTitle] = useState('');
const [editingTrackId, setEditingTrackId] = useState(null);
const [editingTrackTitle, setEditingTrackTitle] = useState('');
const [releaseActionLoading, setReleaseActionLoading] = useState(false);

const [lyricsEditorSongId, setLyricsEditorSongId] = useState(null);
const [lyricsEditorSongTitle, setLyricsEditorSongTitle] = useState('');
const [lyricsEditorText, setLyricsEditorText] = useState('');
const [lyricsEditorAuthorized, setLyricsEditorAuthorized] = useState(false);
const [lyricsEditorLoading, setLyricsEditorLoading] = useState(false);



const [artistReleaseDraft, setArtistReleaseDraft] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('musicWorldArtistReleaseDraft') || 'null'
    );
  } catch {
    return null;
  }
});

useEffect(() => {
  if (!artistReleaseOpen || !artistReleaseDraft) return;

  setArtistReleaseTitle(artistReleaseDraft.title || '');
  setArtistReleaseArtist(artistReleaseDraft.artist || '');
  setArtistReleaseType(artistReleaseDraft.type || 'Single');
  setArtistReleaseGenre(artistReleaseDraft.genre || '');

  const restoredTracks = artistReleaseDraft.tracks ||
    (artistReleaseDraft.audio ? [artistReleaseDraft.audio] : []);

  setArtistReleaseAudioTracks(restoredTracks);
  setArtistReleaseAudio(restoredTracks[0] || null);
  setArtistReleaseArtwork(artistReleaseDraft.artwork || null);
  setArtistReleaseStep(artistReleaseDraft.step || 1);
}, []);



useEffect(() => {
  try {
    if (artistReleaseOpen) {
      localStorage.setItem('musicWorldArtistReleaseStudioOpen', 'true');
    } else {
      localStorage.removeItem('musicWorldArtistReleaseStudioOpen');
    }
  } catch (error) {
    console.warn('Unable to save release studio screen state:', error);
  }
}, [artistReleaseOpen]);



useEffect(() => {
  const artistId = artistAccount?.id;
  let cancelled = false;

  if (!artistId) {
    setArtistReleases([]);
    return () => {
      cancelled = true;
    };
  }

  const loadArtistReleases = async () => {
    try {
      const { data: releases, error: releasesError } = await supabase
        .from('releases')
        .select('*')
        .eq('artist_id', artistId)
        .order('created_at', { ascending: false });

      if (releasesError) throw releasesError;

      const releaseIds = (releases || []).map(release => release.id);
      let links = [];
      let songs = [];

      if (releaseIds.length) {
        const { data, error } = await supabase
          .from('release_tracks')
          .select('*')
          .in('release_id', releaseIds)
          .order('track_number', { ascending: true });

        if (error) throw error;
        links = data || [];
      }

      const songIds = [...new Set(links.map(link => link.song_id).filter(Boolean))];

      if (songIds.length) {
        const { data, error } = await supabase
          .from('songs')
          .select('*')
          .eq('artist_id', artistId)
          .in('id', songIds);

        if (error) throw error;
        songs = data || [];
      }

      const songMap = new Map(songs.map(song => [song.id, song]));

      const hydratedReleases = await Promise.all(
        (releases || []).map(async release => {
          const releaseLinks = links
            .filter(link => link.release_id === release.id)
            .sort((a, b) => a.track_number - b.track_number);

          const tracks = await Promise.all(
            releaseLinks.map(async link => {
              const song = songMap.get(link.song_id);
              if (!song) return null;

              let audioUrl = null;
              let artworkUrl = null;

              if (song.audio_url) {
                const { data, error } = await supabase.storage
                  .from('music')
                  .createSignedUrl(song.audio_url, 3600);

                if (error) {
                  console.error('Unable to sign track audio:', error.message);
                } else {
                  audioUrl = data?.signedUrl || null;
                }
              }

              if (song.artwork_url) {
                const { data, error } = await supabase.storage
                  .from('music')
                  .createSignedUrl(song.artwork_url, 3600);

                if (error) {
                  console.error('Unable to sign track artwork:', error.message);
                } else {
                  artworkUrl = data?.signedUrl || null;
                }
              }

              return {
                ...song,
                songId: song.id,
                title: song.title,
                audioPath: song.audio_url,
                uri: audioUrl,
                audioUrl,
                artwork: artworkUrl,
                artworkUrl,
                trackNumber: link.track_number
              };
            })
          );

          let releaseArtworkUrl = null;

          if (release.artwork_url) {
            const { data, error } = await supabase.storage
              .from('music')
              .createSignedUrl(release.artwork_url, 3600);

            if (error) {
              console.error('Unable to sign release artwork:', error.message);
            } else {
              releaseArtworkUrl = data?.signedUrl || null;
            }
          }

          return {
            id: release.id,
            title: release.title,
            artist: release.artist,
            type: release.release_type,
            genre: release.genre,
            tracks: tracks.filter(Boolean),
            audio: tracks.find(Boolean) || null,
            artwork: releaseArtworkUrl ? { uri: releaseArtworkUrl } : null,
            artworkPath: release.artwork_url,
            status: release.status === 'published' ? 'Published' : 'Draft',
            createdAt: release.created_at
          };
        })
      );

      if (cancelled) return;

      setArtistReleases(hydratedReleases);
      localStorage.setItem(
        'musicWorldArtistReleases',
        JSON.stringify(hydratedReleases)
      );
    } catch (error) {
      console.error('Unable to load artist releases:', error.message || error);
    }
  };

  loadArtistReleases();

  return () => {
    cancelled = true;
  };
}, [artistAccount?.id]);

const saveReleaseTitle = async (releaseId, title) => {
  const cleanTitle = title.trim();
  if (!cleanTitle) return alert('Enter a release title.');

  const userId = artistAccount?.id;
  if (!userId) return alert('Please sign in to your artist account.');

  setReleaseActionLoading(true);
  try {
    const { error } = await supabase
      .from('releases')
      .update({ title: cleanTitle })
      .eq('id', releaseId)
      .eq('artist_id', userId);

    if (error) throw error;

    const updated = artistReleases.map(release =>
      release.id === releaseId ? { ...release, title: cleanTitle } : release
    );
    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));
    setEditingReleaseId(null);
    setEditingReleaseTitle('');
  } catch (error) {
    alert('Could not update release title: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};

const saveTrackTitle = async (releaseId, songId, title) => {
  const cleanTitle = title.trim();
  if (!cleanTitle) return alert('Enter a track title.');

  const userId = artistAccount?.id;
  if (!userId) return alert('Please sign in to your artist account.');

  setReleaseActionLoading(true);
  try {
    const { error } = await supabase
      .from('songs')
      .update({ title: cleanTitle })
      .eq('id', songId)
      .eq('artist_id', userId);

    if (error) throw error;

    const updated = artistReleases.map(release => {
      if (release.id !== releaseId) return release;
      const tracks = (release.tracks || []).map(track =>
        track.songId === songId || track.id === songId
          ? { ...track, title: cleanTitle }
          : track
      );
      return {
        ...release,
        tracks,
        audio: tracks.find(Boolean) || null
      };
    });

    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));
    setEditingTrackId(null);
    setEditingTrackTitle('');
  } catch (error) {
    alert('Could not update track title: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};


const openTrackLyricsEditor = async (songId, title) => {
  if (!artistAccount?.id) {
    return alert('Please sign in to your artist account.');
  }

  setLyricsEditorSongId(songId);
  setLyricsEditorSongTitle(title || 'Untitled Track');
  setLyricsEditorText('');
  setLyricsEditorAuthorized(false);
  setLyricsEditorLoading(true);

  try {
    const { data, error } = await supabase
      .from('song_lyrics')
      .select('lyrics_text, timed_lines')
      .eq('song_id', songId)
      .maybeSingle();

    if (error) throw error;
    setLyricsEditorText(
      Array.isArray(data?.timed_lines) && data.timed_lines.length
        ? formatTimestampedLyrics(data.timed_lines)
        : (data?.lyrics_text || '')
    );
  } catch (error) {
    alert('Could not load lyrics: ' + (error.message || error));
    setLyricsEditorSongId(null);
  } finally {
    setLyricsEditorLoading(false);
  }
};

const saveTrackLyrics = async () => {
  if (!artistAccount?.id) {
    return alert('Please sign in to your artist account.');
  }

  if (!lyricsEditorAuthorized) {
    return alert('Please confirm that you own or are authorized to share these lyrics.');
  }

  if (!lyricsEditorText.trim()) {
    return alert('Enter the lyrics before saving.');
  }

  setLyricsEditorLoading(true);

  try {
    const { error } = await supabase
      .from('song_lyrics')
      .upsert(
        {
          song_id: lyricsEditorSongId,
          lyrics_text: lyricsEditorText.trim(),
          timed_lines: parseTimestampedLyrics(lyricsEditorText)
        },
        { onConflict: 'song_id' }
      );

    if (error) throw error;

    alert('Lyrics saved successfully.');
    setLyricsEditorSongId(null);
    setLyricsEditorSongTitle('');
    setLyricsEditorText('');
    setLyricsEditorAuthorized(false);
  } catch (error) {
    alert('Could not save lyrics: ' + (error.message || error));
  } finally {
    setLyricsEditorLoading(false);
  }
};

const setTrackPublished = async (releaseId, songId, shouldPublish) => {
  const userId = artistAccount?.id;
  if (!userId) return alert('Please sign in to your artist account.');

  setReleaseActionLoading(true);
  try {
    const { error } = await supabase
      .from('songs')
      .update({ is_published: shouldPublish })
      .eq('id', songId)
      .eq('artist_id', userId);

    if (error) throw error;

    const updated = artistReleases.map(release => {
      if (release.id !== releaseId) return release;
      const tracks = (release.tracks || []).map(track =>
        track.songId === songId || track.id === songId
          ? { ...track, is_published: shouldPublish }
          : track
      );
      return { ...release, tracks };
    });

    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));
  } catch (error) {
    alert('Could not update track status: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};

const setReleasePublished = async (release, shouldPublish) => {
  const userId = artistAccount?.id;
  if (!userId) return alert('Please sign in to your artist account.');

  setReleaseActionLoading(true);
  try {
    const { error: releaseError } = await supabase
      .from('releases')
      .update({
        status: shouldPublish ? 'published' : 'draft',
        ...(shouldPublish ? { published_at: new Date().toISOString() } : {})
      })
      .eq('id', release.id)
      .eq('artist_id', userId);

    if (releaseError) throw releaseError;

    const songIds = (release.tracks || [])
      .map(track => track.songId || track.id)
      .filter(Boolean);

    if (songIds.length) {
      const { error: tracksError } = await supabase
        .from('songs')
        .update({ is_published: shouldPublish })
        .eq('artist_id', userId)
        .in('id', songIds);

      if (tracksError) throw tracksError;
    }

    const updated = artistReleases.map(item =>
      item.id === release.id
        ? {
            ...item,
            status: shouldPublish ? 'Published' : 'Draft',
            tracks: (item.tracks || []).map(track => ({
              ...track,
              is_published: shouldPublish
            }))
          }
        : item
    );

    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));
  } catch (error) {
    alert('Could not update release status: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};

const deleteReleaseTrack = async (release, track) => {
  if (!window.confirm(
    `Permanently delete "${track.title || 'this track'}"? This cannot be undone.`
  )) return;

  const userId = artistAccount?.id;
  const songId = track.songId || track.id;

  if (!userId || !songId) {
    alert('Track information is incomplete.');
    return;
  }

  const remainingTracks = (release.tracks || []).filter(
    item => (item.songId || item.id) !== songId
  );
  const deletingLastTrack = remainingTracks.length === 0;

  setReleaseActionLoading(true);

  try {
    const { error: linkError } = await supabase
      .from('release_tracks')
      .delete()
      .eq('release_id', release.id)
      .eq('song_id', songId);

    if (linkError) throw linkError;

    const { data: deletedSongs, error: songError } = await supabase
      .from('songs')
      .delete()
      .eq('id', songId)
      .eq('artist_id', userId)
      .select('id');

    if (songError) throw songError;

    if (!deletedSongs?.some(song => song.id === songId)) {
      throw new Error(
        'Supabase did not confirm deletion of this song. Check ownership and database DELETE/SELECT permissions.'
      );
    }

    if (deletingLastTrack) {
      const { data: deletedReleases, error: releaseError } = await supabase
        .from('releases')
        .delete()
        .eq('id', release.id)
        .eq('artist_id', userId)
        .select('id');

      if (releaseError) throw releaseError;

      if (!deletedReleases?.some(item => item.id === release.id)) {
        throw new Error(
          'The song was deleted, but Supabase did not confirm deletion of its empty release. Check release ownership and database permissions.'
        );
      }
    }

    setOnlineSongs(current =>
      current.filter(song => song.id !== songId)
    );

    const updated = deletingLastTrack
      ? artistReleases.filter(item => item.id !== release.id)
      : artistReleases.map(item => {
          if (item.id !== release.id) return item;
          return {
            ...item,
            tracks: remainingTracks,
            audio: remainingTracks[0] || null
          };
        });

    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));

    if (deletingLastTrack) {
      setSelectedReleaseId(current =>
        current === release.id ? null : current
      );
    }

    const paths = [
      track.audioPath,
      ...(deletingLastTrack ? [release.artworkPath] : [])
    ].filter(Boolean);

    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from('music')
        .remove([...new Set(paths)]);

      if (storageError) {
        console.error('Database deletion succeeded, but file cleanup failed:', storageError.message);
        alert('The song was deleted, but some audio or artwork files could not be removed. Check Storage permissions.');
      }
    }
  } catch (error) {
    console.error('Track deletion failed:', error);
    alert('Could not completely delete the track: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};

const deleteEntireRelease = async (release) => {
  if (!window.confirm(
    `Permanently delete "${release.title}" and all its tracks? This cannot be undone.`
  )) return;

  const userId = artistAccount?.id;

  if (!userId) {
    alert('Please sign in to your artist account.');
    return;
  }

  setReleaseActionLoading(true);

  try {
    const tracks = release.tracks || [];
    const songIds = [...new Set(
      tracks.map(track => track.songId || track.id).filter(Boolean)
    )];

    const paths = [...new Set([
      ...tracks.map(track => track.audioPath),
      release.artworkPath
    ].filter(Boolean))];

    const { error: linksError } = await supabase
      .from('release_tracks')
      .delete()
      .eq('release_id', release.id);

    if (linksError) throw linksError;

    if (songIds.length) {
      const { data: deletedSongs, error: songsError } = await supabase
        .from('songs')
        .delete()
        .eq('artist_id', userId)
        .in('id', songIds)
        .select('id');

      if (songsError) throw songsError;

      const deletedIds = new Set(
        (deletedSongs || []).map(song => song.id)
      );
      const remainingIds = songIds.filter(id => !deletedIds.has(id));

      if (remainingIds.length) {
        throw new Error(
          `Supabase did not confirm deletion of ${remainingIds.length} song record(s). Check ownership and database permissions.`
        );
      }
    }

    const { data: deletedReleases, error: releaseError } = await supabase
      .from('releases')
      .delete()
      .eq('id', release.id)
      .eq('artist_id', userId)
      .select('id');

    if (releaseError) throw releaseError;

    if (!deletedReleases?.some(item => item.id === release.id)) {
      throw new Error(
        'Supabase did not confirm deletion of this release. Check ownership and database permissions.'
      );
    }

    setOnlineSongs(current =>
      current.filter(song => !songIds.includes(song.id))
    );

    const updated = artistReleases.filter(item => item.id !== release.id);
    setArtistReleases(updated);
    localStorage.setItem('musicWorldArtistReleases', JSON.stringify(updated));

    setSelectedReleaseId(current =>
      current === release.id ? null : current
    );

    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from('music')
        .remove(paths);

      if (storageError) {
        console.error('Release deleted, but file cleanup failed:', storageError.message);
        alert('The release was deleted, but some files could not be removed. Check Storage permissions.');
      }
    }
  } catch (error) {
    console.error('Release deletion failed:', error);
    alert('Could not completely delete the release: ' + (error.message || error));
  } finally {
    setReleaseActionLoading(false);
  }
};
useEffect(() => {
  const hasDraft =
    artistReleaseTitle.trim() ||
    artistReleaseArtist.trim() ||
    artistReleaseGenre ||
    artistReleaseAudioTracks.length > 0 ||
    artistReleaseAudio ||
    artistReleaseArtwork;

  if (!hasDraft) {
    return;
  }

  const draft = {
    title: artistReleaseTitle,
    artist: artistReleaseArtist,
    type: artistReleaseType,
    genre: artistReleaseGenre,
    audio: artistReleaseAudio,
    tracks: artistReleaseAudioTracks,
    artwork: artistReleaseArtwork,
    step: artistReleaseStep,
    savedAt: new Date().toISOString()
  };

  setArtistReleaseDraft(draft);
  localStorage.setItem(
    'musicWorldArtistReleaseDraft',
    JSON.stringify(draft)
  );
}, [
  artistReleaseTitle,
  artistReleaseArtist,
  artistReleaseType,
  artistReleaseGenre,
  artistReleaseAudio,
  artistReleaseAudioTracks,
  artistReleaseArtwork,
  artistReleaseStep
]);


async function loadArtistFollowState(artistId) {
  if (!artistId) {
    setArtistFollowing(false);
    return;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setArtistFollowing(false);
      return;
    }

    const { data, error } = await supabase
      .from('artist_followers')
      .select('id')
      .eq('artist_id', artistId)
      .eq('follower_id', user.id)
      .maybeSingle();

    if (error) {
      console.error(
        'Unable to load artist follow state:',
        error.message
      );
      setArtistFollowing(false);
      return;
    }

    setArtistFollowing(Boolean(data));
  } catch (error) {
    console.error(
      'Artist follow state error:',
      error?.message || String(error)
    );
    setArtistFollowing(false);
  }
}

async function loadArtistFollowerCount(artistId) {
  if (!artistId) {
    setArtistFollowerCount(0);
    return;
  }

  try {
    const { count, error } = await supabase
      .from('artist_followers')
      .select('*', {
        count: 'exact',
        head: true
      })
      .eq('artist_id', artistId);

    if (error) {
      console.error(
        'Unable to load artist follower count:',
        error.message
      );
      return;
    }

    setArtistFollowerCount(count || 0);
  } catch (error) {
    console.error(
      'Artist follower count error:',
      error?.message || String(error)
    );
  }
}

async function toggleArtistFollow(artistId) {
  if (!artistId) return false;

  try {
    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError) {
      throw new Error('Authentication check failed: ' + authError.message);
    }

    if (!user) {
      alert('Follow diagnostic: Supabase cannot find an active login session. Please sign in again.');
      return false;
    }

    if (user.id === artistId) {
      alert("You can't follow your own artist profile.");
      return false;
    }

    console.log('Follow diagnostic:', {
      artistId,
      followerId: user.id,
      accountType: user.user_metadata?.accountType || 'not set'
    });

    const { data: existing, error: checkError } =
      await supabase
        .from('artist_followers')
        .select('id')
        .eq('artist_id', artistId)
        .eq('follower_id', user.id)
        .maybeSingle();

    if (checkError) {
      throw new Error(checkError.message);
    }

    if (existing) {
      const { error } = await supabase
        .from('artist_followers')
        .delete()
        .eq('artist_id', artistId)
        .eq('follower_id', user.id);

      if (error) {
        throw new Error(error.message);
      }

      setArtistFollowing(false);
    } else {
      const { error } = await supabase
        .from('artist_followers')
        .insert({
          artist_id: artistId,
          follower_id: user.id
        });

      if (error) {
        throw new Error(error.message);
      }

      setArtistFollowing(true);
    }

    await loadArtistFollowerCount(artistId);
    return true;
  } catch (error) {
    console.error(
      'Unable to update artist follow:',
      error?.message || String(error)
    );

    alert(
      'Unable to update follow right now.\n\n' +
      (error?.message || String(error))
    );

    return false;
  }
}

async function loadPublicArtistStats(artistId) {
  if (!artistId) {
    return;
  }

  try {
    const { data, error } = await supabase.rpc(
      'get_public_artist_stats',
      { p_artist_id: artistId }
    );

    if (error) {
      console.error(
        'Unable to load public artist stats:',
        error.message
      );
      return;
    }

    const stats = data?.[0] || {};

    setPublicArtist(current =>
      current
        ? {
            ...current,
            streams: Number(stats.total_streams || 0),
            listeners: Number(stats.unique_listeners || 0),
            monthlyListeners: Number(
              stats.monthly_listeners || 0
            )
          }
        : current
    );
  } catch (error) {
    console.error(
      'Public artist stats error:',
      error?.message || String(error)
    );
  }
}

function openPlayingArtist() {
  if (!playing) return;

  setExpandedPlayer(false);

  openPublicArtist({
    id: playing.artist_id || playing.artistId || '',
    name: playing.artist || playing.artistName || 'Unknown Artist',
    artistName: playing.artist || playing.artistName || 'Unknown Artist',
    country: playing.country || '',
    genre: playing.genre || '',
    bio: playing.bio || '',
    artwork: playing.artistArtwork || playing.artwork || '',
    releases: []
  });
}

async function openPublicArtist(artist) {
  if (!artist) return;

  const artistId = artist.id;

  let savedProfile = null;

  if (artistId) {
    try {
      const { data, error } = await supabase
        .from('artist_profiles')
        .select('id, name, genre, country, bio, photo_url')
        .eq('id', artistId)
        .maybeSingle();

      if (error) {
        console.error(
          'Unable to load artist profile:',
          error.message
        );
      } else {
        savedProfile = data;
      }
    } catch (error) {
      console.error(
        'Unable to load artist profile:',
        error.message
      );
    }
  }

  let publicPhoto = artist.photo || null;

  if (savedProfile?.photo_url) {
    try {
      const { data: photoData, error: photoError } =
        await supabase.storage
          .from('music')
          .createSignedUrl(savedProfile.photo_url, 3600);

      if (photoError) {
        console.error(
          'Unable to load artist profile photo:',
          photoError.message
        );
      } else if (photoData?.signedUrl) {
        publicPhoto = {
          uri: photoData.signedUrl,
          name: 'artist-profile-photo'
        };
      }
    } catch (error) {
      console.error(
        'Unable to load artist profile photo:',
        error.message
      );
    }
  }

  const publicArtistData = {
    ...artist,
    ...(savedProfile || {}),
    id: artistId || savedProfile?.id || '',
    name:
      savedProfile?.name ||
      artist.name ||
      artist.artistName ||
      'Artist',
    artistName:
      savedProfile?.name ||
      artist.artistName ||
      artist.name ||
      'Artist',
    country:
      savedProfile?.country ||
      artist.country ||
      '',
    genre:
      savedProfile?.genre ||
      artist.genre ||
      '',
    bio:
      savedProfile?.bio ||
      artist.bio ||
      '',
    photo: publicPhoto,
    monthlyListeners:
      artist.monthlyListeners ||
      artist.listeners ||
      0,
    streams: artist.streams || 0,
    verified: false,
    releases: []
  };

  setPublicArtist(publicArtistData);
  setPublicArtistOpen(true);
  setArtistFollowing(false);
  setArtistFollowerCount(0);
  navigateTo('ArtistProfile');

  await loadArtistFollowerCount(artistId);
  await loadArtistFollowState(artistId);
  await loadPublicArtistStats(artistId);

  setArtistOpen(false);
  setArtistProfileOpen(false);
  setArtistMusicOpen(false);
  setArtistAnalyticsOpen(false);
  setArtistAudienceOpen(false);
  setArtistEarningsOpen(false);

  if (!artistId) {
    return;
  }

  try {
    const { data: releaseRows, error: releaseError } = await supabase
      .from('releases')
      .select('*')
      .eq('artist_id', artistId)
      .order('created_at', { ascending: false });

    if (releaseError) throw releaseError;

    const allReleaseRows = releaseRows || [];
    const allReleaseIds = allReleaseRows.map(release => release.id);
    let links = [];

    if (allReleaseIds.length) {
      const { data, error } = await supabase
        .from('release_tracks')
        .select('*')
        .in('release_id', allReleaseIds)
        .order('track_number', { ascending: true });

      if (error) throw error;
      links = data || [];
    }

    const { data: songRows, error: songError } = await supabase
      .from('songs')
      .select('*')
      .eq('artist_id', artistId)
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (songError) throw songError;

    const hydratedSongs = await Promise.all(
      (songRows || []).map(async song => {
        let audioUrl = null;
        let artworkUrl = null;

        if (song.audio_url) {
          const { data, error } = await supabase.storage
            .from('music')
            .createSignedUrl(song.audio_url, 3600);

          if (error) {
            console.error('Unable to sign public song audio:', error.message);
          } else {
            audioUrl = data?.signedUrl || null;
          }
        }

        if (song.artwork_url) {
          const { data, error } = await supabase.storage
            .from('music')
            .createSignedUrl(song.artwork_url, 3600);

          if (error) {
            console.error('Unable to sign public song artwork:', error.message);
          } else {
            artworkUrl = data?.signedUrl || null;
          }
        }

        return {
          ...song,
          songId: song.id,
          title: song.title,
          artist: song.artist,
          genre: song.genre,
          audioPath: song.audio_url,
          uri: audioUrl,
          audioUrl,
          artwork: artworkUrl,
          artworkUrl,
          status: 'Published'
        };
      })
    );

    let chartStats = [];

    try {
      const { data, error } = await supabase.rpc(
        'get_public_song_chart_stats'
      );

      if (error) throw error;
      chartStats = data || [];
    } catch (chartStatsError) {
      console.error(
        'Unable to load public song stream counts:',
        chartStatsError.message || String(chartStatsError)
      );
    }

    const streamStatsBySongId = new Map(
      chartStats.map(stats => [String(stats.song_id), stats])
    );

    const songsWithStats = hydratedSongs.map(song => {
      const stats = streamStatsBySongId.get(String(song.id));

      return {
        ...song,
        totalStreams: Number(stats?.total_streams || 0)
      };
    });

    const publishedSongMap = new Map(
      songsWithStats.map(song => [song.id, song])
    );

    const linkedSongIds = new Set(
      links.map(link => link.song_id).filter(Boolean)
    );

    const groupedReleases = await Promise.all(
      allReleaseRows
        .filter(release => release.status === 'published')
        .map(async release => {
          const releaseLinks = links
            .filter(link => link.release_id === release.id)
            .sort((a, b) => Number(a.track_number) - Number(b.track_number));

          const tracks = releaseLinks
            .map(link => {
              const song = publishedSongMap.get(link.song_id);
              if (!song) return null;

              return {
                ...song,
                trackNumber: link.track_number
              };
            })
            .filter(Boolean);

          if (!tracks.length) return null;

          let artworkUrl = null;

          if (release.artwork_url) {
            const { data, error } = await supabase.storage
              .from('music')
              .createSignedUrl(release.artwork_url, 3600);

            if (error) {
              console.error('Unable to sign public release artwork:', error.message);
            } else {
              artworkUrl = data?.signedUrl || null;
            }
          }

          return {
            id: release.id,
            title: release.title,
            artist: release.artist,
            type: release.release_type || 'Single',
            genre: release.genre,
            artwork: artworkUrl,
            artworkUrl,
            tracks,
            trackCount: tracks.length,
            audio: tracks[0],
            status: 'Published',
            created_at: release.published_at || release.created_at
          };
        })
    );

    const standaloneSongs = hydratedSongs
      .filter(song => !linkedSongIds.has(song.id))
      .map(song => ({
        ...song,
        type: 'Single',
        tracks: [song],
        trackCount: 1,
        audio: song,
        created_at: song.created_at
      }));

    const publicReleases = [
      ...groupedReleases.filter(Boolean),
      ...standaloneSongs
    ].sort((a, b) =>
      new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );

    setPublicArtist(current =>
      current
        ? {
            ...current,
            verified: songsWithStats.length > 0,
            releases: publicReleases,
            songs: songsWithStats
          }
        : current
    );
  } catch (error) {
    console.error(
      'Unable to load public artist releases:',
      error.message || error
    );
  }
}

function openArtistSection(section) {
  setArtistMusicOpen(section === 'music');
  setArtistProfileOpen(section === 'profile');
  setArtistAnalyticsOpen(section === 'analytics');
  setArtistAudienceOpen(section === 'audience');
  setArtistEarningsOpen(section === 'earnings');
}
  const [settings, setSettings] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
const [accountInfoOpen, setAccountInfoOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('musicWorldTheme');
    return ['dark', 'midnight', 'light'].includes(savedTheme)
      ? savedTheme
      : 'dark';
  });
  const [font, setFont] = useState('system');
  const [fontStyle, setFontStyle] = useState('normal');
  const [fontSize, setFontSize] = useState('medium'); 
  const [deviceMusic, setDeviceMusic] = useState([]);
  const [deviceMusicOpen, setDeviceMusicOpen] = useState(false);
  const [deviceMusicLoading, setDeviceMusicLoading] = useState(false);
  const [deviceMusicSearch, setDeviceMusicSearch] = useState('');
  const [deviceMusicSort, setDeviceMusicSort] = useState('title-az');
  const [onlineSongs, setOnlineSongs] = useState([]);
  const [spotlightArtist, setSpotlightArtist] = useState(null);
  const [risingArtists, setRisingArtists] = useState([]);
  const [discoverArtists, setDiscoverArtists] = useState([]);
  const [discoverArtistProfiles, setDiscoverArtistProfiles] = useState([]);
  const [pulseIndex, setPulseIndex] = useState(0);
  const [listenerCountryPreference, setListenerCountryPreference] = useState('');


  const recommendedSongs = (() => {
    const profileMap = new Map(
      discoverArtistProfiles.map(profile => [
        String(profile.id),
        profile
      ])
    );

    const history = [...favoriteSongs, ...recentlyPlayedSongs];
    const playedIds = new Set(
      history.map(song => String(song.id)).filter(Boolean)
    );

    const genreWeights = new Map();
    const countryWeights = new Map();

    history.forEach(song => {
      const profile = profileMap.get(String(song.artist_id));
      const genre = String(profile?.genre || song.genre || '').trim().toLowerCase();
      const country = String(profile?.country || song.country || '').trim().toLowerCase();

      if (genre) genreWeights.set(genre, (genreWeights.get(genre) || 0) + 1);
      if (country) countryWeights.set(country, (countryWeights.get(country) || 0) + 1);
    });

    const preferredCountry = listenerCountryPreference.trim().toLowerCase();

    return onlineSongs
      .filter(song => !playedIds.has(String(song.id)))
      .map((song, index) => {
        const profile = profileMap.get(String(song.artist_id));
        const genre = String(profile?.genre || song.genre || '').trim().toLowerCase();
        const country = String(profile?.country || song.country || '').trim().toLowerCase();

        let score = 0;
        if (genre) score += (genreWeights.get(genre) || 0) * 5;
        if (country) score += (countryWeights.get(country) || 0) * 3;
        if (preferredCountry && country === preferredCountry) score += 4;
        score += Math.min(Number(song.weeklyStreams || 0), 1000) / 1000;
        score += Math.max(0, 0.01 - index * 0.0001);

        return { song, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => item.song);
  })();

  const spotlightWeekday = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Lusaka',
    weekday: 'long'
  }).format(new Date());

  const isSpotlightDay =
    spotlightWeekday === 'Tuesday' || spotlightWeekday === 'Friday';

  const spotlightTitle =
    spotlightWeekday === 'Tuesday'
      ? '🌟 Rising Star Spotlight'
      : spotlightWeekday === 'Friday'
        ? '🎤 Featured Artist'
        : '✨ Discover New Artists';

  const pulseItems = [
    {
      id: 'bashdat-original',
      type: 'official',
      eyebrow: 'BASHDAT ORIGINAL',
      title: 'Feel the Pulse',
      description: 'Discover new sounds, meet artists and experience what is happening across Bashdat Plays.',
      actionLabel: 'EXPLORE MUSIC'
    },
    ...discoverArtists.slice(0, 3).map(artist => ({
      id: `artist-${artist.id}`,
      type: 'artist',
      artist,
      eyebrow: 'ARTIST FEATURE',
      title: artist.name || 'Discover an Artist',
      description: [artist.genre, artist.country].filter(Boolean).join(' · ') || 'Meet an artist on Bashdat Plays.',
      actionLabel: 'VIEW ARTIST'
    })),
    ...onlineSongs.slice(0, 3).map(song => ({
      id: `song-${song.id}`,
      type: 'song',
      song,
      eyebrow: 'MUSIC FEATURE',
      title: song.title || 'Discover a New Song',
      description: song.artist || 'Listen on Bashdat Plays.',
      actionLabel: 'PLAY SONG'
    }))
  ];

  const activePulse = pulseItems[pulseIndex % pulseItems.length];

  useEffect(() => {
    if (pulseItems.length < 2) return;

    const timer = setInterval(() => {
      setPulseIndex(current => (current + 1) % pulseItems.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [pulseItems.length]);
const [offlineSongs, setOfflineSongs] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('musicWorldOfflineSongs') || '[]'
    );
  } catch {
    return [];
  }
});
  const [onlineMusicLoading, setOnlineMusicLoading] = useState(false);
  const [onlineMusicError, setOnlineMusicError] = useState('');
  const [initialMusicLoadComplete, setInitialMusicLoadComplete] = useState(false);
const [offlineMusicLoading, setOfflineMusicLoading] = useState(false);
  const [offlineMusicOpen, setOfflineMusicOpen] = useState(false);

  async function downloadSongForOffline(song) {
  if (!song?.audioUrl || !song?.id) {
    throw new Error('This song is not available for offline download.');
  }

  setOfflineMusicLoading(true);

  try {
    const response = await fetch(song.audioUrl);

    if (!response.ok) {
      throw new Error('Unable to download the song.');
    }

    const blob = await response.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => reject(
        new Error('Unable to prepare the song for offline storage.')
      );

      reader.readAsDataURL(blob);
    });

    const base64 = dataUrl.split(',')[1];

    const fileName =
      `${song.id}-${(song.title || 'song')
        .replace(/[^a-zA-Z0-9._-]/g, '_')}.mp3`;

    await Filesystem.writeFile({
      path: `offline/${fileName}`,
      data: base64,
      directory: 'DATA',
      recursive: true
    });

    const offlineSong = {
      ...song,
      offlineFileName: fileName,
      downloadedAt: new Date().toISOString()
    };

    const updated = [
      ...offlineSongs.filter(item => item.id !== song.id),
      offlineSong
    ];

    setOfflineSongs(updated);

    localStorage.setItem(
      'musicWorldOfflineSongs',
      JSON.stringify(updated)
    );

    alert('Downloaded for offline listening.');
  } catch (error) {
    console.error('Offline download error:', error);

    alert(
      'Unable to download this song.\n\nDetails: ' +
      (error?.message || String(error))
    );
  } finally {
    setOfflineMusicLoading(false);
  }
}

async function loadOnlineSongs() {
    setOnlineMusicLoading(true);
    setOnlineMusicError('');

    try {
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      const songsWithUrls = await Promise.all(
        (data || []).map(async (song) => {
          let audioUrl = null;
          let artworkUrl = null;

          if (song.audio_url) {
            const { data: audioData, error: audioError } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.audio_url, 3600);

            if (audioError) {
              console.error(`Unable to load audio URL for "${song.title || song.id}":`, audioError.message);
            } else {
              audioUrl = audioData?.signedUrl || null;
            }
          }

          if (song.artwork_url) {
            const { data: artworkData } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.artwork_url, 3600);

            artworkUrl = artworkData?.signedUrl || null;
          }

          return {
            ...song,
            audioUrl,
            artworkUrl
          };
        })
      );

      let chartStats = [];

      try {
        const { data, error } = await supabase.rpc(
          'get_public_song_chart_stats'
        );

        if (error) {
          throw error;
        }

        chartStats = data || [];
      } catch (chartStatsError) {
        console.error(
          'Unable to load song stream counts:',
          chartStatsError.message || String(chartStatsError)
        );
      }

      const streamStatsBySongId = new Map(
        chartStats.map(stats => [stats.song_id, stats])
      );

      const songsWithStats = songsWithUrls.map(song => {
        const stats = streamStatsBySongId.get(song.id);

        return {
          ...song,
          totalStreams: Number(stats?.total_streams || 0),
          weeklyStreams: Number(stats?.weekly_streams || 0)
        };
      });

      setOnlineSongs(songsWithStats);

      try {
        const { data: profiles, error: profilesError } = await supabase
          .from('artist_profiles')
          .select('id, name, genre, country, bio, photo_url');

        if (profilesError) {
          throw new Error(profilesError.message);
        }

        setDiscoverArtistProfiles(profiles || []);

        const publishedArtistIds = new Set(
          songsWithUrls
            .map(song => song.artist_id)
            .filter(Boolean)
            .map(String)
        );

        const eligibleProfiles = (profiles || [])
          .filter(profile =>
            profile?.id &&
            publishedArtistIds.has(String(profile.id))
          );

        const profilesWithPhotos = await Promise.all(
          eligibleProfiles.map(async profile => {
            let photo = null;

            if (profile.photo_url) {
              try {
                const { data: photoData, error: photoError } =
                  await supabase.storage
                    .from('music')
                    .createSignedUrl(profile.photo_url, 3600);

                if (photoError) {
                  console.error(
                    'Unable to load Rising Artist photo:',
                    photoError.message
                  );
                } else {
                  photo = photoData?.signedUrl || null;
                }
              } catch (photoError) {
                console.error(
                  'Unable to load Rising Artist photo:',
                  photoError.message
                );
              }
            }

            return {
              ...profile,
              photo
            };
          })
        );

        setRisingArtists(profilesWithPhotos);
      } catch (profilesError) {
        console.error(
          'Unable to load Rising Artists:',
          profilesError.message || String(profilesError)
        );
        setRisingArtists([]);
      }

      try {
        const { data: spotlightArtistId, error: spotlightError } =
          await supabase.rpc('get_weekly_spotlight_artist');

        if (spotlightError) {
          throw spotlightError;
        }

        if (spotlightArtistId) {
          const { data: profile, error: profileError } = await supabase
            .from('artist_profiles')
            .select('id, name, genre, country, bio, photo_url')
            .eq('id', spotlightArtistId)
            .maybeSingle();

          if (profileError) {
            throw profileError;
          }

          if (!profile?.id || !profile.name?.trim()) {
            setSpotlightArtist(null);
          } else {
            let artistPhoto = null;

            if (profile.photo_url) {
              const { data: photoData } = await supabase.storage
                .from('music')
                .createSignedUrl(profile.photo_url, 3600);

              artistPhoto = photoData?.signedUrl || null;
            }

            setSpotlightArtist({
              ...profile,
              id: spotlightArtistId,
              name: profile.name,
              photo: artistPhoto
            });
          }
        } else {
          setSpotlightArtist(null);
        }
      } catch (error) {
        console.error('Unable to load weekly Spotlight artist:', error);
        setSpotlightArtist(null);
      }
    } catch (error) {
      console.error('Unable to load online songs:', error);
      setOnlineMusicError(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'You appear to be offline. Check your internet connection and try again.'
          : 'We could not load online music. Check your connection and try again.'
      );
    } finally {
      setOnlineMusicLoading(false);
      setInitialMusicLoadComplete(true);
    }
  }

  useEffect(() => {
    loadOnlineSongs();
  }, []);


  useEffect(() => {
    let cancelled = false;

    async function loadDiscoverArtists() {
      try {
        const { data: publicProfiles, error: publicError } = await supabase
          .from('public_profiles')
          .select('id, display_name, account_type, country')
          .eq('is_discoverable', true)
          .eq('account_type', 'artist')
          .order('display_name', { ascending: true })
          .limit(60);

        if (publicError) throw publicError;

        const directory = publicProfiles || [];
        const ids = directory.map(profile => profile.id).filter(Boolean);
        let profileMap = new Map();

        if (ids.length) {
          const { data, error } = await supabase
            .from('artist_profiles')
            .select('id, name, genre, country, bio, photo_url')
            .in('id', ids);

          if (error) throw error;
          profileMap = new Map(
            (data || []).map(profile => [String(profile.id), profile])
          );
        }

        const cards = await Promise.all(directory.map(async publicProfile => {
          const saved = profileMap.get(String(publicProfile.id)) || {};
          let photo = null;

          if (saved.photo_url) {
            try {
              const { data, error } = await supabase.storage
                .from('music')
                .createSignedUrl(saved.photo_url, 3600);

              if (error) {
                console.error('Discover artist photo error:', error.message);
              } else {
                photo = data?.signedUrl || null;
              }
            } catch (error) {
              console.error('Discover artist photo error:', error);
            }
          }

          return {
            ...saved,
            id: publicProfile.id,
            name: saved.name || publicProfile.display_name || 'Artist',
            country: saved.country || publicProfile.country || '',
            genre: saved.genre || '',
            photo
          };
        }));

        if (!cancelled) setDiscoverArtists(cards);
      } catch (error) {
        console.error('Unable to load Discover artists:', error);
        if (!cancelled) setDiscoverArtists([]);
      }
    }

    loadDiscoverArtists();
    return () => { cancelled = true; };
  }, []);


  const [playlists, setPlaylists] = useState([]);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [addSongsOpen, setAddSongsOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistPickerOpen, setPlaylistPickerOpen] = useState(false);

  useEffect(() => {
    try {
      const savedPlaylists = localStorage.getItem('musicWorldPlaylists');

      if (savedPlaylists) {
        const parsed = JSON.parse(savedPlaylists);

        if (Array.isArray(parsed)) {
          setPlaylists(parsed);
        }
      }
    } catch (error) {
      console.error('Failed to load playlists:', error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'musicWorldPlaylists',
        JSON.stringify(playlists)
      );
    } catch (error) {
      console.error('Failed to save playlists:', error);
    }
  }, [playlists]);

  const filteredSearch = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];

    const songs = searchFilter === 'All' || searchFilter === 'Songs'
      ? onlineSongs
          .filter(song =>
            `${song.title || ''} ${song.artist || ''}`
              .toLowerCase().includes(q)
          )
          .map(song => ({
            ...song,
            name: song.artist || 'Unknown Artist',
            song: song.title || 'Unknown Song',
            searchType: 'online'
          }))
      : [];

    const profiles = searchFilter === 'All'
      ? directoryResults
      : directoryResults.filter(profile =>
          profile.account_type ===
          (searchFilter === 'Artists' ? 'artist' : 'user')
        );

    return [...songs, ...profiles];
  }, [search, searchFilter, onlineSongs, directoryResults]);

  useEffect(() => {
    const q = search.trim();

    if (!q || searchFilter === 'Songs') {
      setDirectoryResults([]);
      setDirectoryLoading(false);
      return;
    }

    let cancelled = false;

    async function searchPublicProfiles() {
      setDirectoryLoading(true);

      try {
        const { data, error } = await supabase
          .from('public_profiles')
          .select('id, display_name, account_type, country')
          .eq('is_discoverable', true)
          .ilike('display_name', `%${q}%`)
          .limit(30);

        if (error) throw error;

        const profiles = data || [];
        const artistIds = profiles
          .filter(profile => profile.account_type === 'artist')
          .map(profile => profile.id)
          .filter(Boolean);

        let photoByArtistId = new Map();

        if (artistIds.length) {
          const { data: artistProfiles, error: artistError } = await supabase
            .from('artist_profiles')
            .select('id, photo_url')
            .in('id', artistIds);

          if (artistError) throw artistError;

          const photos = await Promise.all(
            (artistProfiles || []).map(async profile => {
              if (!profile.photo_url) {
                return [String(profile.id), null];
              }

              try {
                const { data: photoData, error: photoError } =
                  await supabase.storage
                    .from('music')
                    .createSignedUrl(profile.photo_url, 3600);

                if (photoError) {
                  console.error('Search artist photo error:', photoError.message);
                  return [String(profile.id), null];
                }

                return [String(profile.id), photoData?.signedUrl || null];
              } catch (photoError) {
                console.error('Search artist photo error:', photoError);
                return [String(profile.id), null];
              }
            })
          );

          photoByArtistId = new Map(photos);
        }

        const profilesWithPhotos = profiles.map(profile => ({
          ...profile,
          photo_url: profile.account_type === 'artist'
            ? photoByArtistId.get(String(profile.id)) || null
            : null
        }));

        if (!cancelled) setDirectoryResults(profilesWithPhotos);
      } catch (error) {
        console.error('Public profile search error:', error.message);
        if (!cancelled) setDirectoryResults([]);
      } finally {
        if (!cancelled) setDirectoryLoading(false);
      }
    }

    searchPublicProfiles();

    return () => {
      cancelled = true;
    };
  }, [search, searchFilter]);

  const filteredDeviceMusic = useMemo(() => {
    const q = deviceMusicSearch.trim().toLowerCase();

    const matches = deviceMusic.filter(song =>
      !q || `${song.title || ''} ${song.artist || ''}`
        .toLowerCase()
        .includes(q)
    );

    const getSongDate = song => {
      const keys = [
        'dateAdded', 'date_added', 'dateCreated', 'date_created',
        'createdAt', 'created_at', 'creationTime', 'creation_time',
        'modifiedTime', 'modified_time', 'dateModified', 'date_modified'
      ];

      for (const key of keys) {
        const value = song?.[key];
        if (value === undefined || value === null || value === '') continue;

        let timestamp;

        if (typeof value === 'number' ||
            /^\\d+(\\.\\d+)?$/.test(String(value))) {
          timestamp = Number(value);

          // Convert Unix seconds to milliseconds when needed.
          if (timestamp > 0 && timestamp < 100000000000) {
            timestamp *= 1000;
          }
        } else {
          timestamp = Date.parse(value);
        }

        if (Number.isFinite(timestamp) && timestamp > 0) {
          return timestamp;
        }
      }

      return null;
    };

    return matches
      .map((song, index) => ({ song, index }))
      .sort((a, b) => {
        const left = a.song;
        const right = b.song;
        let result = 0;

        switch (deviceMusicSort) {
          case 'title-az':
            result = String(left.title || 'Unknown Song')
              .localeCompare(String(right.title || 'Unknown Song'));
            break;

          case 'title-za':
            result = String(right.title || 'Unknown Song')
              .localeCompare(String(left.title || 'Unknown Song'));
            break;

          case 'artist-az':
            result = String(left.artist || 'Unknown Artist')
              .localeCompare(String(right.artist || 'Unknown Artist'));
            break;

          case 'artist-za':
            result = String(right.artist || 'Unknown Artist')
              .localeCompare(String(left.artist || 'Unknown Artist'));
            break;

          case 'shortest':
            result = (Number(left.duration) || 0) -
              (Number(right.duration) || 0);
            break;

          case 'longest':
            result = (Number(right.duration) || 0) -
              (Number(left.duration) || 0);
            break;

          case 'oldest':
          case 'newest': {
            const leftDate = getSongDate(left);
            const rightDate = getSongDate(right);

            if (leftDate === null && rightDate !== null) return 1;
            if (leftDate !== null && rightDate === null) return -1;

            if (leftDate === null && rightDate === null) {
              return a.index - b.index;
            }

            result = deviceMusicSort === 'oldest'
              ? leftDate - rightDate
              : rightDate - leftDate;
            break;
          }

          default:
            result = a.index - b.index;
        }

        return result || a.index - b.index;
      })
      .map(item => item.song);
  }, [deviceMusic, deviceMusicSearch, deviceMusicSort]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('musicWorldTheme', theme);
  }, [theme]);

  useEffect(() => {
    if (!publicArtist?.id) return;

    const refreshArtistFollowState = async () => {
      await loadArtistFollowerCount(publicArtist.id);
      await loadArtistFollowState(publicArtist.id);
    };

    refreshArtistFollowState();
  }, [publicArtist?.id, signedIn]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font', font);
    document.documentElement.setAttribute('data-font-style', fontStyle);
    document.documentElement.setAttribute('data-font-size', fontSize);
}, [font, fontStyle, fontSize]);
  useEffect(() => {
    if (!playing?.uri) return;

    let timer;

    const updateNativePlayback = async () => {
      try {
        const state = Capacitor.isNativePlatform()
          ? await DeviceMusic.getPlaybackState()
          : {
              currentTime: webAudioRef.current?.currentTime || 0,
              duration: webAudioRef.current?.duration || 0,
              isPlaying: Boolean(
                webAudioRef.current && !webAudioRef.current.paused
              ),
              currentUri: playing.uri
            };

        const nativePlayback = Capacitor.isNativePlatform();
        const nextTime = Number(state.currentTime) / (nativePlayback ? 1000 : 1);
        const nextDuration = Number(state.duration) / (nativePlayback ? 1000 : 1);

        if (Number.isFinite(nextTime) && nextTime >= 0) {
          setCurrentTime(nextTime);
        }

        if (Number.isFinite(nextDuration) && nextDuration > 0) {
          setDuration(nextDuration);
        }

        setIsPlaying(Boolean(state.isPlaying));

        const nativeUri = Capacitor.isNativePlatform()
          ? (state.currentUri || '')
          : playing.uri;
        let activeSong = playing;

        const onlineMatch = nativeUri
          ? onlineSongs.find(song => song?.audioUrl === nativeUri)
          : null;

        const deviceMatch = nativeUri
          ? deviceMusic.find(song => song?.uri === nativeUri)
          : null;

        if (onlineMatch) {
          activeSong = {
            ...onlineMatch,
            uri: onlineMatch.audioUrl,
            title: onlineMatch.title || 'Unknown Song',
            artist: onlineMatch.artist || 'Unknown Artist',
            album: onlineMatch.genre || 'Bashdat Plays',
            artwork: onlineMatch.artworkUrl || null
          };

          if (
            playing?.uri !== activeSong.uri ||
            playing?.id !== activeSong.id ||
            playing?.title !== activeSong.title ||
            playing?.artist !== activeSong.artist
          ) {
            if (playing?.uri !== activeSong.uri) {
              playbackIdRef.current = crypto.randomUUID();
              streamRecordedRef.current = null;
              endedPlaybackIdRef.current = null;
            }
            setPlaying(activeSong);
          }
        } else if (deviceMatch && playing?.uri !== deviceMatch.uri) {
          activeSong = deviceMatch;
          playbackIdRef.current = crypto.randomUUID();
          streamRecordedRef.current = null;
          endedPlaybackIdRef.current = null;
          setPlaying(activeSong);
        }

        if (nativeUri && !activeSong) {
          activeSong = playing;
        }

        if (
          nextTime >= 10 &&
          playbackIdRef.current &&
          streamRecordedRef.current !== playbackIdRef.current
        ) {
          const artistId =
            activeSong?.artist_id ||
            activeSong?.artistId ||
            '';

          if (artistId) {
            try {
              if (!activeSong?.id) {
                console.warn('Stream not recorded: song has no ID.');
              } else {
                const {
                  data: streamInserted,
                  error: streamError
                } = await supabase.rpc('record_stream', {
                  p_song_id: activeSong.id,
                  p_artist_id: artistId,
                  p_playback_id: playbackIdRef.current
                });

                if (streamError) {
                  console.error(
                    'Stream recording error:',
                    streamError.message
                  );
                } else {
                  // Stop repeated attempts for this playback, including duplicates.
                  streamRecordedRef.current = playbackIdRef.current;

                  if (streamInserted) {
                    console.log(
                      'Stream recorded:',
                      playbackIdRef.current
                    );

                    window.dispatchEvent(
                      new CustomEvent('bashdat-stream-recorded')
                    );
                  } else {
                    console.log(
                      'Stream already recorded:',
                      playbackIdRef.current
                    );
                  }
                }
              }
            } catch (error) {
              console.error('Stream recording error:', error);
            }
          } else {
            console.warn(
              'Stream not recorded: song has no artist ID.',
              {
                songId: activeSong?.id,
                title: activeSong?.title
              }
            );
          }
        }

        if (
          Capacitor.isNativePlatform() &&
          Number.isFinite(nextDuration) &&
          nextDuration > 0 &&
          Number.isFinite(nextTime) &&
          nextTime >= nextDuration
        ) {
          setCurrentTime(nextDuration);

          if (endedPlaybackIdRef.current !== playbackIdRef.current) {
            endedPlaybackIdRef.current = playbackIdRef.current;
            await playNext();
          }
        }
      } catch (error) {
        console.error("Playback state error:", error);
      }
    };

    updateNativePlayback();
    timer = setInterval(updateNativePlayback, 500);

    return () => {
      clearInterval(timer);
    };
  }, [playing?.uri, repeatMode, shuffleEnabled, onlineSongs, deviceMusic]);

  const seekDraggingRef = useRef(false);
  const seekBarRef = useRef(null);

  function getSeekPosition(clientX) {
    if (!playing?.uri || !duration || !Number.isFinite(duration)) return null;
    if (!seekBarRef.current) return null;

    const rect = seekBarRef.current.getBoundingClientRect();
    if (!rect.width) return null;

    const percent = Math.min(
      1,
      Math.max(0, (clientX - rect.left) / rect.width)
    );

    return percent * duration;
  }

  function updateSeekPosition(clientX) {
    const position = getSeekPosition(clientX);

    if (position == null) return;

    setCurrentTime(position);
  }

  async function finishSeek(clientX) {
    const position = getSeekPosition(clientX);

    seekDraggingRef.current = false;

    if (position == null) return;

    setCurrentTime(position);

    try {
      if (!Capacitor.isNativePlatform()) {
        if (webAudioRef.current) {
          webAudioRef.current.currentTime = position;
        }
      } else {
        await DeviceMusic.seekTo({ position });
      }
    } catch (error) {
      console.error("Seek error:", error);
    }
  }

  function handleSeekPointerDown(event) {
    if (!playing?.uri || !duration || !Number.isFinite(duration)) return;

    event.preventDefault();
    seekDraggingRef.current = true;

    event.currentTarget.setPointerCapture?.(event.pointerId);

    updateSeekPosition(event.clientX);
  }

  function handleSeekPointerMove(event) {
    if (!seekDraggingRef.current) return;

    event.preventDefault();
    updateSeekPosition(event.clientX);
  }

  async function handleSeekPointerUp(event) {
    if (!seekDraggingRef.current) return;

    event.preventDefault();
    await finishSeek(event.clientX);
  }

function formatTime(seconds) {
    const value = Number(seconds);
    if (!Number.isFinite(value) || value < 0) return "0:00";
    const totalSeconds = Math.floor(value);
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  }


  async function playOfflineSong(song, keepExpanded = false) {
    if (!song?.offlineFileName) {
      throw new Error('This offline song is not available.');
    }

    try {
      const result = await Filesystem.getUri({
        path: `offline/${song.offlineFileName}`,
        directory: 'DATA'
      });

      if (!result?.uri) {
        throw new Error('Unable to access the offline song.');
      }

      await startSong(
        {
          ...song,
          uri: result.uri,
          artwork: song.artworkUrl || song.artwork
        },
        keepExpanded
      );
    } catch (error) {
      console.error('Offline playback error:', error);
      alert(
        'Unable to play this offline song.\n\nDetails: ' +
        (error?.message || String(error))
      );
    }
  }

  async function loadRecentlyPlayed(userId) {
    if (!userId) {
      setRecentlyPlayedSongs([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('recently_played')
        .select(`
          song_id,
          played_at,
          songs (*)
        `)
        .eq('listener_id', userId)
        .order('played_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      const songs = await Promise.all(
        (data || []).map(async row => {
          const song = row.songs;

          if (!song) return null;

          let audioUrl = null;
          let artworkUrl = null;

          if (song.audio_url) {
            const { data: audioData } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.audio_url, 3600);

            audioUrl = audioData?.signedUrl || null;
          }

          if (song.artwork_url) {
            const { data: artworkData } =
              await supabase.storage
                .from('music')
                .createSignedUrl(song.artwork_url, 3600);

            artworkUrl = artworkData?.signedUrl || null;
          }

          return {
            ...song,
            audioUrl,
            artworkUrl,
            recentlyPlayedAt: row.played_at
          };
        })
      );

      setRecentlyPlayedSongs(songs.filter(Boolean));
    } catch (error) {
      console.error(
        'Unable to load recently played:',
        error.message
      );
      setRecentlyPlayedSongs([]);
    }
  }

  async function recordRecentlyPlayed(song) {
    console.log('RECENTLY PLAYED SONG OBJECT:', song);

    if (!song?.id) {
      console.error('RECENTLY PLAYED FAILED: song has no id', song);
      return;
    }

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError) {
        throw new Error(userError.message);
      }

      if (!user) {
        console.log('Recently Played: no signed-in listener');
        return;
      }

      if (user.user_metadata?.accountType === 'artist') {
        console.log('Recently Played: artist account skipped');
        return;
      }

      const playedAt = new Date().toISOString();

      const { error } = await supabase
        .from('recently_played')
        .upsert(
          {
            listener_id: user.id,
            song_id: song.id,
            played_at: playedAt
          },
          {
            onConflict: 'listener_id,song_id'
          }
        );

      if (error) {
        console.error('RECENTLY PLAYED SUPABASE ERROR:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw new Error(error.message);
      }

      console.log('RECENTLY PLAYED SAVED SUCCESSFULLY:', {
        userId: user.id,
        songId: song.id,
        title: song.title
      });

      setRecentlyPlayedSongs(current => [
        {
          ...song,
          recentlyPlayedAt: playedAt
        },
        ...current.filter(item => item?.id !== song.id)
      ]);
    } catch (error) {
      console.error(
        'Recently Played recording failed:',
        error.message
      );
    }
  }

  async function startSong(song, keepExpanded = false, autoPlay = true) {
    setIsSongLoading(true);
    const playbackId = crypto.randomUUID();
    playbackIdRef.current = playbackId;
    streamRecordedRef.current = null;
  endedPlaybackIdRef.current = null;

    setPlaying(song);
    void recordRecentlyPlayed(song);

    if (!keepExpanded) {
      setExpandedPlayer(false);
    }

    setCurrentTime(0);
    setDuration(Number(song?.duration || 0) / 1000);

    if (!song?.uri) {
      setIsPlaying(false);
      setIsSongLoading(false);
      return;
    }

    try {
      const isOnlineSong = onlineSongs.some(
        item => item?.audioUrl === song?.uri
      );

      const activeQueue = activeQueueRef.current || [];
      const songIsInActiveQueue = activeQueue.some(
        item => item?.uri === song.uri
      );
      const reuseActiveQueue = !isOnlineSong && !(Array.isArray(song.playbackQueue) && song.playbackQueue.length > 0) && songIsInActiveQueue;

      let queue;

      if (Array.isArray(song.playbackQueue) && song.playbackQueue.length > 0) {
        queue = song.playbackQueue
          .map(item => ({
            ...item,
            uri: item?.uri || item?.audioUrl || item?.audio_url || '',
            title: item?.title || 'Unknown Song',
            artist: item?.artist || song.artist || 'Unknown Artist',
            album: item?.album || song.album || 'Bashdat Plays',
            artwork: item?.artwork || item?.artworkUrl || song.artwork || ''
          }))
          .filter(item => item.uri);

        activeQueueRef.current = queue;
      } else if (reuseActiveQueue) {
        queue = activeQueue;
      } else {
        const sourceList = isOnlineSong ? onlineSongs : deviceMusic;

        queue = sourceList
          .map(item => {
            if (isOnlineSong) {
              return {
                ...item,
                uri: item?.audioUrl || '',
                title: item?.title || 'Unknown Song',
                artist: item?.artist || 'Unknown Artist',
                album: item?.genre || 'Bashdat Plays',
                artwork: item?.artworkUrl || ''
              };
            }

            return {
              ...item,
              uri: item?.uri || '',
              title: item?.title || 'Unknown Song',
              artist: item?.artist || 'Unknown Artist',
              album: item?.album || '',
              artwork: item?.artwork || ''
            };
          })
          .filter(item => item.uri);

        activeQueueRef.current = queue;
      }

      const nativeQueue = queue.map(item => ({
        uri: item.uri,
        title: item.title,
        artist: item.artist,
        album: item.album
      }));

      const startIndex = queue.findIndex(item => item.uri === song.uri);

      if (!Capacitor.isNativePlatform()) {
        if (webAudioRef.current) {
          webAudioRef.current.pause();
          webAudioRef.current.onended = null;
        }

        const audio = new Audio(song.uri);
        audio.preload = 'auto';
        webAudioRef.current = audio;

        const updateWebAudioDuration = () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setDuration(audio.duration);
          }
        };

        audio.onloadedmetadata = updateWebAudioDuration;
        audio.ondurationchange = updateWebAudioDuration;
        audio.oncanplay = updateWebAudioDuration;

        audio.ontimeupdate = () => {
          updateWebAudioDuration();
          setCurrentTime(audio.currentTime || 0);
        };

        audio.onplay = () => setIsPlaying(true);
        audio.onpause = () => setIsPlaying(false);

        audio.onended = () => {
          if (repeatMode === 'one') {
            audio.currentTime = 0;
            audio.play().catch(error => {
              console.error('Browser audio replay error:', error);
            });
          } else {
            playNext();
          }
        };

        if (autoPlay) await audio.play();
      } else if (reuseActiveQueue && startIndex >= 0) {
        await DeviceMusic.playQueueIndex({
          index: startIndex,
          shuffleEnabled,
          repeatMode
        });
      } else if (nativeQueue.length > 0 && startIndex >= 0) {
        await DeviceMusic.setQueue({
          songs: nativeQueue,
          startIndex,
          shuffleEnabled,
          repeatMode
        });
      } else {
        await DeviceMusic.play({
          uri: song.uri,
          title: song.title,
          artist: song.artist,
          album: song.album
        });
      }

      setIsPlaying(Capacitor.isNativePlatform() || autoPlay);
    } catch (error) {
      setIsPlaying(false);
      console.error("Native audio playback error:", error);
      alert(
        "Unable to play this song.\n\nDetails: " +
        (error?.message || String(error))
      );
    } finally {
      setIsSongLoading(false);
    }
  }

  async function togglePlayback(e) {
    if (e) e.stopPropagation();

    if (!playing?.uri || isSongLoading) return;

    try {
      if (!Capacitor.isNativePlatform()) {
        const audio = webAudioRef.current;
        if (!audio) return;

        if (isPlaying) {
          audio.pause();
        } else {
          await audio.play();
        }
        return;
      }

      if (isPlaying) {
        await DeviceMusic.pause();
        setIsPlaying(false);
      } else {
        await DeviceMusic.resume();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Playback error:", error);
    }
  }

  async function playNext(e) {
    if (e) e.stopPropagation();
    if (!playing?.uri) return;

    const activeQueue = activeQueueRef.current || [];
    const queueHasCurrentSong = activeQueue.some(
      item => item?.uri === playing.uri
    );

    const isOnlineSong = onlineSongs.some(
      song => song?.audioUrl === playing.uri
    );

    const currentList = queueHasCurrentSong
      ? activeQueue
      : (isOnlineSong ? onlineSongs : deviceMusic);

    if (!currentList.length) return;

    const currentIndex = currentList.findIndex(item =>
      queueHasCurrentSong
        ? item?.uri === playing.uri
        : (isOnlineSong
            ? item?.audioUrl === playing.uri
            : item?.uri === playing.uri)
    );

    if (currentIndex < 0) return;

    let nextIndex;

    if (shuffleEnabled && currentList.length > 1) {
      const availableIndexes = currentList
        .map((_, index) => index)
        .filter(index => index !== currentIndex);

      nextIndex = availableIndexes[
        Math.floor(Math.random() * availableIndexes.length)
      ];
    } else if (currentIndex < currentList.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeatMode === 'all') {
      nextIndex = 0;
    } else {
      setIsPlaying(false);
      return;
    }

    const nextSong = currentList[nextIndex];

    if (queueHasCurrentSong) {
      await startSong({
        ...nextSong,
        uri: nextSong.uri,
        playbackQueue: activeQueue
      }, true);
    } else if (isOnlineSong) {
      await startSong({
        ...nextSong,
        uri: nextSong.audioUrl,
        title: nextSong.title,
        artist: nextSong.artist,
        album: nextSong.genre || 'Bashdat Plays',
        artwork: nextSong.artworkUrl
      }, true);
    } else {
      await startSong(nextSong, true);
    }
  }

  async function playPrevious(e) {
    if (e) e.stopPropagation();
    if (!playing?.uri) return;

    if (currentTime > 3) {
      try {
        if (!Capacitor.isNativePlatform()) {
          if (webAudioRef.current) {
            webAudioRef.current.currentTime = 0;
          }
        } else {
          await DeviceMusic.seekTo({ position: 0 });
        }
        setCurrentTime(0);
      } catch (error) {
        console.error("Previous seek error:", error);
      }
      return;
    }

    const activeQueue = activeQueueRef.current || [];
    const queueHasCurrentSong = activeQueue.some(
      item => item?.uri === playing.uri
    );

    const isOnlineSong = onlineSongs.some(
      song => song?.audioUrl === playing.uri
    );

    const currentList = queueHasCurrentSong
      ? activeQueue
      : (isOnlineSong ? onlineSongs : deviceMusic);

    if (!currentList.length) return;

    const currentIndex = currentList.findIndex(item =>
      queueHasCurrentSong
        ? item?.uri === playing.uri
        : (isOnlineSong
            ? item?.audioUrl === playing.uri
            : item?.uri === playing.uri)
    );

    if (currentIndex > 0) {
      const previousSong = currentList[currentIndex - 1];

      if (queueHasCurrentSong) {
        await startSong({
          ...previousSong,
          uri: previousSong.uri,
          playbackQueue: activeQueue
        }, true);
      } else if (isOnlineSong) {
        await startSong({
          ...previousSong,
          uri: previousSong.audioUrl,
          title: previousSong.title,
          artist: previousSong.artist,
          album: previousSong.genre || 'Bashdat Plays',
          artwork: previousSong.artworkUrl
        }, true);
      } else {
        await startSong(previousSong, true);
      }
    } else if (repeatMode === 'all' && currentList.length > 1) {
      const previousSong = currentList[currentList.length - 1];

      if (queueHasCurrentSong) {
        await startSong({
          ...previousSong,
          uri: previousSong.uri,
          playbackQueue: activeQueue
        }, true);
      } else if (isOnlineSong) {
        await startSong({
          ...previousSong,
          uri: previousSong.audioUrl,
          title: previousSong.title,
          artist: previousSong.artist,
          album: previousSong.genre || 'Bashdat Plays',
          artwork: previousSong.artworkUrl
        }, true);
      } else {
        await startSong(previousSong, true);
      }
    }
  }

  function openPlaylistPicker(song) {
    if (!song) return;

    if (playlists.length === 0) {
      const name = window.prompt("Enter playlist name:");

      if (name && name.trim()) {
        const newPlaylist = {
          id: Date.now().toString(),
          name: name.trim(),
          songs: [song]
        };

        setPlaylists(current => [...current, newPlaylist]);
        setActivePlaylistId(newPlaylist.id);
      }

      return;
    }

    setPlaylistPickerOpen(true);
  }

  function addToPlaylist(song) {
    if (!song) return;

    setPlaylists(currentPlaylists => {
      if (currentPlaylists.length === 0) {
        const newPlaylist = {
          id: Date.now().toString(),
          name: 'My Playlist',
          songs: [song]
        };

        setActivePlaylistId(newPlaylist.id);
        return [newPlaylist];
      }

      const targetId = activePlaylistId || currentPlaylists[0].id;

      return currentPlaylists.map(pl => {
        if (pl.id !== targetId) return pl;

        const alreadyAdded = pl.songs.some(
          item => item?.uri === song?.uri || item?.id === song?.id
        );

        if (alreadyAdded) return pl;

        return {
          ...pl,
          songs: [...pl.songs, song]
        };
      });
    });
  }

  function goBack() {
    if (publicArtistOpen) {
      if (navigationStack.length > 1) {
        const previousScreen = navigationStack[navigationStack.length - 2];

        setNavigationStack(prev => prev.slice(0, -1));
        setPublicArtistOpen(false);
        setPublicArtist(null);

        if (['Discover', 'Search', 'Charts', 'Library', 'Profile'].includes(previousScreen)) {
          setTab(previousScreen);
        }

        return;
      }

      setPublicArtistOpen(false);
      setPublicArtist(null);
      return;
    }

    if (navigationStack.length > 1) {
      const previousScreen = navigationStack[navigationStack.length - 2];

      navigateBack();

      if (previousScreen === 'ArtistProfile') {
        setPublicArtistOpen(true);
        return;
      }
    }

    if (accountInfoOpen) {
      setAccountInfoOpen(false);
      return;
    }

    if (expandedPlayer) {
      setExpandedPlayer(false);
      return;
    }

    if (searchOpen) {
      setSearchOpen(false);
      return;
    }

    if (changePasswordOpen) {
      setChangePasswordOpen(false);
      return;
    }

    if (settings) {
      setSettings(false);
      return;
    }

    if (showSignIn) {
      setShowSignIn(false);
      return;
    }

    if (artistProfileEditOpen) {
      setArtistProfileEditOpen(false);
      return;
    }

    if (artistReleaseOpen) {
      setArtistReleaseOpen(false);
      return;
    }

    if (artistMusicOpen) {
      setArtistMusicOpen(false);
      return;
    }

    if (artistProfileOpen) {
      setArtistProfileOpen(false);
      return;
    }

    if (artistAnalyticsOpen) {
      setArtistAnalyticsOpen(false);
      return;
    }

    if (artistAudienceOpen) {
      setArtistAudienceOpen(false);
      return;
    }

    if (artistEarningsOpen) {
      setArtistEarningsOpen(false);
      return;
    }

    if (artistOpen) {
      setArtistOpen(false);
      setArtistAuth(null);
      return;
    }

    setTab('Discover');
  }

  if (!initialMusicLoadComplete) {
    return (
      <div className="brandSplash" role="status" aria-live="polite">
        <div className="brandSplashContent">
          <img
            src={bashdatSplash}
            alt="Bashdat Plays"
            className="brandSplashArtwork"
          />
          <div className="brandSplashCompany">
            <span>from</span>
            <img src={notilCLogo} alt="NOTIL C" />
          </div>
          <div className="brandSplashLoading">
            <span className="brandSplashSpinner" />
            <span>Loading your music...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <audio ref={audioRef} />

      {!artistOpen && !publicArtistOpen && (
        <header>
          <div className="logo">
            BASHDAT <span>PLAYS</span>
          </div>

        </header>
      )}

      <main key={tab} className="tabTransition">

        {tab === 'Home' && !artistOpen && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">THE WORLD IS LISTENING</p>
                <h1>Discover music.<br /><em>Watch artists rise.</em></h1>
                <p className="sub">
                  A global home for artists, listeners and the next #1.
                </p>

                {onlineSongs.length > 0 && onlineSongs[0]?.audioUrl ? (
                  <button
                    onClick={() => startSong({
                      ...onlineSongs[0],
                      uri: onlineSongs[0].audioUrl,
                      title: onlineSongs[0].title,
                      artist: onlineSongs[0].artist,
                      album: 'Bashdat Plays',
                      artwork: onlineSongs[0].artworkUrl
                    })}
                    className="primary"
                  >
                    ▶ Play Latest Release
                  </button>
                ) : null}
              </div>

              <div className="heroBadge">
                #1<br /><small>GLOBAL</small>
              </div>
            </section>

            <Section
              title="Latest Releases"
              action="View all"
              onAction={() => setTab('Discover')}
            >
              {onlineSongs.length > 0 ? (
                <div className="cards">
                  {onlineSongs.slice(0, 4).map(song => (
                    <Track
                      key={song.id}
                      a={{
                        name: song.artist || 'Unknown Artist',
                        song: song.title || 'Unknown Song',
                        artwork: song.artworkUrl
                      }}
                      onPlay={() => {
                        if (!song.audioUrl) {
                          alert('This song is not available for playback yet.');
                          return;
                        }

                        startSong({
                          ...song,
                          uri: song.audioUrl,
                          title: song.title,
                          artist: song.artist,
                          album: 'Bashdat Plays',
                          artwork: song.artworkUrl
                        });
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div>♫</div>
                  <h2>No releases yet</h2>
                  <p>Published artist releases will appear here.</p>
                </div>
              )}
            </Section>

            <Section title="Rising Artists">
              <div className="rise">
                <div className="riseNum">#387 → #1</div>
                <div>
                  <b>Every artist has a journey.</b>
                  <p>Climb the chart from unknown to global.</p>
                </div>
              </div>
            </Section>

            <Section title="AI Music">
              <div className="aiMusicCard">
                <div className="aiMusicGlow"></div>

                <div className="aiMusicIcon">✦</div>

                <div className="aiMusicContent">
                  <div className="aiMusicLabel">BASHDAT PLAYS AI</div>
                  <b>Create beyond the ordinary.</b>
                  <p>
                    Explore AI-generated, AI-assisted and experimental music
                    made for a new generation of sound.
                  </p>

                  <button
                    className="aiMusicButton"
                    onClick={() => setTab('Charts')}
                  >
                    Explore AI Music <span>→</span>
                  </button>
                </div>
              </div>
            </Section>

            <Section title="For Artists">
              <div className="forArtistsCard">
                <div className="forArtistsIcon">🎤</div>

                <div className="forArtistsContent">
                  <b>Build your music career</b>
                  <p>
                    Join Bashdat Plays as an artist. Create your artist profile,
                    manage your music and reach listeners around the world.
                  </p>

                  <button
                    className="primary"
                    onClick={() => {
                      setArtistOpen(true);
                      setArtistAuth(null);
                    }}
                  >
                    Enter For Artists →
                  </button>
                </div>
              </div>
            </Section>
          </>
        )}

        {artistOpen && !artistAudienceOpen && !artistEarningsOpen && (
          <section className="artistPortal">
            <button
              className="artistBack artistPortalBack"
              type="button"
              onClick={() => {
                setArtistOpen(false);
                setArtistAuth(null);
                setArtistMusicOpen(false);
                setArtistProfileOpen(false);
                setArtistAnalyticsOpen(false);
                setArtistAudienceOpen(false);
                setArtistEarningsOpen(false);
                setTab('Profile');
              }}
            >
              ← Back to Profile
            </button>

            <div className="artistPortalHero">
              <div className="artistPortalIcon">🎤</div>
              <p className="eyebrow">BASHDAT PLAYS FOR ARTISTS</p>
              <h1>Turn your music<br /><em>into a journey.</em></h1>
              <p className="sub">
                Create your artist presence, manage your music and connect
                with listeners through Bashdat Plays.
              </p>
            </div>

            {!artistAccount && (!artistAuth ? (
              <div className="artistAuthChoices">
                <button
                  className="artistAuthCard"
                  onClick={() => setArtistAuth('signin')}
                >
                  <span className="artistAuthIcon">→</span>
                  <span>
                    <b>Artist Sign In</b>
                    <small>Already have an artist account?</small>
                  </span>
                </button>

                <button
                  className="artistAuthCard"
                  onClick={() => setArtistAuth('create')}
                >
                  <span className="artistAuthIcon">＋</span>
                  <span>
                    <b>Create Artist Account</b>
                    <small>Start your journey on Bashdat Plays.</small>
                  </span>
                </button>
              </div>
            ) : (
              <div className="artistAuthPanel">
                <button
                  className="artistBack"
                  onClick={() => setArtistAuth(null)}
                >
                  ← For Artists
                </button>

                <h2>
                  {artistAuth === 'signin'
                    ? 'Artist Sign In'
                    : 'Create Artist Account'}
                </h2>

                <p>
                  {artistAuth === 'signin'
                    ? 'Sign in to manage your Bashdat Plays artist profile.'
                    : 'Create your artist account and start building your presence.'}
                </p>

                <label>
                  Email
                  <input
      type="email"
      placeholder="artist@email.com"
      value={artistAuthEmail}
      onChange={(e) => setArtistAuthEmail(e.target.value)}
    />
                </label>

                <label>
                  Password
                  <input
      type="password"
      placeholder="Enter password"
      value={artistAuthPassword}
      onChange={(e) => setArtistAuthPassword(e.target.value)}
    />
                </label>

                {artistAuth === 'create' && (
                  <>
                  <label>
                    Artist Name
                    <input
  type="text"
  placeholder="Your artist name"
  value={artistAuthName}
  onChange={(e) => setArtistAuthName(e.target.value)}
/>
                  </label>
                  <label>
                    Country
                    <select
                      value={artistAuthCountry}
                      onChange={(e) => setArtistAuthCountry(e.target.value)}
                      required
                    >
                      <option value="">Select your country</option>
                      {COUNTRY_OPTIONS.map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </label>
                  </>
                )}

                <button
                  className="primary artistContinue"
                  onClick={async () => {
                    const email = artistAuthEmail.trim().toLowerCase();
                    const password = artistAuthPassword;
                    const name = artistAuthName.trim();

                    if (!email || !password) {
                      alert('Please enter your email and password.');
                      return;
                    }

                    if (artistAuth === 'create') {
                      if (!name) {
                        alert('Please enter your artist name.');
                        return;
                      }

                      if (!artistAuthCountry) {
                        alert('Please select your country.');
                        return;
                      }

                      if (password.length < 6) {
                        alert('Password must be at least 6 characters.');
                        return;
                      }

                      let user = null;

                      const { data: sessionResult, error: sessionError } =
                        await supabase.auth.getSession();

                      if (sessionError) {
                        alert(sessionError.message);
                        return;
                      }

                      const currentUser = sessionResult?.session?.user;

                      if (
                        currentUser &&
                        currentUser.email?.toLowerCase() === email
                      ) {
                        const { data, error } =
                          await supabase.auth.updateUser({
                            data: { artistName: name, accountType: 'artist', country: artistAuthCountry }
                          });

                        if (error) {
                          alert(error.message);
                          return;
                        }

                        user = data?.user;
                      } else {
                        const { data: loginData, error: loginError } =
                          await supabase.auth.signInWithPassword({
                            email,
                            password
                          });

                        if (!loginError && loginData?.user) {
                          const { data, error } =
                            await supabase.auth.updateUser({
                              data: { artistName: name, accountType: 'artist', country: artistAuthCountry }
                            });

                          if (error) {
                            alert(error.message);
                            return;
                          }

                          user = data?.user;
                        } else {
                          const { data, error } =
                            await supabase.auth.signUp({
                              email,
                              password,
                              options: {
                                emailRedirectTo: 'musicworld://auth/callback',
                                data: { artistName: name, accountType: 'artist', country: artistAuthCountry }
                              }
                            });

                          if (error) {
                            alert(error.message);
                            return;
                          }

                          if (!data?.user) {
                            alert('Account creation could not be completed.');
                            return;
                          }

                          if (!data.session) {
                            if (
                              Array.isArray(data.user.identities) &&
                              data.user.identities.length === 0
                            ) {
                              alert(
                                'An account with this email may already exist. Choose Artist Sign In and use the correct password. If it is a listener account, signing in will upgrade it to an artist account.'
                              );
                            } else {
                              alert(
                                'Artist account created. Please confirm your email, then choose Artist Sign In to activate your account.'
                              );
                            }

                            setArtistAuth('signin');
                            setArtistAuthPassword('');
                            return;
                          }

                          user = data.user;
                        }
                      }

                      if (!user) {
                        alert('Artist account could not be activated. Please try signing in.');
                        return;
                      }

                      const account = {
                        id: user.id,
                        email: user.email || email,
                        artistName:
                          user.user_metadata?.artistName || name,
                        country: user.user_metadata?.country || artistAuthCountry,
                        createdAt:
                          user.created_at || new Date().toISOString(),
                        verified: Boolean(user.email_confirmed_at)
                      };

                      setArtistAccount(account);
                      localStorage.setItem(
                        'musicWorldArtistAccount',
                        JSON.stringify(account)
                      );

                      setArtistAuthEmail('');
                      setArtistAuthPassword('');
                      setArtistAuthName('');
                      setArtistAuth(null);

                      alert('Artist account activated successfully.');
                      return;
                    }

                    const { data, error } =
                      await supabase.auth.signInWithPassword({
                        email,
                        password
                      });

                    if (error) {
                      alert(error.message);
                      return;
                    }

                    const user = data?.user;

                    if (!user) {
                      alert('Artist sign in could not be completed.');
                      return;
                    }

                    setArtistAccount({
                      id: user.id,
                      email: user.email || email,
                      artistName:
                        user.user_metadata?.artistName ||
                        'Bashdat Plays Artist',
                      createdAt:
                        user.created_at ||
                        new Date().toISOString(),
                      verified: true
                    });

                    setArtistAuthEmail('');
                    setArtistAuthPassword('');
                    setArtistAuth(null);

                    alert('Artist sign in successful.');
                  }}
                >
                  {artistAuth === 'signin'
                    ? 'Sign In'
                    : 'Create Artist Account'}
                </button>
              </div>
            ))
            }

            {!artistMusicOpen && !artistProfileOpen &&
              !artistAnalyticsOpen && !artistAudienceOpen &&
              !artistEarningsOpen && (
            <div className="artistDashboardPreview">
              <div className="artistDashboardHeader">
                <div>
                  <span className="artistDashboardLabel">ARTIST STUDIO</span>
                  <h2>{artistAccount?.artistName || 'Your Bashdat Plays'}</h2>
                  <p>
                    {artistAccount?.email
                      ? artistAccount.email
                      : 'Everything you need to build your music journey.'}
                  </p>
                </div>

                <div className="artistDashboardAvatar">🎤</div>
              </div>

              <div className="artistStatsGrid">
                <div className="artistStatCard">
                  <span>▶</span>
                  <b>{artistStreamCount}</b>
                  <small>Total Plays</small>
                </div>

                <div className="artistStatCard">
                  <span>👥</span>
                  <b>{artistListenerCount}</b>
                  <small>Listeners</small>
                </div>

                <div className="artistStatCard">
                  <span>🎵</span>
                  <b>0</b>
                  <small>Releases</small>
                </div>

                <div className="artistStatCard">
                  <span>💰</span>
                  <b>$0.00</b>
                  <small>Earnings</small>
                </div>
              </div>

              <div className="artistDashboardGrid">
                <button
                  className="artistDashboardCard"
                  onClick={() => openArtistSection('music')}
                >
                  <span className="artistDashboardCardIcon">🎵</span>
                  <span>
                    <b>Music</b>
                    <small>Upload and manage your releases.</small>
                  </span>
                  <strong>→</strong>
                </button>

                <button
                  className="artistDashboardCard"
                  onClick={() => openArtistSection('profile')}
                >
                  <span className="artistDashboardCardIcon">👤</span>
                  <span>
                    <b>Artist Profile</b>
                    <small>Build your public artist presence.</small>
                  </span>
                  <strong>→</strong>
                </button>

                <button
                  className="artistDashboardCard"
                  onClick={() => openArtistSection('analytics')}
                >
                  <span className="artistDashboardCardIcon">📊</span>
                  <span>
                    <b>Analytics</b>
                    <small>Understand how your music is performing.</small>
                  </span>
                  <strong>→</strong>
                </button>

                <button
                  className="artistDashboardCard"
                  onClick={() => openArtistSection('audience')}
                >
                  <span className="artistDashboardCardIcon">👥</span>
                  <span>
                    <b>Audience</b>
                    <small>See how listeners discover your music.</small>
                  </span>
                  <strong>→</strong>
                </button>

                <button
                  className="artistDashboardCard"
                  onClick={() => openArtistSection('earnings')}
                >
                  <span className="artistDashboardCardIcon">💰</span>
                  <span>
                    <b>Earnings</b>
                    <small>Track future royalties and revenue.</small>
                  </span>
                  <strong>→</strong>
                </button>
              </div>

              <div className="artistDashboardNotice">
                <span>✦</span>
                <div>
                  <b>Your artist journey starts here.</b>
                  <small>
                    Music uploads, analytics, audience insights and earnings
                    will become available as the artist system is connected.
                  </small>
                </div>
              </div>
            </div>
            )}
          </section>
        )}

        {artistEarningsOpen && (
  <section className="artistEarningsStudio">
    <div className="artistEarningsHeader">
      <button
        className="artistBack"
        onClick={() => setArtistEarningsOpen(false)}
      >
        ← Artist Dashboard
      </button>

      <span className="artistDashboardLabel">ARTIST STUDIO</span>
      <h1>Earnings</h1>
      <p>
        Track future royalties and revenue from your Bashdat Plays releases.
      </p>
    </div>

    <div className="artistEarningsHero">
      <div>
        <span className="artistEarningsLabel">AVAILABLE EARNINGS</span>
        <strong>$0.00</strong>
        <small>No earnings available yet</small>
      </div>

      <div className="artistEarningsIcon">💰</div>
    </div>

    <div className="artistEarningsStats">
      <div>
        <span>💵</span>
        <b>$0.00</b>
        <small>Total Earnings</small>
      </div>

      <div>
        <span>⏳</span>
        <b>$0.00</b>
        <small>Pending</small>
      </div>

      <div>
        <span>🎵</span>
        <b>{artistReleaseCount}</b>
        <small>Releases</small>
      </div>

      <div>
        <span>▶</span>
        <b>0</b>
        <small>Plays</small>
      </div>
    </div>

    <div className="artistEarningsSection">
      <div className="artistEarningsSectionTitle">
        <div>
          <h2>Revenue Overview</h2>
          <small>Your Bashdat Plays earnings activity</small>
        </div>
      </div>

      <div className="artistRevenueChart">
        <div className="artistRevenueBars">
          <span style={{ height: '12%' }}></span>
          <span style={{ height: '20%' }}></span>
          <span style={{ height: '9%' }}></span>
          <span style={{ height: '16%' }}></span>
          <span style={{ height: '25%' }}></span>
          <span style={{ height: '14%' }}></span>
          <span style={{ height: '18%' }}></span>
        </div>

        <div className="artistRevenueEmpty">
          <b>No revenue data yet</b>
          <small>
            Earnings activity will appear once your releases begin
            generating eligible revenue.
          </small>
        </div>
      </div>
    </div>

    <div className="artistEarningsSection">
      <div className="artistEarningsSectionTitle">
        <div>
          <h2>Payment Information</h2>
          <small>Manage future payout details</small>
        </div>
      </div>

      <div className="artistPaymentCard">
        <span>🏦</span>
        <div>
          <b>Payment method</b>
          <small>No payment method connected</small>
        </div>
        <strong>→</strong>
      </div>
    </div>

    <div className="artistEarningsNotice">
      <span>✦</span>
      <div>
        <b>Earnings will activate with the artist system.</b>
        <small>
          Revenue tracking, royalty calculations and payout management
          will be connected when Bashdat Plays artist accounts and
          distribution are implemented.
        </small>
      </div>
    </div>
  </section>
)}

{artistAudienceOpen && (
  <section className="artistAudienceStudio">
    <div className="artistAudienceHeader">
      <button
        className="artistBack"
        onClick={() => setArtistAudienceOpen(false)}
      >
        ← Artist Dashboard
      </button>

      <span className="artistDashboardLabel">ARTIST STUDIO</span>
      <h1>Audience</h1>
      <p>
        Learn where your listeners come from and how they discover your music.
      </p>
    </div>

    <div className="artistAudienceStats">
      <div>
        <span>👥</span>
        <b>{artistListenerCount}</b>
        <small>Total Listeners</small>
      </div>

      <div>
        <span>↗</span>
        <b>0%</b>
        <small>Growth</small>
      </div>

      <div>
        <span>▶</span>
        <b>{artistStreamCount}</b>
        <small>Total Plays</small>
      </div>

      <div>
        <span>🌍</span>
        <b>0</b>
        <small>Countries</small>
      </div>
    </div>

    <div className="artistAudienceCard">
      <div className="artistAudienceCardHeader">
        <div>
          <h2>Listener Growth</h2>
          <small>Audience over time</small>
        </div>
        <span>0 listeners</span>
      </div>

      <div className="artistAudienceGraph">
        <div className="artistAudienceGraphLines"></div>

        <div className="artistAudienceEmpty">
          <span>👥</span>
          <b>No audience data yet</b>
          <small>
            Listener growth will appear here after your music starts
            reaching people.
          </small>
        </div>
      </div>
    </div>

    <div className="artistAudienceSection">
      <div className="artistAudienceSectionTitle">
        <div>
          <h2>Top Countries</h2>
          <small>Where your listeners are located</small>
        </div>
      </div>

      <div className="artistAudienceList">
        <div>
          <span className="artistAudienceFlag">🌍</span>
          <div>
            <b>No listener data yet</b>
            <small>Countries will appear as your audience grows.</small>
          </div>
          <strong>—</strong>
        </div>
      </div>
    </div>

    <div className="artistAudienceSection">
      <div className="artistAudienceSectionTitle">
        <div>
          <h2>How Listeners Discover You</h2>
          <small>Bashdat Plays discovery sources</small>
        </div>
      </div>

      <div className="artistDiscoveryGrid">
        <div>
          <span>🔎</span>
          <b>Search</b>
          <small>0 listeners</small>
        </div>

        <div>
          <span>🎵</span>
          <b>Music</b>
          <small>0 listeners</small>
        </div>

        <div>
          <span>📈</span>
          <b>Charts</b>
          <small>0 listeners</small>
        </div>

        <div>
          <span>✨</span>
          <b>Discover</b>
          <small>0 listeners</small>
        </div>
      </div>
    </div>

    <div className="artistAudienceNotice">
      <span>✦</span>
      <div>
        <b>Your audience will grow with your music.</b>
        <small>
          Listener locations, discovery sources and audience trends
          will become available once the artist system is connected.
        </small>
      </div>
    </div>
  </section>
)}

{artistAnalyticsOpen && (
  <section className="artistAnalyticsStudio">
    <div className="artistAnalyticsHeader">
      <button
        className="artistBack"
        onClick={() => setArtistAnalyticsOpen(false)}
      >
        ← Artist Dashboard
      </button>

      <span className="artistDashboardLabel">ARTIST STUDIO</span>
      <h1>Analytics</h1>
      <p>
        Understand how listeners discover and engage with your music.
      </p>
    </div>

    <div className="artistAnalyticsRange">
      {['Overview', '7 Days', '30 Days', 'All Time'].map((range) => (
        <button
          key={range}
          className={artistAnalyticsRange === range ? 'artistAnalyticsRangeActive' : ''}
          onClick={() => setArtistAnalyticsRange(range)}
        >
          {range}
        </button>
      ))}
    </div>

    <div className="artistAnalyticsStats">
      <div>
        <span>▶</span>
        <b>{artistStreamCount}</b>
        <small>Total Plays</small>
      </div>

      <div>
        <span>👥</span>
        <b>{artistListenerCount}</b>
        <small>Listeners</small>
      </div>

      <div>
        <span>⏱</span>
        <b>0</b>
        <small>Listening Time</small>
      </div>

      <div>
        <span>🎵</span>
        <b>{artistReleaseCount}</b>
        <small>Releases</small>
      </div>
    </div>

    <div className="artistAnalyticsChart">
      <div className="artistAnalyticsChartHeader">
        <div>
          <h2>Music Performance</h2>
          <small>Plays over time</small>
        </div>
        <span>{artistStreamCount} plays</span>
      </div>

      <div className="artistAnalyticsGraph">
        <div className="artistGraphLine lineOne"></div>
        <div className="artistGraphLine lineTwo"></div>
        <div className="artistGraphLine lineThree"></div>

        {artistAnalyticsData.length > 0 ? (
          <svg
            className="artistAnalyticsSvg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <polyline
              className="artistAnalyticsPolyline"
              points={artistAnalyticsData
                .map((item, index) => {
                  const maxPlays = Math.max(
                    ...artistAnalyticsData.map((entry) => entry.plays),
                    1
                  );

                  const x =
                    artistAnalyticsData.length === 1
                      ? 50
                      : (index / (artistAnalyticsData.length - 1)) * 100;

                  const y = 95 - (item.plays / maxPlays) * 80;

                  return `${x},${y}`;
                })
                .join(' ')}
            />
          </svg>
        ) : (
          <div className="artistGraphEmpty">
            <span>📈</span>
            <b>No data yet</b>
            <small>
              Your performance data will appear after your music
              starts reaching listeners.
            </small>
          </div>
        )}
      </div>
    </div>

    <div className="artistAnalyticsSection">
      <div className="artistAnalyticsSectionTitle">
        <div>
          <h2>Top Releases</h2>
          <small>Your most-played music</small>
        </div>
      </div>

      <div className="artistAnalyticsEmpty">
        <span>🎵</span>
        <div>
          <b>No releases yet</b>
          <small>Upload music to start tracking performance.</small>
        </div>
      </div>
    </div>

    <div className="artistAnalyticsSection">
      <div className="artistAnalyticsSectionTitle">
        <div>
          <h2>Listener Insights</h2>
          <small>Understand your audience</small>
        </div>
      </div>

      <div className="artistInsightGrid">
        <div>
          <span>🌍</span>
          <b>Top Countries</b>
          <small>No listener data yet</small>
        </div>

        <div>
          <span>📱</span>
          <b>Discovery</b>
          <small>No discovery data yet</small>
        </div>

        <div>
          <span>❤️</span>
          <b>Engagement</b>
          <small>No engagement data yet</small>
        </div>
      </div>
    </div>

    <div className="artistAnalyticsNotice">
      <span>✦</span>
      <div>
        <b>Analytics will grow with your music.</b>
        <small>
          Real-time plays, listener insights and performance trends
          will become available once the artist music system is connected.
        </small>
      </div>
    </div>
  </section>
)}

{artistProfileOpen && (
  <section className="artistProfileStudio">
    <div className="artistProfileHeader">
      <button
        className="artistBack"
        onClick={() => setArtistProfileOpen(false)}
      >
        ← Artist Dashboard
      </button>

      <span className="artistDashboardLabel">ARTIST STUDIO</span>
      <h1>Artist Profile</h1>
      <p>
        Build the public identity listeners will see on Bashdat Plays.
      </p>
    </div>

    <div
  className="artistProfilePreview"
  onClick={() => openPublicArtist({
    ...artistProfile,
    id: artistProfile.id || artistAccount?.id,
    name: artistProfile.name || artistAccount?.artistName || 'Artist',
    artistName: artistProfile.name || artistAccount?.artistName || 'Artist',
    verified: artistAccount?.verified === true,
    monthlyListeners: artistProfile.monthlyListeners || 0
  })}
  role="button"
  tabIndex="0"
  onKeyDown={e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.currentTarget.click();
    }
  }}
>
      <div className="artistProfileAvatar">
        {artistProfile.photo?.uri ? (
          <img
            src={artistProfile.photo.uri}
            alt={artistProfile.name || artistAccount?.artistName || 'Artist'}
          />
        ) : (
          '🎤'
        )}
      </div>

      <div className="artistProfileIdentity">
        <span className="artistProfileTag">ARTIST</span>
        <h2>{artistProfile.name || artistAccount?.artistName || 'Your Artist Name'}</h2>
        <p>
          {artistProfile.country || 'Country not set'}
          {' • '}
          {artistProfile.genre || 'Genre not set'}
        </p>
      </div>

      <button
        className="artistProfileEdit"
        onClick={() => {
          setArtistProfileName(
            artistProfile.name || artistAccount?.artistName || ''
          );
          setArtistProfileGenre(artistProfile.genre || '');
          setArtistProfileCountry(artistProfile.country || '');
          setArtistProfileBio(artistProfile.bio || '');
          setArtistProfileEditOpen(true);
        }}
      >
        Edit Profile
      </button>
    </div>

    {artistProfileEditOpen ? (
      <div className="artistProfileSection">
        <div className="artistProfileSectionTitle">
          <div>
            <h2>Edit Profile</h2>
            <small>Update your public artist identity</small>
          </div>
        </div>

        <div className="artistProfileFields">
          <label>
            Artist Name
            <input
              type="text"
              value={artistProfileName}
              onChange={(e) => setArtistProfileName(e.target.value)}
              placeholder="Your artist name"
            />
          </label>

          <label>
            Genre
            <input
              type="text"
              value={artistProfileGenre}
              onChange={(e) => setArtistProfileGenre(e.target.value)}
              placeholder="Afrobeats, Amapiano, Hip-Hop..."
            />
          </label>

          <label>
            Country
            <input
              type="text"
              value={artistProfileCountry}
              onChange={(e) => setArtistProfileCountry(e.target.value)}
              placeholder="Your country"
            />
          </label>

          <label>
            Bio
            <textarea
              value={artistProfileBio}
              onChange={(e) => setArtistProfileBio(e.target.value)}
              placeholder="Tell listeners about yourself and your music..."
              rows="5"
            />
          </label>
        </div>

        <div className="artistProfileActions">
          <button
            className="artistBack"
            onClick={() => setArtistProfileEditOpen(false)}
          >
            Cancel
          </button>

          <button
            className="primary"
            onClick={async () => {
              const name = artistProfileName.trim();

              if (!name) {
                alert('Please enter your artist name.');
                return;
              }

              if (!artistAccount?.id) {
                alert('Please sign in to your artist account first.');
                return;
              }

              const profile = {
                name,
                genre: artistProfileGenre.trim(),
                country: artistProfileCountry.trim(),
                bio: artistProfileBio.trim(),
                updatedAt: new Date().toISOString()
              };

              const { error } = await supabase
                .from('artist_profiles')
                .upsert({
                  id: artistAccount.id,
                  name: profile.name,
                  genre: profile.genre,
                  country: profile.country,
                  bio: profile.bio,
                  updated_at: profile.updatedAt
                });

              if (error) {
                console.error('Artist profile save error:', error.message);
                alert('Unable to save your artist profile.\\n\\nDetails: ' + error.message);
                return;
              }

              const { error: directoryError } = await supabase
                .from('public_profiles')
                .upsert({
                  id: artistAccount.id,
                  display_name: profile.name,
                  account_type: 'artist',
                  country: profile.country,
                  is_discoverable: true,
                  updated_at: profile.updatedAt
                });

              if (directoryError) {
                console.error('Artist directory update error:', directoryError.message);
              }

              setArtistProfile(profile);
              const persistentProfile = {
                ...profile,
                photo: profile.photo
                  ? {
                      uri: profile.photo_url || profile.photo.uri || '',
                      name: profile.photo.name || '',
                      cachePath: profile.photo.cachePath,
                      cacheName: profile.photo.cacheName,
                      mimeType: profile.photo.mimeType
                    }
                  : profile.photo
              };
              localStorage.setItem(
                'musicWorldArtistProfile',
                JSON.stringify(persistentProfile)
              );

              setArtistProfileEditOpen(false);
              alert('Artist profile updated successfully.');
            }}
          >
            Save Profile
          </button>
        </div>
      </div>
    ) : null}

    {!artistProfileEditOpen && (
    <div className="artistProfileSection">
      <div className="artistProfileSectionTitle">
        <div>
          <h2>Public Profile</h2>
          <small>How listeners discover you</small>
        </div>
      </div>

      <div className="artistProfileFields">
        <div>
          <span>Artist Name</span>
          <b>{artistProfile.name || artistAccount?.artistName || 'Not set yet'}</b>
        </div>

        <div>
          <span>Genre</span>
          <b>{artistProfile.genre || 'Not set yet'}</b>
        </div>

        <div>
          <span>Country</span>
          <b>{artistProfile.country || 'Not set yet'}</b>
        </div>

        <div>
          <span>Bio</span>
          <b>{artistProfile.bio || 'Add your artist story'}</b>
        </div>
      </div>
    </div>
    )}

    {artistSocialOpen && (
      <div className="artistProfileSection">
        <div className="artistProfileSectionTitle">
          <div>
            <h2>Social Links</h2>
            <small>Connect your social presence</small>
          </div>
        </div>

        <div className="artistProfileFields">
          <label>
            Instagram
            <input
              type="text"
              value={artistInstagram}
              onChange={(e) => setArtistInstagram(e.target.value)}
              placeholder="@username"
            />
          </label>

          <label>
            Facebook
            <input
              type="text"
              value={artistFacebook}
              onChange={(e) => setArtistFacebook(e.target.value)}
              placeholder="Profile or page link"
            />
          </label>

          <label>
            TikTok
            <input
              type="text"
              value={artistTikTok}
              onChange={(e) => setArtistTikTok(e.target.value)}
              placeholder="@username"
            />
          </label>

          <label>
            X
            <input
              type="text"
              value={artistX}
              onChange={(e) => setArtistX(e.target.value)}
              placeholder="@username"
            />
          </label>
        </div>

        <div className="artistProfileActions">
          <button
            className="artistBack"
            onClick={() => setArtistSocialOpen(false)}
          >
            Cancel
          </button>

          <button
            className="primary"
            onClick={() => {
              const socialLinks = {
                instagram: artistInstagram.trim(),
                facebook: artistFacebook.trim(),
                tiktok: artistTikTok.trim(),
                x: artistX.trim()
              };

              const updatedProfile = {
                ...artistProfile,
                socialLinks
              };

              setArtistProfile(updatedProfile);

              localStorage.setItem(
                'musicWorldArtistProfile',
                JSON.stringify(updatedProfile)
              );

              setArtistSocialOpen(false);
              alert('Social links updated successfully.');
            }}
          >
            Save Social Links
          </button>
        </div>
      </div>
    )}

    {!artistProfileEditOpen && !artistSocialOpen && (
    <div className="artistProfileSection">
      <div className="artistProfileSectionTitle">
        <div>
          <h2>Audience</h2>
          <small>Your Bashdat Plays audience</small>
        </div>
      </div>

      <div className="artistAudienceStats">
        <div className="artistAudienceStat">
          <strong>{artistFollowerCount}</strong>
          <span>Followers</span>
        </div>
        <div className="artistAudienceStat">
          <strong>{artistListenerCount}</strong>
          <span>Listeners</span>
        </div>
        <div className="artistAudienceStat">
          <strong>{artistStreamCount}</strong>
          <span>Streams</span>
        </div>
      </div>
    </div>
    )}

    {!artistProfileEditOpen && !artistSocialOpen && (
    <div className="artistProfileSection">
      <div className="artistProfileSectionTitle">
        <div>
          <h2>Artist Presence</h2>
          <small>Complete your public identity</small>
        </div>
      </div>

      <div className="artistProfileChecklist">
        <div
          onClick={async () => {
            try {
              let photo;

              if (!Capacitor.isNativePlatform()) {
                const [file] = await pickBrowserFiles('image/*', false);
                if (!file) return;

                photo = {
                  uri: URL.createObjectURL(file),
                  name: file.name || 'artist-photo',
                  mimeType: file.type || 'image/jpeg',
                  file,
                  cacheName: file.name || 'artist-photo'
                };
              } else {
                const result = await DeviceMusic.pickArtwork();

                if (!result?.uri) {
                  alert('No photo was selected.');
                  return;
                }

                const cached = await copySelectedFileToCache(result.uri);

                photo = {
                  uri: result.uri,
                  name: result.name || cached.name || 'artist-photo',
                  cachePath: cached.path,
                  cacheName: cached.name,
                  mimeType: result.mimeType || 'image/jpeg'
                };
              }

              const updatedProfile = {
                ...artistProfile,
                photo
              };

              setArtistProfile(updatedProfile);
              const savedProfile = {
                ...updatedProfile,
                photo: updatedProfile.photo
                  ? {
                      uri: updatedProfile.photo.uri,
                      name: updatedProfile.photo.name,
                      cachePath: updatedProfile.photo.cachePath,
                      cacheName: updatedProfile.photo.cacheName,
                      mimeType: updatedProfile.photo.mimeType
                    }
                  : updatedProfile.photo
              };
              localStorage.setItem(
                'musicWorldArtistProfile',
                JSON.stringify(savedProfile)
              );

              alert('Artist photo updated successfully.');
            } catch (error) {
              alert(
                'Unable to select artist photo.\\n\\nDetails: ' +
                (error?.message || String(error))
              );
            }
          }}
          role="button"
          tabIndex="0"
        >
          <span>{artistProfile.photo?.uri ? '✓' : '○'}</span>
          <b>Artist photo</b>
          <small>
            {artistProfile.photo?.uri
              ? 'Photo selected. Tap to change it.'
              : 'Add a recognizable profile image.'}
          </small>
        </div>

        <div
          onClick={() => {
            setArtistProfileName(
              artistProfile.name || artistAccount?.artistName || ''
            );
            setArtistProfileGenre(artistProfile.genre || '');
            setArtistProfileCountry(artistProfile.country || '');
            setArtistProfileBio(artistProfile.bio || '');
            setArtistProfileEditOpen(true);
          }}
          role="button"
          tabIndex="0"
        >
          <span>{artistProfile.bio?.trim() ? '✓' : '○'}</span>
          <b>Artist bio</b>
          <small>Tell listeners your story and sound.</small>
        </div>

        <div
          onClick={() => {
            setArtistProfileName(
              artistProfile.name || artistAccount?.artistName || ''
            );
            setArtistProfileGenre(artistProfile.genre || '');
            setArtistProfileCountry(artistProfile.country || '');
            setArtistProfileBio(artistProfile.bio || '');
            setArtistProfileEditOpen(true);
          }}
          role="button"
          tabIndex="0"
        >
          <span>
            {artistProfile.genre?.trim() && artistProfile.country?.trim()
              ? '✓'
              : '○'}
          </span>
          <b>Genre & country</b>
          <small>Help listeners understand your music.</small>
        </div>

        <div
          onClick={() => {
            const links = artistProfile.socialLinks || {};
            setArtistInstagram(links.instagram || '');
            setArtistFacebook(links.facebook || '');
            setArtistTikTok(links.tiktok || '');
            setArtistX(links.x || '');
            setArtistSocialOpen(true);
          }}
          role="button"
          tabIndex="0"
        >
          <span>
            {artistProfile.socialLinks &&
            Object.values(artistProfile.socialLinks).some(
              value => value?.trim()
            )
              ? '✓'
              : '○'}
          </span>
          <b>Social links</b>
          <small>Connect your social presence.</small>
        </div>
      </div>

      <div className="artistPresenceSave">
        <button
          type="button"
          className="primary"
          onClick={async () => {
            try {
              if (!artistAccount?.id) {
                alert('Please sign in to your artist account first.');
                return;
              }

              const profileName =
                artistProfile.name?.trim() ||
                artistAccount.artistName?.trim() ||
                '';

              if (!profileName) {
                alert('Please add your artist name first.');
                return;
              }

              const socialLinks = {
                instagram: artistInstagram?.trim() || '',
                facebook: artistFacebook?.trim() || '',
                tiktok: artistTikTok?.trim() || '',
                x: artistX?.trim() || ''
              };

              let photoUrl = artistProfile.photo_url || '';

              if (artistProfile.photo?.cachePath || artistProfile.photo?.file) {
                const fileName =
                  artistProfile.photo.cacheName ||
                  artistProfile.photo.name ||
                  'artist-photo';

                const safeFileName = fileName.replace(
                  /[^a-zA-Z0-9._-]/g,
                  '_'
                );

                const photoPath =
                  `${artistAccount.id}/artist-profile/${Date.now()}-${safeFileName}`;

                await uploadCachedFile(
                  artistProfile.photo.file || artistProfile.photo.cachePath,
                  photoPath,
                  artistProfile.photo.mimeType ||
                    artistProfile.photo.file?.type ||
                    'image/jpeg'
                );

                photoUrl = photoPath;
              }

              const profile = {
                ...artistProfile,
                name: profileName,
                genre: artistProfile.genre?.trim() || '',
                country: artistProfile.country?.trim() || '',
                bio: artistProfile.bio?.trim() || '',
                photo_url: photoUrl,
                socialLinks,
                updatedAt: new Date().toISOString()
              };

              const { error } = await supabase
                .from('artist_profiles')
                .upsert({
                  id: artistAccount.id,
                  name: profile.name,
                  genre: profile.genre,
                  country: profile.country,
                  bio: profile.bio,
                  photo_url: profile.photo_url,
                  updated_at: profile.updatedAt
                });

              if (error) {
                throw new Error(error.message);
              }

              setArtistProfile(profile);

              localStorage.setItem(
                'musicWorldArtistProfile',
                JSON.stringify(profile)
              );

              alert('Artist Presence saved successfully.');
            } catch (error) {
              console.error('Artist Presence save error:', error);
              alert(
                'Unable to save Artist Presence.\n\nDetails: ' +
                (error?.message || String(error))
              );
            }
          }}
        >
          Save Artist Presence
        </button>
      </div>
    </div>
    )}

    {!artistProfileEditOpen && (
    <div className="artistProfileNotice">
      <span>✦</span>
      <div>
        <b>Your artist identity starts here.</b>
        <small>
          Profile editing, verification and public artist pages will
          be connected when the artist account system is added.
        </small>
      </div>
    </div>
    )}
  </section>
)}

{artistReleaseOpen && (
  <section className="artistReleaseStudio">
    <div className="artistReleaseHeader">
      <button
        className="artistBack"
        onClick={() => {
          setArtistReleaseOpen(false);
          setArtistMusicOpen(true);
        }}
      >
        ← Music Studio
      </button>

      <span className="artistDashboardLabel">ARTIST STUDIO</span>
      <h1>New Release</h1>
      <p>Set up your release before sending your music to listeners.</p>
    </div>

    <div className="artistReleaseCard">
      <div className="artistReleaseStep">
        <span>1</span>
        <div>
          <b>Release details</b>
          <small>Tell us about your music.</small>
        </div>
      </div>

      <label>
        Release title
        <input
          type="text"
          placeholder="Enter your song or release title"
          value={artistReleaseTitle}
          onChange={(e) => setArtistReleaseTitle(e.target.value)}
        />
      </label>

      <label>
        Artist name
        <input
          type="text"
          placeholder="Your artist name"
          value={artistReleaseArtist}
          onChange={(e) => setArtistReleaseArtist(e.target.value)}
        />
      </label>

      <label>
        Release type
        <select
  value={artistReleaseType}
  onChange={(e) => setArtistReleaseType(e.target.value)}
>
          <option>Single</option>
          <option>EP</option>
          <option>Album</option>
        </select>
      </label>

      <label>
        Genre
        <select
  value={artistReleaseGenre}
  onChange={(e) => setArtistReleaseGenre(e.target.value)}
>
          <option value="" disabled>Select a genre</option>
          <optgroup label="African Music">
            <option>Afrobeats</option>
            <option>Afro-Piano</option>
            <option>Amapiano</option>
            <option>Afro-pop</option>
            <option>Afro-house</option>
            <option>Afro-fusion</option>
            <option>Afro-soul</option>
            <option>Highlife</option>
            <option>Hiplife</option>
            <option>Dancehall</option>
            <option>Reggae</option>
            <option>Traditional/Cultural</option>
          </optgroup>

          <optgroup label="Hip-Hop & Rap">
            <option>Hip-Hop</option>
            <option>Rap</option>
            <option>Trap</option>
            <option>Drill</option>
          </optgroup>

          <optgroup label="Pop & Alternative">
            <option>Pop</option>
            <option>Alternative</option>
            <option>Indie</option>
            <option>Rock</option>
          </optgroup>

          <optgroup label="R&B & Soul">
            <option>R&B</option>
            <option>Soul</option>
          </optgroup>

          <optgroup label="Gospel & Inspirational">
            <option>Gospel</option>
            <option>Spoken Word</option>
          </optgroup>

          <optgroup label="Electronic & Dance">
            <option>Electronic/EDM</option>
            <option>House</option>
            <option>Deep House</option>
            <option>Techno</option>
            <option>Dance</option>
          </optgroup>

          <optgroup label="Acoustic & Instrumental">
            <option>Lo-fi</option>
            <option>Instrumental</option>
            <option>Acoustic</option>
          </optgroup>

          <optgroup label="Jazz & Blues">
            <option>Jazz</option>
            <option>Blues</option>
          </optgroup>

          <optgroup label="Country & Folk">
            <option>Country</option>
            <option>Folk</option>
          </optgroup>

          <optgroup label="Classical">
            <option>Classical</option>
          </optgroup>

          <optgroup label="Asian Music">
            <option>K-Pop</option>
            <option>J-Pop</option>
          </optgroup>

          <optgroup label="Latin Music">
            <option>Latin</option>
            <option>Reggaeton</option>
          </optgroup>

          <optgroup label="Other">
            <option>Other</option>
          </optgroup>
        </select>
      </label>

      <div className="artistReleaseArtwork">
        {artistReleaseArtwork?.uri ? (
          <img
            src={artistReleaseArtwork.uri}
            alt="Selected cover artwork"
            className="artistArtworkPreview"
          />
        ) : (
          <span>🖼️</span>
        )}
        <div>
          <b>Cover artwork</b>
          <small>
            {artistReleaseArtwork?.name || 'Add artwork for your release.'}
          </small>
        </div>
        <button
          type="button"
          className="artistSecondaryButton"
          onClick={async () => {
            try {
              if (!Capacitor.isNativePlatform()) {
                const [file] = await pickBrowserFiles('image/*', false);
                if (!file) return;

                setArtistReleaseArtwork({
                  uri: URL.createObjectURL(file),
                  name: file.name,
                  mimeType: file.type || 'image/jpeg',
                  file,
                  cacheName: file.name
                });
                return;
              }

              const result = await DeviceMusic.pickArtwork();

              if (!result?.uri) {
                alert('No artwork was selected.');
                return;
              }

              const cached = await copySelectedFileToCache(result.uri);

              setArtistReleaseArtwork({
                ...result,
                cachePath: cached.path,
                cacheName: cached.name
              });
            } catch (error) {
              alert('Unable to select artwork.\n\nDetails: ' + (error?.message || String(error)));
            }
          }}
        >
          {artistReleaseArtwork ? 'Change Artwork' : 'Add Artwork'}
        </button>
      </div>

      <div className="artistReleaseAudio">
        <span>🎵</span>
        <div>
          <b>Audio file</b>
          <small>
            {artistReleaseAudioTracks.length > 0
              ? `${artistReleaseAudioTracks.length} track${artistReleaseAudioTracks.length === 1 ? '' : 's'} selected`
              : artistReleaseAudio
                ? (artistReleaseAudio.title || 'Selected audio')
                : 'Select the music file you want to release.'}
          </small>
        </div>
        <button
          type="button"
          className="primary"
          onClick={async () => {
          try {
            if (!Capacitor.isNativePlatform()) {
              const files = await pickBrowserFiles(
                'audio/*',
                artistReleaseType !== 'Single'
              );

              if (!files.length) {
                alert('No music files were selected.');
                return;
              }

              const browserTracks = files.map((file, index) => {
                const title = file.name.replace(/\.[^.]+$/, '');
                return {
                  id: `browser-release-${Date.now()}-${index}`,
                  uri: URL.createObjectURL(file),
                  title,
                  name: file.name,
                  mimeType: file.type || 'audio/mpeg',
                  file,
                  releaseTrackTitle: title,
                  trackNumber: index + 1,
                  primaryArtist: artistReleaseArtist || '',
                  featuredArtists: ''
                };
              });

              setArtistReleaseAudioTracks(browserTracks);
              setArtistReleaseAudio(browserTracks[0] || null);
              return;
            }

            const result = await DeviceMusic.pickAudio();
            const selectedTracks = result?.songs || [];

            if (selectedTracks.length === 0) {
              alert('No music files were selected.');
              return;
            }

            const cachedTracks = [];

            for (const selected of selectedTracks) {
              if (!selected.uri) {
                throw new Error('One of the selected tracks has no file URI.');
              }

              const cached = await copySelectedFileToCache(selected.uri);

              cachedTracks.push({
                ...selected,
                cachePath: cached.path,
                cacheName: cached.name,
                releaseTrackTitle: selected.releaseTrackTitle || selected.title || selected.name || '',
                trackNumber: cachedTracks.length + 1,
                primaryArtist: selected.primaryArtist || artistReleaseArtist || '',
                featuredArtists: selected.featuredArtists || ''
              });
            }

            const tracks = artistReleaseType === 'Single'
              ? cachedTracks.slice(0, 1)
              : cachedTracks;

            if (artistReleaseType === 'Single' && cachedTracks.length > 1) {
              alert('A Single can contain one track. Only the first selected track was kept.');
            }

            setArtistReleaseAudioTracks(tracks);
            setArtistReleaseAudio(tracks[0] || null);
          } catch (error) {
            alert('Unable to select music file.\n\nDetails: ' + (error?.message || String(error)));
          }
        }}
        >
          {artistReleaseAudioTracks.length > 0 || artistReleaseAudio
            ? 'Change Music'
            : 'Select Music'}
        </button>
      </div>

      {artistReleaseAudioTracks.length > 0 && (
        <section className="artistReleaseTrackDetails">
          <div className="artistReleaseStep">
            <span>♫</span>
            <div>
              <b>Track Details</b>
              <small>Edit each song before publishing your release.</small>
            </div>
          </div>

          {artistReleaseAudioTracks.map((track, index) => (
            <div className="artistReleaseTrackCard" key={track.cachePath || track.cacheName || index}>
              <div className="artistReleaseTrackHeading">
                <b>Track {index + 1}</b>
                <div className="artistReleaseTrackActions">
                  <button
                    type="button"
                    className="artistSecondaryButton"
                    disabled={index === 0}
                    onClick={() => {
                      setArtistReleaseAudioTracks(current => {
                        const next = [...current];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        return next;
                      });
                      setArtistReleaseAudio(artistReleaseAudioTracks[index - 1] || track);
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="artistSecondaryButton"
                    disabled={index === artistReleaseAudioTracks.length - 1}
                    onClick={() => {
                      setArtistReleaseAudioTracks(current => {
                        const next = [...current];
                        [next[index], next[index + 1]] = [next[index + 1], next[index]];
                        return next;
                      });
                      setArtistReleaseAudio(artistReleaseAudioTracks[index + 1] || track);
                    }}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="artistSecondaryButton"
                    onClick={() => {
                      const remaining = artistReleaseAudioTracks.filter((_, position) => position !== index);
                      setArtistReleaseAudioTracks(remaining);
                      setArtistReleaseAudio(remaining[0] || null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <small className="artistReleaseTrackFilename">
                Audio file: {track.cacheName || track.name || track.title || 'Selected audio'}
              </small>

              <label>
                Track number
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={track.trackNumber ?? index + 1}
                  onChange={event => {
                    const value = event.target.value;
                    setArtistReleaseAudioTracks(current => current.map((item, position) =>
                      position === index ? { ...item, trackNumber: value } : item
                    ));
                  }}
                />
              </label>

              <label>
                Song title
                <input
                  type="text"
                  value={track.releaseTrackTitle ?? track.title ?? track.name ?? ''}
                  placeholder="Enter song title"
                  onChange={event => {
                    const value = event.target.value;
                    setArtistReleaseAudioTracks(current => current.map((item, position) =>
                      position === index ? { ...item, releaseTrackTitle: value } : item
                    ));
                  }}
                />
              </label>

              <label>
                Primary artist(s)
                <input
                  type="text"
                  value={track.primaryArtist ?? artistReleaseArtist}
                  placeholder="Artist name"
                  onChange={event => {
                    const value = event.target.value;
                    setArtistReleaseAudioTracks(current => current.map((item, position) =>
                      position === index ? { ...item, primaryArtist: value } : item
                    ));
                  }}
                />
              </label>

              <label>
                Featured artist(s)
                <input
                  type="text"
                  value={track.featuredArtists ?? ''}
                  placeholder="Optional — separate names with commas"
                  onChange={event => {
                    const value = event.target.value;
                    setArtistReleaseAudioTracks(current => current.map((item, position) =>
                      position === index ? { ...item, featuredArtists: value } : item
                    ));
                  }}
                />
              </label>
            </div>
          ))}
        </section>
      )}

      {artistReleaseStep === 2 && (
        <div className="artistReleaseReview">
          <div className="artistReleaseStep">
            <span>2</span>
            <div>
              <b>Review release</b>
              <small>Check your release details before submitting.</small>
            </div>
          </div>

          <div className="artistReleaseReviewItem">
            <b>Release</b>
            <span>Review the title, artist name, genre and selected media.</span>
          </div>

          <div className="artistReleaseReviewItem">
            <b>Tracks ({artistReleaseAudioTracks.length || (artistReleaseAudio ? 1 : 0)})</b>
            <span>
              {(artistReleaseAudioTracks.length > 0
                ? artistReleaseAudioTracks
                : artistReleaseAudio ? [artistReleaseAudio] : [])
                .map((track, index) => {
                  const number = track.trackNumber ?? index + 1;
                  const title = track.releaseTrackTitle?.trim() ||
                    track.title?.trim() || track.name || 'Untitled track';
                  const primary = track.primaryArtist?.trim() || artistReleaseArtist;
                  const featured = track.featuredArtists?.trim();
                  const credits = featured ? `${primary} ft. ${featured}` : primary;
                  return `${number}. ${title} — ${credits}`;
                })
                .join(' • ') || 'No audio selected'}
            </span>
          </div>

          <div className="artistReleaseReviewItem">
            <b>Artwork</b>
            <span>{artistReleaseArtwork?.name || 'No artwork selected'}</span>
          </div>
        </div>
      )}

      <button
        type="button"
        className="primary artistReleaseContinue"
        onClick={async () => {
          if (artistReleaseStep < 2) {
            setArtistReleaseStep(2);
            return;
          }

          if (artistReleasePublishing) {
            return;
          }

          const selectedTracks = artistReleaseAudioTracks.length > 0
            ? artistReleaseAudioTracks
            : artistReleaseAudio ? [artistReleaseAudio] : [];

          if (selectedTracks.length === 0) {
            alert('Please select an audio file before submitting.');
            return;
          }

          if (artistReleaseType === 'Single' && selectedTracks.length !== 1) {
            alert('A Single release must contain exactly one track.');
            return;
          }

          if (!artistReleaseArtwork) {
            alert('Please add cover artwork before submitting.');
            return;
          }

          if (!artistReleaseTitle.trim()) {
            alert('Please enter a release title.');
            return;
          }

          if (!artistReleaseArtist.trim()) {
            alert('Please enter your artist name.');
            return;
          }

          if (!artistReleaseGenre) {
            alert('Please select a genre.');
            return;
          }

          try {
            setArtistReleasePublishing(true);

            const { data: sessionData, error: sessionError } =
              await supabase.auth.getSession();

            if (sessionError) {
              throw new Error(sessionError.message);
            }

            const user = sessionData?.session?.user;

            if (!user) {
              alert('Please sign in to your artist account first.');
              return;
            }

            if (user.user_metadata?.accountType !== 'artist') {
              alert('Please sign in with a Bashdat Plays artist account to publish music.');
              return;
            }

            const tracksToPublish = artistReleaseAudioTracks.length > 0
              ? artistReleaseAudioTracks
              : artistReleaseAudio ? [artistReleaseAudio] : [];

            if (tracksToPublish.length === 0) {
              throw new Error('Select at least one audio track.');
            }

            if (artistReleaseType === 'Single' && tracksToPublish.length !== 1) {
              throw new Error('A Single release must contain exactly one track.');
            }

            if (tracksToPublish.some(track => !track.cachePath && !track.file)) {
              throw new Error('One or more selected tracks are not ready for upload. Select them again.');
            }

            const trackNumbers = tracksToPublish.map((track, index) =>
              Number(track.trackNumber ?? index + 1)
            );

            if (trackNumbers.some(number =>
              !Number.isInteger(number) || number < 1
            )) {
              throw new Error('Every track number must be a positive whole number.');
            }

            if (new Set(trackNumbers).size !== trackNumbers.length) {
              throw new Error('Track numbers must be unique within this release.');
            }

            if (tracksToPublish.some(track =>
              !(track.releaseTrackTitle?.trim() ||
                track.title?.trim() ||
                track.name?.trim() ||
                (tracksToPublish.length === 1 ? artistReleaseTitle.trim() : ''))
            )) {
              throw new Error('Please enter a title for every track.');
            }

            if (tracksToPublish.some(track =>
              !(track.primaryArtist?.trim() || artistReleaseArtist.trim())
            )) {
              throw new Error('Please enter a primary artist for every track.');
            }

            if (!artistReleaseArtwork.cachePath && !artistReleaseArtwork.file) {
              throw new Error('The selected artwork is not ready for upload.');
            }

            const timestamp = Date.now();
            const safeFileName = (name, fallback) =>
              (name || fallback).replace(/[^a-zA-Z0-9._-]/g, '_');

            const artworkName = safeFileName(
              artistReleaseArtwork.cacheName || artistReleaseArtwork.name,
              'artwork-file'
            );

            const artworkPath =
              `${user.id}/artwork/${timestamp}-${artworkName}`;

            await uploadCachedFile(
              artistReleaseArtwork.file || artistReleaseArtwork.cachePath,
              artworkPath,
              artistReleaseArtwork.mimeType ||
                artistReleaseArtwork.file?.type ||
                'image/jpeg'
            );

            const songRows = [];

            for (let index = 0; index < tracksToPublish.length; index++) {
              const track = tracksToPublish[index];
              const audioName = safeFileName(
                track.cacheName || track.title,
                `audio-track-${index + 1}`
              );
              const audioPath =
                `${user.id}/audio/${timestamp}-${index + 1}-${audioName}`;

              await uploadCachedFile(
                track.file || track.cachePath,
                audioPath,
                track.mimeType || track.file?.type || 'audio/mpeg'
              );

              const trackTitle = (
                track.releaseTrackTitle?.trim() ||
                track.title?.trim() ||
                track.name?.trim() ||
                (tracksToPublish.length === 1
                  ? artistReleaseTitle.trim()
                  : `${artistReleaseTitle.trim()} - Track ${index + 1}`)
              );

              const primaryArtist =
                track.primaryArtist?.trim() || artistReleaseArtist.trim();
              const featuredArtists = track.featuredArtists?.trim();

              songRows.push({
                title: trackTitle,
                artist: featuredArtists
                  ? `${primaryArtist} ft. ${featuredArtists}`
                  : primaryArtist,
                genre: artistReleaseGenre,
                audio_url: audioPath,
                artwork_url: artworkPath,
                artist_id: user.id,
                is_published: false
              });
            }

            const { data: release, error: releaseError } =
              await supabase
                .from('releases')
                .insert({
                  artist_id: user.id,
                  title: artistReleaseTitle.trim(),
                  artist: artistReleaseArtist.trim(),
                  release_type: artistReleaseType,
                  genre: artistReleaseGenre,
                  artwork_url: artworkPath,
                  status: 'draft'
                })
                .select()
                .single();

            if (releaseError) {
              throw new Error('Could not create release: ' + releaseError.message);
            }

            const { data: savedSongs, error: songsError } =
              await supabase
                .from('songs')
                .insert(songRows)
                .select();

            if (songsError) {
              throw new Error(
                'Could not save release tracks: ' + songsError.message
              );
            }

            if (!savedSongs || savedSongs.length !== songRows.length) {
              throw new Error(
                'Not all tracks were saved. The release remains unpublished.'
              );
            }

            const songsByAudioPath = new Map(
              savedSongs.map(song => [song.audio_url, song])
            );

            const songs = songRows.map(row =>
              songsByAudioPath.get(row.audio_url)
            );

            if (songs.some(song => !song)) {
              throw new Error(
                'Could not match every saved song to its audio file.'
              );
            }

            const releaseTrackRows = songs.map((song, index) => ({
              release_id: release.id,
              song_id: song.id,
              track_number: trackNumbers[index]
            }));

            const { error: linkError } =
              await supabase
                .from('release_tracks')
                .insert(releaseTrackRows);

            if (linkError) {
              throw new Error('Could not link release tracks: ' + linkError.message);
            }

            const { data: publishedRelease, error: publishError } =
              await supabase
                .from('releases')
                .update({
                  status: 'published',
                  published_at: new Date().toISOString()
                })
                .eq('id', release.id)
                .eq('artist_id', user.id)
                .select()
                .single();

            if (publishError) {
              throw new Error('Tracks were saved, but the release could not be published: ' + publishError.message);
            }

            const { error: trackPublishError } = await supabase
              .from('songs')
              .update({ is_published: true })
              .eq('artist_id', user.id)
              .in('id', songs.map(song => song.id));

            if (trackPublishError) {
              throw new Error(
                'The release was published, but its tracks could not be made public: ' +
                trackPublishError.message
              );
            }

            const newRelease = {
              id: publishedRelease.id,
              title: publishedRelease.title,
              artist: publishedRelease.artist,
              type: publishedRelease.release_type,
              genre: publishedRelease.genre,
              audio: tracksToPublish[0],
              tracks: songs.map((song, index) => ({
                ...tracksToPublish[index],
                songId: song.id,
                title: song.title,
                audioPath: song.audio_url
              })),
              artwork: artistReleaseArtwork,
              artworkPath,
              status: 'Published',
              createdAt: publishedRelease.created_at
            };

            const updatedReleases = [newRelease, ...artistReleases];
            setArtistReleases(updatedReleases);

            localStorage.setItem(
              'musicWorldArtistReleases',
              JSON.stringify(updatedReleases)
            );

            localStorage.removeItem('musicWorldArtistReleaseDraft');
            setArtistReleaseDraft(null);

            setArtistReleaseTitle('');
            setArtistReleaseArtist('');
            setArtistReleaseType('Single');
            setArtistReleaseGenre('');
            setArtistReleaseAudio(null);
            setArtistReleaseAudioTracks([]);
            setArtistReleaseArtwork(null);
            setArtistReleaseStep(1);
            setArtistReleaseOpen(false);
            setArtistMusicOpen(true);

            alert('Release uploaded successfully.');
          } catch (error) {
            alert(
              'Unable to upload release.\n\nDetails: ' +
              (error?.message || String(error))
            );
          } finally {
            setArtistReleasePublishing(false);
          }
        }}
        disabled={artistReleasePublishing}
      >
        {artistReleasePublishing
          ? 'Publishing...'
          : artistReleaseStep === 1
            ? 'Continue →'
            : 'Submit Release'}
      </button>
    </div>

    <div className="artistReleaseNotice">
      <span>✦</span>
      <div>
        <b>Release setup</b>
        <small>
          Your information will be used to prepare your music for Bashdat Plays.
          Nothing is published yet.
        </small>
      </div>
    </div>
  </section>
)}

{artistMusicOpen && (
          <section className="artistMusicStudio">
            <div className="artistMusicHeader">
              <button
                className="artistBack"
                onClick={() => setArtistMusicOpen(false)}
              >
                ← Artist Dashboard
              </button>

              <span className="artistDashboardLabel">ARTIST STUDIO</span>
              <h1>Music</h1>
              <p>Manage your releases and build your catalog on Bashdat Plays.</p>
            </div>

            <div className="artistMusicHero">
              <div>
                <span className="artistMusicSmallLabel">YOUR CATALOG</span>
                <h2>Ready for your first release?</h2>
                <p>
                  Upload your music, add release details and prepare your
                  songs for listeners around the world.
                </p>
              </div>

              <button
                className="primary artistUploadButton"
                onClick={() => {
                  if (artistReleaseDraft) {
                    setArtistReleaseTitle(artistReleaseDraft.title || '');
                    setArtistReleaseArtist(artistReleaseDraft.artist || '');
                    setArtistReleaseType(artistReleaseDraft.type || 'Single');
                    setArtistReleaseGenre(artistReleaseDraft.genre || '');
                    const restoredTracks = artistReleaseDraft.tracks ||
                      (artistReleaseDraft.audio ? [artistReleaseDraft.audio] : []);
                    setArtistReleaseAudioTracks(restoredTracks);
                    setArtistReleaseAudio(restoredTracks[0] || null);
                    setArtistReleaseArtwork(artistReleaseDraft.artwork || null);
                    setArtistReleaseStep(artistReleaseDraft.step || 1);
                  }
                  setArtistMusicOpen(false);
                  setArtistReleaseOpen(true);
                }}
              >
                ＋ Upload Music
              </button>
            </div>

            <div className="artistMusicSectionTitle">
              <div>
                <h2>Your Releases</h2>
                <small>
                  {artistReleases.length} {artistReleases.length === 1 ? 'release' : 'releases'}
                </small>
              </div>
            </div>

            {artistReleases.length === 0 ? (
              <div className="artistEmptyMusic">
                <div className="artistEmptyMusicIcon">🎵</div>
                <h3>No releases yet</h3>
                <p>
                  Your saved releases will appear here once you submit your first release.
                </p>

                <button
                  className="artistSecondaryButton"
                  onClick={() => {
                  if (artistReleaseDraft) {
                    setArtistReleaseTitle(artistReleaseDraft.title || '');
                    setArtistReleaseArtist(artistReleaseDraft.artist || '');
                    setArtistReleaseType(artistReleaseDraft.type || 'Single');
                    setArtistReleaseGenre(artistReleaseDraft.genre || '');
                    const restoredTracks = artistReleaseDraft.tracks ||
                      (artistReleaseDraft.audio ? [artistReleaseDraft.audio] : []);
                    setArtistReleaseAudioTracks(restoredTracks);
                    setArtistReleaseAudio(restoredTracks[0] || null);
                    setArtistReleaseArtwork(artistReleaseDraft.artwork || null);
                    setArtistReleaseStep(artistReleaseDraft.step || 1);
                  }
                  setArtistMusicOpen(false);
                  setArtistReleaseOpen(true);
                }}
                >
                  Start Your First Release
                </button>
              </div>
            ) : (
              <div className="artistReleaseList">
                {artistReleases.map((release) => {
                  const tracks = release.tracks || [];
                  const isExpanded = selectedReleaseId === release.id;
                  const isPublished = release.status === 'Published';
                  const isEditingRelease = editingReleaseId === release.id;

                  return (
                    <div className="artistReleaseGroup" key={release.id}>
                      <div className="artistReleaseItem">
                        {release.artwork?.uri ? (
                          <img
                            src={release.artwork.uri}
                            alt={release.title}
                            className="artistReleaseCover"
                          />
                        ) : (
                          <div className="artistReleaseCover artistReleaseCoverFallback">
                            🎵
                          </div>
                        )}

                        <div className="artistReleaseInfo">
                          {isEditingRelease ? (
                            <div className="artistInlineEditor">
                              <input
                                type="text"
                                value={editingReleaseTitle}
                                onChange={(event) => setEditingReleaseTitle(event.target.value)}
                                aria-label="Release title"
                                maxLength={150}
                              />
                              <button
                                type="button"
                                disabled={releaseActionLoading}
                                onClick={() => saveReleaseTitle(release.id, editingReleaseTitle)}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                disabled={releaseActionLoading}
                                onClick={() => {
                                  setEditingReleaseId(null);
                                  setEditingReleaseTitle('');
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <h3>{release.title}</h3>
                          )}

                          <p>
                            {release.artist} • {release.type} • {release.genre || 'No genre'}
                          </p>
                          <p className="artistReleaseTrackCount">
                            {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
                          </p>
                          <span>{release.status || 'Draft'}</span>

                          <div className="artistReleaseActions">
                            <button
                              type="button"
                              disabled={releaseActionLoading}
                              onClick={() => {
                                setEditingReleaseId(release.id);
                                setEditingReleaseTitle(release.title || '');
                              }}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={releaseActionLoading}
                              onClick={() => setReleasePublished(release, !isPublished)}
                            >
                              {isPublished ? 'Take Down' : 'Republish'}
                            </button>

                            <button
                              type="button"
                              disabled={releaseActionLoading}
                              onClick={() => deleteEntireRelease(release)}
                            >
                              Delete Release
                            </button>

                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => setSelectedReleaseId(
                                isExpanded ? null : release.id
                              )}
                            >
                              {isExpanded ? 'Hide Tracks' : 'Manage Tracks'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="artistReleaseTrackList">
                          {tracks.length === 0 ? (
                            <p className="artistReleaseNoTracks">
                              No tracks are linked to this release.
                            </p>
                          ) : (
                            tracks.map((track, index) => {
                              const songId = track.songId || track.id;
                              const isEditingTrack = editingTrackId === songId;
                              const trackPublished = track.is_published ??
                                (release.status === 'Published');

                              return (
                                <div className="artistReleaseTrack" key={songId}>
                                  <div className="artistReleaseTrackDetails">
                                    <small>Track {track.trackNumber || index + 1}</small>

                                    {isEditingTrack ? (
                                      <div className="artistInlineEditor">
                                        <input
                                          type="text"
                                          value={editingTrackTitle}
                                          onChange={(event) => setEditingTrackTitle(event.target.value)}
                                          aria-label="Track title"
                                          maxLength={150}
                                        />
                                        <button
                                          type="button"
                                          disabled={releaseActionLoading}
                                          onClick={() => saveTrackTitle(
                                            release.id,
                                            songId,
                                            editingTrackTitle
                                          )}
                                        >
                                          Save
                                        </button>
                                        <button
                                          type="button"
                                          disabled={releaseActionLoading}
                                          onClick={() => {
                                            setEditingTrackId(null);
                                            setEditingTrackTitle('');
                                          }}
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <strong>{track.title || `Track ${index + 1}`}</strong>
                                    )}

                                    <small>{trackPublished ? 'Published' : 'Draft'}</small>
                                  </div>

                                  <div className="artistReleaseActions artistTrackActions">
                                    <button
                                      type="button"
                                      disabled={releaseActionLoading}
                                      onClick={() => {
                                        setEditingTrackId(songId);
                                        setEditingTrackTitle(track.title || '');
                                      }}
                                    >
                                      Edit Title
                                    </button>

                                    <button
                                      type="button"
                                      disabled={releaseActionLoading || lyricsEditorLoading}
                                      onClick={() => openTrackLyricsEditor(
                                        songId,
                                        track.title || `Track ${index + 1}`
                                      )}
                                    >
                                      Edit Lyrics
                                    </button>

                                    <button
                                      type="button"
                                      disabled={releaseActionLoading}
                                      onClick={() => setTrackPublished(
                                        release.id,
                                        songId,
                                        !trackPublished
                                      )}
                                    >
                                      {trackPublished ? 'Take Down' : 'Republish'}
                                    </button>

                                    <button
                                      type="button"
                                      disabled={releaseActionLoading}
                                      onClick={() => deleteReleaseTrack(release, track)}
                                    >
                                      Delete Track
                                    </button>
                                  </div>

                                  {lyricsEditorSongId === songId && (
                                    <div className="artistLyricsEditor">
                                      <div className="artistLyricsEditorHeader">
                                        <div>
                                          <small>LYRICS EDITOR</small>
                                          <strong>{lyricsEditorSongTitle}</strong>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => setLyricsEditorSongId(null)}
                                        >
                                          Close
                                        </button>
                                      </div>

                                      {lyricsEditorLoading ? (
                                        <p>Loading lyrics...</p>
                                      ) : (
                                        <>
                                          <textarea
                                            value={lyricsEditorText}
                                            onChange={event => setLyricsEditorText(event.target.value)}
                                            placeholder="Write or paste your song lyrics here..."
                                            rows={10}
                                            maxLength={30000}
                                          />

                                          <label className="artistLyricsAuthorization">
                                            <input
                                              type="checkbox"
                                              checked={lyricsEditorAuthorized}
                                              onChange={event => setLyricsEditorAuthorized(event.target.checked)}
                                            />
                                            I own or am authorized to share these lyrics.
                                          </label>

                                          <button
                                            type="button"
                                            className="primary"
                                            disabled={lyricsEditorLoading || !lyricsEditorAuthorized || !lyricsEditorText.trim()}
                                            onClick={saveTrackLyrics}
                                          >
                                            {lyricsEditorLoading ? 'Saving...' : 'Save Lyrics'}
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="artistMusicFeatures">
              <div>
                <span>🎼</span>
                <b>Releases</b>
                <small>Manage singles and albums.</small>
              </div>

              <div>
                <span>📝</span>
                <b>Details</b>
                <small>Add artwork, titles and metadata.</small>
              </div>

              <div>
                <span>🌍</span>
                <b>Distribution</b>
                <small>Prepare music for Bashdat Plays listeners.</small>
              </div>
            </div>
          </section>
        )}

        {tab === 'Discover' && (
          <>
            <Title title="Explore the World" />

            <section className="bashdatPulse" aria-label="Bashdat Pulse">
              <div className="bashdatPulseHeading">
                <div>
                  <span className="bashdatPulseKicker">DISCOVER WHAT'S MOVING</span>
                  <h2><span className="bashdatPulseMark">●</span> Bashdat Pulse</h2>
                </div>
                <span className="bashdatPulseLive">PULSE</span>
              </div>

              {activePulse && (
                <button
                  type="button"
                  className={`bashdatPulseFeature bashdatPulseFeature-${activePulse.type}`}
                  key={activePulse.id}
                  onClick={() => {
                    if (activePulse.type === 'artist') {
                      openPublicArtist(activePulse.artist);
                    } else if (activePulse.type === 'song') {
                      const song = activePulse.song;
                      if (!song.audioUrl) {
                        alert('This song is not available for playback yet.');
                        return;
                      }
                      startSong({
                        ...song,
                        uri: song.audioUrl,
                        title: song.title,
                        artist: song.artist,
                        album: 'Bashdat Plays',
                        artwork: song.artworkUrl
                      });
                    } else {
                      setTab('Search');
                    }
                  }}
                  aria-label={`${activePulse.actionLabel}: ${activePulse.title}`}
                >
                  {activePulse.type === 'artist' && activePulse.artist.photo ? (
                    <img className="bashdatPulseImage" src={activePulse.artist.photo} alt="" />
                  ) : activePulse.type === 'song' && activePulse.song.artworkUrl ? (
                    <img className="bashdatPulseImage" src={activePulse.song.artworkUrl} alt="" />
                  ) : null}

                  <span className="bashdatPulseOverlay"></span>
                  <span className="bashdatPulseContent">
                    <small className="bashdatPulseEyebrow">{activePulse.eyebrow}</small>
                    <strong>{activePulse.title}</strong>
                    <span className="bashdatPulseDescription">{activePulse.description}</span>
                    <span className="bashdatPulseAction">{activePulse.actionLabel} <span aria-hidden="true">↗</span></span>
                  </span>
                  <span className="bashdatPulseDecor" aria-hidden="true">P</span>
                </button>
              )}

              <div className="bashdatPulseControls">
                <div className="bashdatPulseDots" aria-label="Choose Pulse feature">
                  {pulseItems.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`bashdatPulseDot${index === pulseIndex % pulseItems.length ? ' active' : ''}`}
                      onClick={() => setPulseIndex(index)}
                      aria-label={`Show feature ${index + 1}`}
                      aria-current={index === pulseIndex % pulseItems.length ? 'true' : undefined}
                    />
                  ))}
                </div>
                <div className="bashdatPulseArrows">
                  <button
                    type="button"
                    onClick={() => setPulseIndex(current => (current - 1 + pulseItems.length) % pulseItems.length)}
                    aria-label="Previous Pulse feature"
                  >‹</button>
                  <button
                    type="button"
                    onClick={() => setPulseIndex(current => (current + 1) % pulseItems.length)}
                    aria-label="Next Pulse feature"
                  >›</button>
                </div>
              </div>
            </section>

            <Section title="Online Music">
              {onlineMusicLoading ? (
                <div className="empty">
                  <div>♫</div>
                  <p>Loading music...</p>
                </div>
              ) : onlineMusicError ? (
                <div className="empty onlineMusicError" role="alert">
                  <div>📡</div>
                  <h2>Can't load online music</h2>
                  <p>{onlineMusicError}</p>
                  <button
                    type="button"
                    className="primary"
                    onClick={loadOnlineSongs}
                    disabled={onlineMusicLoading}
                  >
                    {onlineMusicLoading ? 'Trying again…' : 'Try Again'}
                  </button>
                </div>
              ) : onlineSongs.length > 0 ? (
                <div className="chartList discoverMusicCarousel">
                  {onlineSongs.map(song => (
                    <div
                      className="row onlineSongRow"
                      key={song.id}
                      onClick={() => {
                        if (!song.audioUrl) {
                          alert('This song is not available for playback yet.');
                          return;
                        }

                        startSong({
                          ...song,
                          uri: song.audioUrl,
                          title: song.title,
                          artist: song.artist,
                          album: 'Bashdat Plays',
                          artwork: song.artworkUrl
                        });
                      }}
                      role="button"
                      tabIndex="0"
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.currentTarget.click();
                        }
                      }}
                    >
                      <div className="avatar">
                        {song.artworkUrl ? (
                          <img
                            src={song.artworkUrl}
                            alt=""
                          />
                        ) : (
                          song.artist?.[0] || '♪'
                        )}
                      </div>

                      <div className="meta">
                        <b>{song.title}</b>
                        <small>{song.artist}</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div>♫</div>
                  <h2>No online music yet</h2>
                  <p>Published artist releases will appear here.</p>
                </div>
              )}
            </Section>

            <Section title="🔥 Trending Songs">
              {onlineSongs.some(song => song.weeklyStreams > 0) ? (
                <div className="discoverMusicCarousel discoverTrendingCarousel">
                  {onlineSongs
                    .filter(song => song.weeklyStreams > 0)
                    .sort((a, b) => b.weeklyStreams - a.weeklyStreams)
                    .slice(0, 7)
                    .map(song => (
                      <button
                        className="discoverTrendingCard"
                        key={`trending-${song.id}`}
                        type="button"
                        onClick={() => {
                          if (!song.audioUrl) {
                            alert('This song is not available for playback yet.');
                            return;
                          }
                          startSong({
                            ...song,
                            uri: song.audioUrl,
                            title: song.title,
                            artist: song.artist,
                            album: 'Bashdat Plays',
                            artwork: song.artworkUrl
                          });
                        }}
                      >
                                                <span className="discoverTrendingArtwork">
                          {song.artworkUrl ? (
                            <img src={song.artworkUrl} alt="" />
                          ) : (
                            '♫'
                          )}
                        </span>
                        <span className="discoverTrendingInfo">
                          <strong>{song.title || 'Untitled Song'}</strong>
                          <small>{song.artist || 'Unknown Artist'}</small>

                        </span>
                        <span className="discoverTrendingPlay">▶</span>
                      </button>
                    ))}
                </div>
              ) : (
                <div className="empty">
                  <div>🔥</div>
                  <h2>No trending music yet</h2>
                  <p>Published songs will appear here as listeners discover them.</p>
                </div>
              )}
            </Section>

            <Section title="🎤 Artists You May Know">
              {discoverArtists.length > 0 ? (
                <div className="discoverArtistsCarousel">
                  {discoverArtists.map(artist => (
                    <button
                      className="discoverArtistCard"
                      key={`discover-artist-${artist.id}`}
                      type="button"
                      onClick={() => openPublicArtist(artist)}
                      aria-label={`Open ${artist.name || 'artist'} profile`}
                    >
                      <span className="discoverArtistPhoto">
                        {artist.photo ? (
                          <img src={artist.photo} alt={artist.name || 'Artist'} />
                        ) : (
                          artist.name?.[0]?.toUpperCase() || '♪'
                        )}
                      </span>
                      <span className="discoverArtistInfo">
                        <strong>{artist.name || 'Artist'}</strong>
                        <small>
                          {[artist.genre, artist.country].filter(Boolean).join(' · ') || 'Discover this artist'}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div>🎤</div>
                  <h2>New artists are on the way</h2>
                  <p>Discoverable artist profiles will appear here, even before their first release.</p>
                </div>
              )}
            </Section>

            <Section title="🆕 Fresh Releases">
              {onlineSongs.length > 0 ? (
                <div className="discoverFreshCarousel">
                  {onlineSongs.slice(0, 6).map(song => (
                    <button
                      className="discoverFreshReleaseCard"
                      key={`fresh-${song.id}`}
                      type="button"
                      onClick={() => {
                        if (!song.audioUrl) {
                          alert('This song is not available for playback yet.');
                          return;
                        }
                        startSong({
                          ...song,
                          uri: song.audioUrl,
                          title: song.title,
                          artist: song.artist,
                          album: 'Bashdat Plays',
                          artwork: song.artworkUrl
                        });
                      }}
                    >
                      <span className="discoverFreshReleaseArtwork">
                        {song.artworkUrl ? (
                          <img src={song.artworkUrl} alt="" />
                        ) : (
                          '♫'
                        )}
                        <span className="discoverFreshVinyl"></span>
                      </span>
                      <span className="discoverFreshReleaseInfo">
                        <small className="discoverFreshDropLabel">FRESH DROP</small>
                        <strong>{song.title || 'Untitled Song'}</strong>
                        <small className="discoverFreshArtist">
                          {song.artist || 'Unknown Artist'}
                        </small>
                      </span>
                      <span className="discoverFreshPlay">▶</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div>🆕</div>
                  <h2>No fresh releases yet</h2>
                  <p>New artist releases will appear here.</p>
                </div>
              )}
            </Section>
            <Section title="✨ Recommended for You">
              {recommendedSongs.length > 0 ? (
                <>
                  <p className="discoverRecommendationHint">
                    {favoriteSongs.length || recentlyPlayedSongs.length
                      ? 'Picked using your listening history and music preferences.'
                      : listenerCountryPreference
                        ? `A fresh mix, with releases from ${listenerCountryPreference} prioritised.`
                        : 'Start listening and saving favourites to personalise your picks.'}
                  </p>
                  <div className="discoverFreshCarousel discoverRecommendationCarousel">
                    {recommendedSongs.map(song => (
                      <button
                        className="discoverReleaseCard"
                        key={`recommended-${song.id}`}
                        type="button"
                        onClick={() => {
                          if (!song.audioUrl) {
                            alert('This song is not available for playback yet.');
                            return;
                          }
                          startSong({
                            ...song,
                            uri: song.audioUrl,
                            title: song.title,
                            artist: song.artist,
                            album: 'Bashdat Plays',
                            artwork: song.artworkUrl
                          });
                        }}
                      >
                        <span className="discoverReleaseArtwork">
                          {song.artworkUrl ? (
                            <img src={song.artworkUrl} alt="" />
                          ) : (
                            '♫'
                          )}
                          <span className="discoverReleasePlay">▶</span>
                        </span>
                        <span className="discoverReleaseInfo">
                          <strong>{song.title || 'Untitled Song'}</strong>
                          <small>{song.artist || 'Unknown Artist'}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty">
                  <div>✨</div>
                  <h2>More music is on the way</h2>
                  <p>New releases will appear here as more artists publish their music.</p>
                </div>
              )}
            </Section>


            <Section title={spotlightTitle}>
              {isSpotlightDay && spotlightArtist ? (
                <button
                  className="spotlightCard"
                  type="button"
                  onClick={() => openPublicArtist(spotlightArtist)}
                >
                  <div className="avatar">
                    {spotlightArtist.photo ? (
                      <img
                        src={spotlightArtist.photo}
                        alt={spotlightArtist.name}
                      />
                    ) : (
                      spotlightArtist.name[0] || '🎤'
                    )}
                  </div>

                  <div className="meta">
                    <b>{spotlightArtist.name}</b>
                    <small>
                      {spotlightWeekday === 'Tuesday'
                        ? `Rising Star${spotlightArtist.genre ? ` · ${spotlightArtist.genre}` : ''}`
                        : `Featured Artist${spotlightArtist.genre ? ` · ${spotlightArtist.genre}` : ''}`}
                    </small>
                  </div>
                </button>
              ) : isSpotlightDay ? (
                <div className="empty">
                  <div>🎤</div>
                  <h2>
                    {spotlightWeekday === 'Tuesday'
                      ? 'Rising Star Spotlight'
                      : 'Featured Artist'}
                  </h2>
                  <p>
                    We're preparing this artist feature. Check back soon
                    and keep discovering new music.
                  </p>
                </div>
              ) : (
                <div className="spotlightPromo">
                  <div className="spotlightPromoIcon" aria-hidden="true">
                    ♫
                  </div>
                  <div className="spotlightPromoContent">
                    <span className="spotlightPromoEyebrow">
                      YOUR NEXT FAVOURITE STARTS HERE
                    </span>
                    <h2>Discover Your Sound</h2>
                    <p>
                      Explore new artists, fresh releases and trending
                      music on Bashdat Plays.
                    </p>
                    <small>Rising Star Spotlight · Tuesdays</small>
                    <small>Featured Artist · Fridays</small>
                  </div>
                </div>
              )}
            </Section>
          </>
        )}

        {tab === 'Charts' && (
          <>
            <Title title="Charts" />

            <Section title="Bashdat Plays Charts">
              {onlineSongs.length > 0 ? (
                <div className="chartList">
                  {[...onlineSongs]
                  .sort((a, b) => b.totalStreams - a.totalStreams)
                  .map((song, i) => (
                    <div
                      className="row onlineSongRow"
                      key={`chart-${song.id}`}
                      onClick={() => {
                        if (!song.audioUrl) {
                          alert('This song is not available for playback yet.');
                          return;
                        }

                        startSong({
                          ...song,
                          uri: song.audioUrl,
                          title: song.title,
                          artist: song.artist,
                          album: 'Bashdat Plays',
                          artwork: song.artworkUrl
                        });
                      }}
                      role="button"
                      tabIndex="0"
                    >
                      <strong>#{i + 1}</strong>

                      <div className="avatar">
                        {song.artworkUrl ? (
                          <img src={song.artworkUrl} alt="" />
                        ) : (
                          song.artist?.[0] || '♪'
                        )}
                      </div>

                      <div className="meta">
                        <b>{song.title || 'Unknown Song'}</b>
                        <small>
                          {song.artist || 'Unknown Artist'} · {song.totalStreams} total streams
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div>♫</div>
                  <h2>No chart data yet</h2>
                  <p>Charts will appear as real Bashdat Plays songs are published and played.</p>
                </div>
              )}
            </Section>

            <Section title="🎤 Top Artists">
              {risingArtists.length > 0 ? (
                <div className="chartList">
                  {risingArtists
                    .map(artist => ({
                      ...artist,
                      totalStreams: onlineSongs
                        .filter(song => String(song.artist_id) === String(artist.id))
                        .reduce((total, song) => total + song.totalStreams, 0)
                    }))
                    .sort((a, b) => b.totalStreams - a.totalStreams)
                    .slice(0, 10)
                    .map((artist, i) => (
                      <div
                        className="row onlineSongRow"
                        key={`artist-chart-${artist.id}`}
                        onClick={() => openPublicArtist(artist)}
                        role="button"
                        tabIndex="0"
                      >
                        <strong>#{i + 1}</strong>
                        <div className="avatar">
                          {artist.photo ? (
                            <img src={artist.photo} alt="" />
                          ) : (
                            artist.name?.[0] || '🎤'
                          )}
                        </div>
                        <div className="meta">
                          <b>{artist.name || 'Unknown Artist'}</b>
                          <small>{artist.totalStreams} total streams</small>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="empty">
                  <div>🎤</div>
                  <h2>No artist chart data yet</h2>
                  <p>Artists will appear as their published songs receive streams.</p>
                </div>
              )}
            </Section>

            <Section title="🌍 Continent Charts">
              {(() => {
                const countryToContinent = {
                  zambia: 'Africa', nigeria: 'Africa', 'south africa': 'Africa',
                  ghana: 'Africa', kenya: 'Africa', uganda: 'Africa',
                  tanzania: 'Africa', malawi: 'Africa', zimbabwe: 'Africa',
                  botswana: 'Africa', namibia: 'Africa', mozambique: 'Africa',
                  rwanda: 'Africa', ethiopia: 'Africa', egypt: 'Africa',
                  senegal: 'Africa', cameroon: 'Africa', drc: 'Africa',
                  'democratic republic of the congo': 'Africa',
                  'united states': 'North America', usa: 'North America',
                  canada: 'North America', mexico: 'North America',
                  'united kingdom': 'Europe', uk: 'Europe', france: 'Europe',
                  germany: 'Europe', italy: 'Europe', spain: 'Europe',
                  portugal: 'Europe', netherlands: 'Europe', sweden: 'Europe',
                  norway: 'Europe', switzerland: 'Europe', poland: 'Europe',
                  china: 'Asia', india: 'Asia', japan: 'Asia',
                  'south korea': 'Asia', indonesia: 'Asia', philippines: 'Asia',
                  pakistan: 'Asia', bangladesh: 'Asia', malaysia: 'Asia',
                  singapore: 'Asia', thailand: 'Asia', turkey: 'Asia',
                  australia: 'Oceania', 'new zealand': 'Oceania',
                  fiji: 'Oceania', brazil: 'South America', argentina: 'South America',
                  colombia: 'South America', chile: 'South America',
                  peru: 'South America', venezuela: 'South America'
                };

                const totals = new Map();

                risingArtists.forEach(artist => {
                  const country = String(artist.country || '').trim().toLowerCase();
                  const continent = countryToContinent[country];
                  if (!continent) return;

                  const streams = onlineSongs
                    .filter(song => String(song.artist_id) === String(artist.id))
                    .reduce((total, song) => total + song.totalStreams, 0);

                  const current = totals.get(continent) || 0;
                  totals.set(continent, current + streams);
                });

                const rows = [...totals.entries()]
                  .map(([continent, totalStreams]) => ({ continent, totalStreams }))
                  .sort((a, b) => b.totalStreams - a.totalStreams);

                return rows.length ? (
                  <div className="chartList">
                    {rows.map((item, i) => (
                      <div className="row" key={item.continent}>
                        <strong>#{i + 1}</strong>
                        <div className="meta">
                          <b>{item.continent}</b>
                          <small>{item.totalStreams} total streams</small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty">
                    <div>🌍</div>
                    <h2>No continent chart data yet</h2>
                    <p>Charts appear when artists have a recognized country and recorded streams.</p>
                  </div>
                );
              })()}
            </Section>
          </>
        )}


        {tab === 'Library' && (
          <>
            <Title title="Your Library" />

{recentlyPlayedOpen ? (
  <>
    <button
      className="backButton"
      onClick={() => setRecentlyPlayedOpen(false)}
    >
      ← Your Library
    </button>

    <Title title="Recently Played" />

    <p className="deviceMusicSubtitle">
      Songs you've played recently
    </p>

    {recentlyPlayedSongs.length === 0 ? (
      <div className="empty">
        <div>🕘</div>
        <h2>No recently played songs</h2>
        <p>Songs you play will appear here.</p>
      </div>
    ) : (
      <div className="songList">
        {recentlyPlayedSongs.map(song => {
          const isCurrentSong = playing?.id === song?.id;

          return (
            <div
              className={`songRow ${isCurrentSong ? 'playingSong' : ''}`}
              key={song.id}
              onClick={() =>
                startSong({
                  ...song,
                  uri: song.audioUrl || song.audio_url,
                  artwork: song.artworkUrl || song.artwork_url || ''
                })
              }
              role="button"
              tabIndex="0"
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.currentTarget.click();
                }
              }}
            >
              <div className="avatar">
                {song.artworkUrl || song.artwork_url ? (
                  <img
                    src={song.artworkUrl || song.artwork_url}
                    alt=""
                  />
                ) : (
                  song.artist?.[0] || '♪'
                )}
              </div>

              <div className="meta">
                <b>{song.title || 'Unknown Song'}</b>
                <small>{song.artist || 'Unknown Artist'}</small>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </>
) : favoritesOpen ? (
  <>
    <button
      className="backButton"
      onClick={() => setFavoritesOpen(false)}
    >
      ← Your Library
    </button>

    <Title title="Favorites" />

    <p className="deviceMusicSubtitle">
      Songs you've saved to your favorites
    </p>

    {favoriteSongs.length === 0 ? (
      <div className="empty">
        <div>❤️</div>
        <h2>No favorites yet</h2>
        <p>Favorite songs to find them here later.</p>
      </div>
    ) : (
      <div className="songList">
        {favoriteSongs.map(song => {
          const isCurrentSong = playing?.id === song?.id;

          return (
            <div
              className={`songRow ${isCurrentSong ? 'playingSong' : ''}`}
              key={song.id}
              onClick={() =>
                startSong({
                  ...song,
                  uri: song.audioUrl || song.audio_url,
                  artwork: song.artworkUrl || song.artwork_url || ''
                })
              }
              role="button"
              tabIndex="0"
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.currentTarget.click();
                }
              }}
            >
              <div className="avatar">
                {song.artworkUrl || song.artwork_url ? (
                  <img
                    src={song.artworkUrl || song.artwork_url}
                    alt=""
                  />
                ) : (
                  song.artist?.[0] || '♪'
                )}
              </div>

              <div className="meta">
                <b>{song.title || 'Unknown Song'}</b>
                <small>{song.artist || 'Unknown Artist'}</small>
              </div>

              <button
                type="button"
                className="iconBtn"
                aria-label="Remove from favorites"
                onClick={e => {
                  e.stopPropagation();
                  toggleFavorite(song);
                }}
              >
                ❤️
              </button>
            </div>
          );
        })}
      </div>
    )}
  </>
) : offlineMusicOpen ? (
  <>
    <button
      className="backButton"
      onClick={() => setOfflineMusicOpen(false)}
    >
      ← Your Library
    </button>

    <Title title="Downloads" />

    <p className="deviceMusicSubtitle">
      Music saved for offline listening
    </p>

    {offlineSongs.length === 0 ? (
      <div className="empty">
        <div>⬇️</div>
        <h2>No offline music yet</h2>
        <p>Download online songs to listen without internet.</p>
      </div>
    ) : (
      <div className="songList">
        {offlineSongs.map(song => {
          const isCurrentSong = playing?.id === song?.id;

          return (
            <div
              className={`songRow ${isCurrentSong ? 'playingSong' : ''}`}
              key={song.id}
              onClick={() => playOfflineSong(song)}
              role="button"
              tabIndex="0"
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.currentTarget.click();
                }
              }}
            >
              <div className="avatar">
                {song.artworkUrl ? (
                  <img src={song.artworkUrl} alt="" />
                ) : (
                  song.artist?.[0] || '♪'
                )}
              </div>

              <div className="meta">
                <b>{song.title || 'Unknown Song'}</b>
                <small>{song.artist || 'Unknown Artist'}</small>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </>
) : deviceMusicOpen ? (
  <>
    <button
      className="backButton"
      onClick={() => setDeviceMusicOpen(false)}
    >
      ← Your Library
    </button>

    <Title title="Device Music" />

    <div className="deviceMusicHeader">
      <p className="deviceMusicSubtitle">Songs stored on your phone</p>

      <div className="deviceMusicSearch">
        <span>⌕</span>
        <input
          type="search"
          placeholder="Search your music..."
          value={deviceMusicSearch}
          onChange={e => setDeviceMusicSearch(e.target.value)}
        />
        {deviceMusicSearch && (
          <button
            className="clearDeviceSearch"
            onClick={() => setDeviceMusicSearch('')}
            aria-label="Clear music search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="deviceMusicSortRow">
        <label htmlFor="deviceMusicSort">Sort by</label>
        <select
          id="deviceMusicSort"
          value={deviceMusicSort}
          onChange={e => setDeviceMusicSort(e.target.value)}
        >
          <option value="title-az">Title A–Z</option>
          <option value="title-za">Title Z–A</option>
          <option value="artist-az">Artist A–Z</option>
          <option value="artist-za">Artist Z–A</option>
          <option value="oldest">Oldest first</option>
          <option value="newest">Newest first</option>
          <option value="shortest">Shortest first</option>
          <option value="longest">Longest first</option>
        </select>
      </div>
    </div>

    {deviceMusicLoading ? (
      <p>Loading music from your phone...</p>
    ) : deviceMusic.length === 0 ? (
      <p>No music files were found on this device.</p>
    ) : (
      filteredDeviceMusic.length === 0 ? (
        <p className="noMusicResults">No matching songs found.</p>
      ) : (
      <div className="songList">
        {filteredDeviceMusic.map(song => {
          const isCurrentSong = playing?.uri === song?.uri;

          return (
            <div
              className={`songRow ${isCurrentSong ? 'playingSong' : ''}`}
              key={song.id}
              onClick={() => startSong({ ...song, playbackQueue: filteredDeviceMusic })}
              role="button"
              tabIndex="0"
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  startSong({ ...song, playbackQueue: filteredDeviceMusic });
                }
              }}
            >
              <div className="songArtwork">
                {isCurrentSong && isPlaying ? '🔊' : '♪'}
              </div>

              <div className="songInfo">
                <b>{song.title || 'Unknown Song'}</b>
                <small>
                  {song.artist || 'Unknown Artist'}
                  {song.duration ? ` · ${Math.floor(song.duration / 60000)}:${String(Math.floor((song.duration % 60000) / 1000)).padStart(2, '0')}` : ''}
                </small>
              </div>

              <span className="songPlayIcon">
                {isCurrentSong && isPlaying ? '❚❚' : '▶'}
              </span>
            </div>
          );
        })}
      </div>
      )
    )}
  </>
) : !playlistOpen ? (
              <>
                <Title title="Playlists" />

                <button
                  className="primary"
                  onClick={() => {
                    const name = window.prompt("Enter playlist name:");

                    if (name && name.trim()) {
                      const newPlaylist = {
                        id: Date.now().toString(),
                        name: name.trim(),
                        songs: []
                      };

                      setPlaylists(current => [...current, newPlaylist]);
                    }
                  }}
                >
                  ＋ Create Playlist
                </button>

                {playlists.length === 0 ? (
                  <div className="empty">
                    <div>♫</div>
                    <h2>No playlists yet.</h2>
                    <p>Create a playlist and start adding your music.</p>
                  </div>
                ) : (
                  <div className="playlistGrid">
                    {playlists.map(pl => (
                      <button
                        className="playlistCard"
                        key={pl.id}
                        onClick={() => {
                          setActivePlaylistId(pl.id);
                          setPlaylistOpen(true);
                        }}
                      >
                        <span className="playlistCardIcon">🎶</span>

                        <span className="playlistCardInfo">
                          <b>{pl.name}</b>
                          <small>
                            {pl.songs.length} {pl.songs.length === 1 ? 'song' : 'songs'}
                          </small>
                        </span>

                        <span className="folderArrow">›</span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  className="libraryFolder"
                  onClick={() => setRecentlyPlayedOpen(true)}
                >
                  <span className="folderIcon">🕘</span>
                  <span className="folderInfo">
                    <b>Recently Played</b>
                    <small>
                      {recentlyPlayedSongs.length} {recentlyPlayedSongs.length === 1 ? 'song' : 'songs'}
                    </small>
                  </span>
                  <span className="folderArrow">›</span>
                </button>

                <button
                  className="libraryFolder"
                  onClick={() => setFavoritesOpen(true)}
                >
                  <span className="folderIcon">❤️</span>
                  <span className="folderInfo">
                    <b>Favorites</b>
                    <small>
                      {favoriteSongs.length} {favoriteSongs.length === 1 ? 'song' : 'songs'}
                    </small>
                  </span>
                  <span className="folderArrow">›</span>
                </button>

                <button
                  className="libraryFolder"
                  onClick={() => setOfflineMusicOpen(true)}
                >
                  <span className="folderIcon">⬇️</span>
                  <span className="folderInfo">
                    <b>Downloads</b>
                    <small>Music saved for offline listening</small>
                  </span>
                  <span className="folderArrow">›</span>
                </button>

                <button
                  className="libraryFolder"
                  onClick={openDeviceMusic}
                >
                  <span className="folderIcon">📁</span>
                  <span className="folderInfo">
                    <b>Phone Music</b>
                    <small>Music on this phone</small>
                  </span>
                  <span className="folderArrow">›</span>
                </button>

                <button
                  className="primary"
                  onClick={() => setTab('Discover')}
                >
                  Discover Music
                </button>
              </>
            ) : (
              <>
                <button
                  className="backButton"
                  onClick={() => {
                    setPlaylistOpen(false);
                    setAddSongsOpen(false);
                  }}
                >
                  ← Playlists
                </button>

                {(() => {
                  const activePlaylist = playlists.find(
                    pl => pl.id === activePlaylistId
                  );

                  if (!activePlaylist) {
                    return (
                      <div className="empty">
                        <div>♫</div>
                        <h2>Playlist not found.</h2>
                      </div>
                    );
                  }

                  return (
                    <>
                      <Title title={activePlaylist.name} />

                      <div className="playlistActions">
                        <button
                          onClick={() => {
                            const name = window.prompt(
                              "Rename playlist:",
                              activePlaylist.name
                            );

                            if (name && name.trim()) {
                              setPlaylists(current =>
                                current.map(pl =>
                                  pl.id === activePlaylist.id
                                    ? { ...pl, name: name.trim() }
                                    : pl
                                )
                              );
                            }
                          }}
                        >
                          ✏️ Rename
                        </button>

                        <button
                          onClick={() => {
                            const confirmed = window.confirm(
                              `Delete "${activePlaylist.name}"?`
                            );

                            if (!confirmed) return;

                            setPlaylists(current =>
                              current.filter(
                                pl => pl.id !== activePlaylist.id
                              )
                            );

                            setActivePlaylistId(null);
                            setPlaylistOpen(false);
                            setAddSongsOpen(false);
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>

                      <button
                        className="primary"
                        onClick={() => setAddSongsOpen(!addSongsOpen)}
                      >
                        ＋ Add Songs to Playlist
                      </button>

                      {addSongsOpen && (
                        <div className="playlistAddPanel">
                          <h3>Select Songs</h3>

                          {deviceMusic.length === 0 ? (
                            <p>No songs found on this device.</p>
                          ) : (
                            <div className="playlistSongPicker">
                              {deviceMusic.map(song => {
                                const alreadyAdded = activePlaylist.songs.some(
                                  item =>
                                    item?.uri === song?.uri ||
                                    item?.id === song?.id
                                );

                                return (
                                  <button
                                    className="playlistPickerRow"
                                    key={song.id || song.uri}
                                    disabled={alreadyAdded}
                                    onClick={() => {
                                      setPlaylists(current =>
                                        current.map(pl => {
                                          if (pl.id !== activePlaylist.id) return pl;

                                          if (
                                            pl.songs.some(
                                              item =>
                                                item?.uri === song?.uri ||
                                                item?.id === song?.id
                                            )
                                          ) {
                                            return pl;
                                          }

                                          return {
                                            ...pl,
                                            songs: [...pl.songs, song]
                                          };
                                        })
                                      );
                                    }}
                                  >
                                    <span className="songArtwork">♪</span>

                                    <span className="songInfo">
                                      <b>{song.title || 'Unknown Song'}</b>
                                      <small>
                                        {song.artist || 'Unknown Artist'}
                                      </small>
                                    </span>

                                    <span>
                                      {alreadyAdded ? '✓' : '＋'}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {activePlaylist.songs.length === 0 ? (
                        <div className="empty">
                          <div>♫</div>
                          <h2>This playlist is empty.</h2>
                          <p>Add songs from your phone using the button above.</p>
                        </div>
                      ) : (
                        <div className="playlistSongList">
                          {activePlaylist.songs.map(song => (
                            <div
                              className="playlistSongRow"
                              key={song.id || song.uri}
                              onClick={() => startSong(song)}
                            >
                              <div className="songArtwork">♪</div>

                              <div className="songInfo">
                                <b>{song.title || 'Unknown Song'}</b>
                                <small>
                                  {song.artist || 'Unknown Artist'}
                                </small>
                              </div>

                              <button
                                onClick={e => {
                                  e.stopPropagation();

                                  setPlaylists(current =>
                                    current.map(pl => {
                                      if (pl.id !== activePlaylist.id) return pl;

                                      return {
                                        ...pl,
                                        songs: pl.songs.filter(
                                          item =>
                                            item?.uri !== song?.uri &&
                                            item?.id !== song?.id
                                        )
                                      };
                                    })
                                  );
                                }}
                                aria-label="Remove song"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
              </>
            )}
          </>
        )}

        {tab === 'Profile' && !settings && !showSignIn && (
          <>
            <Title title="Profile" />

            {!signedIn ? (
              <div className="profile">
                <div className="bigAvatar">♪</div>
                <h2>Welcome to BASHDAT PLAYS</h2>
                <p>Sign in to manage your Bashdat Plays account.</p>

                <button
                  className="primary"
                  onClick={() => setShowSignIn(true)}
                >
                  SIGN IN
                </button>

                <button onClick={() => setSettings(true)}>
                  ⚙️ Settings
                </button>
              </div>
            ) : (
              <div className="profile">
                <div className="bigAvatar">♪</div>

                <h2>Your BASHDAT PLAYS profile</h2>
                <p>Bashdat Plays listener</p>

                <div className="stats">
                  <div>
                    <b>0</b>
                    <small>Followers</small>
                  </div>

                  <div>
                    <b>0</b>
                    <small>Following</small>
                  </div>

                  <div>
                    <b>{playlists.length}</b>
                    <small>Playlists</small>
                  </div>
                </div>

                <button
                  className="profileActionButton"
                  onClick={() => setTab('Library')}
                >
                  🎶 My Playlist
                  <span>→</span>
                </button>

                <button
                  className="profileActionButton artistEntryButton"
                  onClick={() => {
                    setArtistOpen(true);
                    setArtistAuth(null);
                  }}
                >
                  🎤 For Artists
                  <span>→</span>
                </button>

                <button
                  className="profileActionButton"
                  onClick={() => setSettings(true)}
                >
                  ⚙️ Settings
                  <span>→</span>
                </button>

                <button
                  className="profileActionButton"
                  onClick={async () => {
                    try {
                      const { error } = await supabase.auth.signOut();

                      if (error) {
                        throw new Error(error.message);
                      }

                      setSignedIn(false);
                      setFavoriteSongs([]);
                      setRecentlyPlayedSongs([]);
                    } catch (error) {
                      console.error(
                        'Unable to log out:',
                        error.message
                      );
                      alert(
                        'Unable to log out right now: ' +
                        error.message
                      );
                    }
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </>
        )}

        {publicArtistOpen && publicArtist && (
          <div className="publicArtistPage">
            <div className="publicArtistHeader">
              <button
                className="artistBack"
                type="button"
                onClick={goBack}
              >
                ← Back
              </button>

              <span className="artistDashboardLabel">ARTIST</span>
            </div>

            <div className="publicArtistHero">
              <div className="publicArtistAvatar">
                {publicArtist.photo?.uri || publicArtist.artwork ? (
                  <img
                    src={publicArtist.photo?.uri || publicArtist.artwork}
                    alt={publicArtist.name || publicArtist.artistName || 'Artist'}
                  />
                ) : (
                  '🎤'
                )}
              </div>

              <div className="publicArtistIdentity">
                <span className="artistProfileTag">ARTIST</span>
                <h1>
                  {publicArtist.name || publicArtist.artistName || 'Artist'}
                  {publicArtist.verified && (
                    <span
                      className="publicArtistVerified"
                      title="BASHDAT VERIFIED"
                      aria-label="Bashdat Verified artist"
                    >
                      <svg
                        viewBox="0 0 100 100"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M50 3 L60 10 L73 7 L79 20 L91 26 L89 40 L98 50 L90 61 L93 74 L80 80 L74 93 L60 89 L50 98 L39 90 L26 93 L20 80 L7 74 L11 60 L2 50 L10 39 L7 26 L20 20 L26 7 L40 11 Z"
                          fill="#E31B23"
                        />
                        <path
                          d="M29 51 L43 65 L72 34"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </h1>
                <p>
                  {publicArtist.country || 'Country not set'}
                  {' • '}
                  {publicArtist.genre || 'Genre not set'}
                </p>
              </div>

              <div className="publicArtistActions">
                <button
                  className="primary publicArtistFollow"
                  type="button"
                  onClick={async () => {
                    if (!signedIn) {
                      setPendingFollowArtist(publicArtist);
                      setListenerAuthMode('create');
                      setListenerAuthError('');
                      setShowSignIn(true);
                      return;
                    }

                    await toggleArtistFollow(publicArtist.id);
                  }}
                >
                  {artistFollowing ? 'Following' : 'Follow'}
                </button>

                <button
                  className="publicArtistShare"
                  type="button"
                  onClick={async () => {
                    try {
                      await shareMusicWorldItem({
                        kind: 'artist',
                        itemId: publicArtist.id,
                        title: publicArtist.name || publicArtist.artistName || 'Artist',
                        artist: publicArtist.name || publicArtist.artistName || 'Artist',
                        imageUrl: publicArtist.photo?.uri || publicArtist.artwork || ''
                      });
                    } catch (error) {
                      if (error?.message) {
                        console.error('Artist sharing failed:', error.message);
                        alert('Unable to share this artist right now. Please try again.');
                      }
                    }
                  }}
                >
                  ↗ Share
                </button>
              </div>
            </div>

            <div className="publicArtistStats">
              <div>
                <strong>{artistFollowerCount}</strong>
                <span>Followers</span>
              </div>

              <div>
                <strong>{publicArtist.monthlyListeners || 0}</strong>
                <span>Monthly Listeners</span>
              </div>

              <div>
                <strong>{publicArtist.streams || 0}</strong>
                <span>Streams</span>
              </div>
            </div>

            <div className="publicArtistTabs">
              {['Music', 'Releases', 'About'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={publicArtistTab === tab ? 'active' : ''}
                  onClick={() => setPublicArtistTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {publicArtistTab === 'Music' && (
              <>
                <section className="publicArtistSection">
                  <div className="publicArtistSectionHeader">
                    <div>
                      <h2>Latest Release</h2>
                      <small>The newest music from this artist</small>
                    </div>
                  </div>

                  {publicArtist.releases && publicArtist.releases.length > 0 ? (
                    <div className="publicArtistReleaseCard">
                      <div className="publicArtistReleaseArtwork">
                        {publicArtist.releases[0].artwork ? (
                          <img
                            src={publicArtist.releases[0].artwork}
                            alt={publicArtist.releases[0].title || 'Release artwork'}
                          />
                        ) : (
                          '♫'
                        )}
                      </div>
                      <div>
                        <h3>{publicArtist.releases[0].title || 'Untitled Release'}</h3>
                        <p>
                          {publicArtist.releases[0].type || 'Single'}
                          {' • '}
                          {publicArtist.releases[0].genre || publicArtist.genre || 'Music'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="empty">
                      <div>♫</div>
                      <p>No releases yet.</p>
                    </div>
                  )}
                </section>

                <section className="publicArtistSection">
                  <div className="publicArtistSectionHeader">
                    <div>
                      <h2>Popular Songs</h2>
                      <small>Most played music from this artist</small>
                    </div>
                  </div>

                  {publicArtist.songs && publicArtist.songs.length > 0 ? (
                    <div className="publicArtistSongList">
                      {[...publicArtist.songs]
                        .sort((a, b) =>
                          Number(b.totalStreams || 0) -
                          Number(a.totalStreams || 0)
                        )
                        .slice(0, 5)
                        .map((song, index) => (
                        <div
                          className="publicArtistSong"
                          key={song.id || index}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            const audioUrl =
                              song.audioUrl || song.uri || song.audio_url;

                            if (!audioUrl) {
                              alert('This song is not available for playback yet.');
                              return;
                            }

                            startSong({
                              ...song,
                              uri: audioUrl,
                              title: song.title || 'Untitled Song',
                              artist:
                                song.artist ||
                                publicArtist.name ||
                                publicArtist.artistName ||
                                'Unknown Artist',
                              album: 'Bashdat Plays',
                              artwork:
                                song.artwork || song.artworkUrl || ''
                            });
                          }}
                          onKeyDown={(event) => {
                            if (event.target !== event.currentTarget) return;
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              event.currentTarget.click();
                            }
                          }}
                        >
                          <span className="publicArtistSongNumber">
                            {index + 1}
                          </span>

                          <span className="publicArtistSongArtwork">
                            {song.artwork || song.artworkUrl ? (
                              <img
                                src={song.artwork || song.artworkUrl}
                                alt=""
                              />
                            ) : (
                              '♫'
                            )}
                          </span>

                          <span className="publicArtistSongInfo">
                            <strong>{song.title || 'Untitled Song'}</strong>
                            <small>
                              {Number(song.totalStreams || 0)} total streams
                            </small>
                          </span>

                          <span className="publicArtistSongPlayIcon">▶</span>

                          <button
                            className="publicArtistSongShare"
                            type="button"
                            aria-label={`Share ${song.title || 'song'}`}
                            onClick={async (event) => {
                              event.stopPropagation();

                              try {
                                await shareMusicWorldItem({
                                  kind: 'song',
                                  itemId: song.id,
                                  title: song.title || 'Untitled Song',
                                  artist:
                                    song.artist ||
                                    publicArtist.name ||
                                    publicArtist.artistName ||
                                    'Unknown Artist',
                                  imageUrl: song.artwork || song.artworkUrl || ''
                                });
                              } catch (error) {
                                if (error?.message) {
                                  console.error('Song sharing failed:', error.message);
                                  alert('Unable to share this song right now. Please try again.');
                                }
                              }
                            }}
                          >
                            ↗
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty">
                      <div>🎵</div>
                      <p>No songs yet.</p>
                    </div>
                  )}
                </section>
              </>
            )}

            {publicArtistTab === 'Releases' && (
              <section className="publicArtistSection">
                <div className="publicArtistSectionHeader">
                  <div>
                    <h2>All Releases</h2>
                    <small>Open an EP or album to explore its tracks</small>
                  </div>
                </div>

                {publicArtist.releases && publicArtist.releases.length > 0 ? (
                  <div className="publicArtistReleaseList">
                    {publicArtist.releases.map((release, index) => {
                      const isOpen = publicSelectedReleaseId === release.id;
                      const tracks = release.tracks || [];

                      return (
                        <div
                          className="publicArtistReleaseItem"
                          key={release.id || index}
                        >
                          <button
                            className="publicArtistReleaseToggle"
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setPublicSelectedReleaseId(current =>
                                current === release.id ? null : release.id
                              )
                            }
                          >
                            <span className="publicArtistReleaseArtwork">
                              {release.artwork || release.artworkUrl ? (
                                <img
                                  src={release.artwork || release.artworkUrl}
                                  alt=""
                                />
                              ) : (
                                '♫'
                              )}
                            </span>

                            <span className="publicArtistReleaseInfo">
                              <strong>
                                {release.title || 'Untitled Release'}
                              </strong>
                              <small>
                                {release.type || 'Single'}
                                {' • '}
                                {release.trackCount || tracks.length} track
                                {(release.trackCount || tracks.length) === 1
                                  ? ''
                                  : 's'}
                                {' • '}
                                {release.genre || publicArtist.genre || 'Music'}
                              </small>
                            </span>

                            <span className="publicArtistReleaseExpandIcon">
                              {isOpen ? '−' : '+'}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="publicArtistReleaseTracks">
                              {tracks.map((track, trackIndex) => (
                                <button
                                  className="publicArtistReleaseTrack"
                                  key={track.id || trackIndex}
                                  type="button"
                                  onClick={() => {
                                    const audioUrl =
                                      track.audioUrl ||
                                      track.uri ||
                                      track.audio_url;

                                    if (!audioUrl) {
                                      alert(
                                        'This song is not available for playback yet.'
                                      );
                                      return;
                                    }

                                    startSong({
                                      ...track,
                                      uri: audioUrl,
                                      title: track.title || 'Untitled Song',
                                      artist:
                                        track.artist ||
                                        release.artist ||
                                        publicArtist.name ||
                                        publicArtist.artistName ||
                                        'Unknown Artist',
                                      album: release.title || 'Bashdat Plays',
                                      artwork:
                                        track.artwork ||
                                        track.artworkUrl ||
                                        release.artwork ||
                                        '',
                                      playbackQueue: tracks.map((releaseTrack, index) => ({
                                        ...releaseTrack,
                                        uri:
                                          releaseTrack.audioUrl ||
                                          releaseTrack.uri ||
                                          releaseTrack.audio_url ||
                                          '',
                                        title:
                                          releaseTrack.title ||
                                          `Track ${index + 1}`,
                                        artist:
                                          releaseTrack.artist ||
                                          release.artist ||
                                          publicArtist.name ||
                                          publicArtist.artistName ||
                                          'Unknown Artist',
                                        album:
                                          release.title ||
                                          'Bashdat Plays',
                                        artwork:
                                          releaseTrack.artwork ||
                                          releaseTrack.artworkUrl ||
                                          release.artwork ||
                                          ''
                                      })).filter(releaseTrack => releaseTrack.uri)
                                    });
                                  }}
                                >
                                  <span className="publicArtistReleaseTrackNumber">
                                    {track.trackNumber || trackIndex + 1}
                                  </span>
                                  <span className="publicArtistReleaseTrackTitle">
                                    {track.title || 'Untitled Song'}
                                  </span>
                                  <span className="publicArtistReleaseTrackPlay">
                                    ▶
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty">
                    <div>♫</div>
                    <p>No releases yet.</p>
                  </div>
                )}
              </section>
            )}

            {publicArtistTab === 'About' && (
              <section className="publicArtistSection">
                <h2>About</h2>
                <p>
                  {publicArtist.bio || 'This artist has not added a bio yet.'}
                </p>
              </section>
            )}
          </div>
        )}

        {showSignIn && (
          <div className="profile listenerAuthPage">
            <Title title={listenerAuthMode === 'signin' ? 'Sign In' : 'Create Account'} />

            <div className="accountForm">
              {listenerAuthMode === 'create' && (
                <input
                  placeholder="Your name"
                  type="text"
                  value={listenerName}
                  onChange={(e) => {
                    setListenerName(e.target.value);
                    setListenerAuthError('');
                  }}
                />
              )}
              {listenerAuthMode === 'create' && (
                <select
                  value={listenerCountry}
                  onChange={(e) => {
                    setListenerCountry(e.target.value);
                    setListenerAuthError('');
                  }}
                  aria-label="Country"
                  required
                >
                  <option value="">Select your country</option>
                  {COUNTRY_OPTIONS.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              )}

              <input
                placeholder="Email address"
                type="email"
                value={listenerEmail}
                onChange={(e) => {
                  setListenerEmail(e.target.value);
                  setListenerAuthError('');
                }}
              />

              <input
                placeholder="Password"
                type="password"
                value={listenerPassword}
                onChange={(e) => {
                  setListenerPassword(e.target.value);
                  setListenerAuthError('');
                }}
              />

              <button
                className="primary"
                disabled={listenerAuthLoading}
                onClick={async () => {
                  const email = listenerEmail.trim();

                  if (listenerAuthMode === 'create') {
                    const name = listenerName.trim();

                    if (!name || !listenerCountry || !email || !listenerPassword) {
                      setListenerAuthError('Please enter your name, country, email and password.');
                      return;
                    }

                    if (listenerPassword.length < 6) {
                      setListenerAuthError('Password must be at least 6 characters.');
                      return;
                    }

                    setListenerAuthLoading(true);
                    setListenerAuthError('');

                    const { data, error } = await supabase.auth.signUp({
                      email,
                      password: listenerPassword,
                      options: {
                        emailRedirectTo: 'musicworld://auth/callback',
                        data: { displayName: name, country: listenerCountry }
                      }
                    });

                    setListenerAuthLoading(false);

                    if (error) {
                      setListenerAuthError(error.message);
                      return;
                    }

                    if (data?.session) {
                      setSignedIn(true);
                      setShowSignIn(false);
                      setListenerPassword('');
                      setListenerName('');
                      setListenerCountry('');

                      if (pendingFollowArtist) {
                        await toggleArtistFollow(
                          pendingFollowArtist.id
                        );

                        setPublicArtist(current =>
                          current
                            ? {
                                ...current,
                                ...pendingFollowArtist
                              }
                            : pendingFollowArtist
                        );
                        setPublicArtistOpen(true);
                        setPendingFollowArtist(null);

                        await loadArtistFollowerCount(
                          pendingFollowArtist.id
                        );
                        await loadArtistFollowState(
                          pendingFollowArtist.id
                        );
                        await loadPublicArtistStats(
                          pendingFollowArtist.id
                        );
                      }
                    } else {
                      setListenerAuthError(
                        'Account created. Please check your email to confirm your account.'
                      );
                    }

                    return;
                  }

                  if (!email || !listenerPassword) {
                    setListenerAuthError('Please enter your email and password.');
                    return;
                  }

                  setListenerAuthLoading(true);
                  setListenerAuthError('');

                  const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password: listenerPassword
                  });

                  setListenerAuthLoading(false);

                  if (error) {
                    setListenerAuthError(error.message);
                    return;
                  }

                  if (data?.session) {
                    setSignedIn(true);
                    setShowSignIn(false);
                    setListenerPassword('');

                    if (pendingFollowArtist) {
                      const followed = await toggleArtistFollow(
                        pendingFollowArtist.id
                      );

                      if (followed) {
                        setPublicArtist(current =>
                          current
                            ? {
                                ...current,
                                ...pendingFollowArtist
                              }
                            : pendingFollowArtist
                        );
                        setPublicArtistOpen(true);
                        await loadPublicArtistStats(
                          pendingFollowArtist.id
                        );
                      }

                      setPendingFollowArtist(null);
                    }
                  }
                }}
              >
                {listenerAuthLoading ? (listenerAuthMode === 'signin' ? 'Signing In...' : 'Creating Account...') : (listenerAuthMode === 'signin' ? 'Sign In' : 'Create Account')}
              </button>

              {listenerAuthError && (
                <p className="authError">
                  {listenerAuthError}
                </p>
              )}

              <button
                type="button"
                className="authSwitchButton"
                onClick={() => {
                  setListenerAuthMode(
                    mode => mode === 'signin' ? 'create' : 'signin'
                  );
                  setListenerAuthError('');
                }}
              >
                {listenerAuthMode === 'signin'
                  ? 'New to Bashdat Plays? Create an account'
                  : 'Already have an account? Sign in'}
              </button>

            </div>
          </div>
        )}

        {changePasswordOpen && (
          <section className="artistProfileStudio">
            <div className="artistProfileHeader">
              <button
                className="artistBack"
                onClick={() => setChangePasswordOpen(false)}
              >
                ← Account Settings
              </button>

              <span className="artistDashboardLabel">ACCOUNT</span>
              <h1>Change Password</h1>
              <p>Update the password for your Bashdat Plays account.</p>
            </div>

            <div className="artistProfileSection">
              <div className="artistProfileSectionTitle">
                <div>
                  <h2>Password</h2>
                  <small>Your password is securely managed by Bashdat Plays.</small>
                </div>
              </div>

              <div className="artistProfileFields">
                <label>
                  Current Password
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                </label>

                <label>
                  New Password
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                </label>

                <label>
                  Confirm New Password
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </label>
              </div>

              <button
                className="primary"
                onClick={async () => {
                  if (!currentPassword || !newPassword || !confirmNewPassword) {
                    alert('Please complete all password fields.');
                    return;
                  }

                  if (newPassword.length < 6) {
                    alert('New password must be at least 6 characters.');
                    return;
                  }

                  if (newPassword !== confirmNewPassword) {
                    alert('New passwords do not match.');
                    return;
                  }

                  try {
                    const { data: userData, error: userError } =
                      await supabase.auth.getUser();

                    const authenticatedUser = userData?.user;

                    if (userError || !authenticatedUser?.email) {
                      alert('Please sign in again before changing your password.');
                      return;
                    }

                    const { error: verifyError } =
                      await supabase.auth.signInWithPassword({
                        email: authenticatedUser.email,
                        password: currentPassword
                      });

                    if (verifyError) {
                      alert('Current password is incorrect.');
                      return;
                    }

                    const { error: updateError } =
                      await supabase.auth.updateUser({
                        password: newPassword
                      });

                    if (updateError) {
                      alert(updateError.message || 'Could not update your password.');
                      return;
                    }

                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmNewPassword('');
                    setChangePasswordOpen(false);

                    alert('Your Bashdat Plays password was changed successfully.');
                  } catch (error) {
                    alert(error?.message || 'Something went wrong. Please try again.');
                  }
                }}
              >
                Save New Password
              </button>
            </div>
          </section>
        )}

        {accountInfoOpen && (
  <section className="artistProfileStudio">
    <div className="artistProfileHeader">
      <button
        className="artistBack"
        onClick={() => setAccountInfoOpen(false)}
      >
        ← Account Settings
      </button>

      <span className="artistDashboardLabel">ACCOUNT</span>
      <h1>Account Information</h1>
      <p>View the account information saved on this device.</p>
    </div>

    <div className="artistProfileSection">
      <div className="artistProfileSectionTitle">
        <div>
          <h2>Your Account</h2>
          <small>Bashdat Plays account details</small>
        </div>
      </div>

      <div className="artistProfileFields">
        <label>
          Account Type
          <input
            type="text"
            value={artistAccount ? "Artist Account" : "Listener Account"}
            readOnly
          />
        </label>

        <label>
          Email
          <input
            type="text"
            value={artistAccount?.email || "Not available"}
            readOnly
          />
        </label>

        <label>
          Artist Name
          <input
            type="text"
            value={artistAccount?.artistName || "Not available"}
            readOnly
          />
        </label>
      </div>
    </div>
  </section>
)}

{accountInfoOpen && (
  <section className="artistProfileStudio">
    <div className="artistProfileHeader">
      <button
        className="artistBack"
        onClick={() => setAccountInfoOpen(false)}
      >
        ← Account Settings
      </button>

      <span className="artistDashboardLabel">ACCOUNT</span>
      <h1>Account Information</h1>
      <p>View the account information saved on this device.</p>
    </div>

    <div className="artistProfileSection">
      <div className="artistProfileSectionTitle">
        <div>
          <h2>Your Account</h2>
          <small>Bashdat Plays account details</small>
        </div>
      </div>

      <div className="artistProfileFields">
        <label>
          Account Type
          <input
            type="text"
            value={artistAccount ? "Artist Account" : "Listener Account"}
            readOnly
          />
        </label>

        <label>
          Email
          <input
            type="text"
            value={artistAccount?.email || "Not available"}
            readOnly
          />
        </label>

        <label>
          Artist Name
          <input
            type="text"
            value={artistAccount?.artistName || "Not available"}
            readOnly
          />
        </label>
      </div>
    </div>
  </section>
)}

{settings && (
          <div className="settings">
            <Title title="Settings" />

            <section>
              <h2>Appearance</h2>

              <button
                className={theme === 'dark' ? 'selectedTheme' : ''}
                onClick={() => setTheme('dark')}
              >
                ⚫ Bashdat Black {theme === 'dark' ? '✓' : ''}
              </button>

              <button
                className={theme === 'midnight' ? 'selectedTheme' : ''}
                onClick={() => setTheme('midnight')}
              >
                🌌 Midnight Blue {theme === 'midnight' ? '✓' : ''}
              </button>

              <button
                className={theme === 'light' ? 'selectedTheme' : ''}
                onClick={() => setTheme('light')}
              >
                ☀️ Pure Light {theme === 'light' ? '✓' : ''}
              </button>
            </section>

<section>
  <h2>Font</h2>

  <button onClick={() => setFont('system')}>
    🔤 System
  </button>

  <button onClick={() => setFont('modern')}>
    ✨ Modern
  </button>

  <button onClick={() => setFont('classic')}>
    📖 Classic
  </button>

  <button onClick={() => setFont('rounded')}>
    🔵 Rounded
  </button>

  <button onClick={() => setFontStyle('normal')}>
    A Normal
  </button>

  <button onClick={() => setFontStyle('italic')}>
    * Italic
  </button>

  <button onClick={() => setFontSize('small')}>
    Small
  </button>

  <button onClick={() => setFontSize('medium')}>
    Medium
  </button>

  <button onClick={() => setFontSize('large')}>
    Large
  </button>

  <button onClick={() => setFontSize('extra-large')}>
    Extra Large
  </button>
</section>

            <section>
              <h2>Account</h2>

              <button onClick={() => {
                setSettings(false);
                setChangePasswordOpen(true);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
              }}>
                🔐 Change Password
              </button>

              <button onClick={() => {
                setSettings(false);
                setAccountInfoOpen(true);
              }}>
                📧 Account Information
              </button>
            </section>

            <section>
              <h2>Music</h2>

              <button onClick={() => setTab('Library')}>
                🎶 My Playlist
              </button>

              <button onClick={() => {
                setSettings(false);
                openDeviceMusic();
              }}>
                📁 Device Music
              </button>
            </section>

            <section>
              <h2>About</h2>
              <p>A World of Artists. A Standard of Music.</p>
            </section>
          </div>
        )}

      {playlistPickerOpen && playing && (
        <div className="playlistPickerOverlay">
          <div className="playlistPicker">
            <div className="playlistPickerHeader">
              <h2>Add to Playlist</h2>

              <button
                onClick={() => setPlaylistPickerOpen(false)}
                aria-label="Close playlist picker"
              >
                ✕
              </button>
            </div>

            <p>
              {playing.title || playing.song || 'Current song'}
            </p>

            <div className="playlistPickerList">
              {playlists.map(pl => {
                const alreadyAdded = pl.songs.some(
                  item =>
                    item?.uri === playing?.uri ||
                    item?.id === playing?.id
                );

                return (
                  <button
                    key={pl.id}
                    disabled={alreadyAdded}
                    onClick={() => {
                      setPlaylists(current =>
                        current.map(item => {
                          if (item.id !== pl.id) return item;

                          if (
                            item.songs.some(
                              song =>
                                song?.uri === playing?.uri ||
                                song?.id === playing?.id
                            )
                          ) {
                            return item;
                          }

                          return {
                            ...item,
                            songs: [...item.songs, playing]
                          };
                        })
                      );

                      setPlaylistPickerOpen(false);
                    }}
                  >
                    <span className="playlistCardIcon">🎶</span>

                    <span className="playlistCardInfo">
                      <b>{pl.name}</b>
                      <small>
                        {pl.songs.length} {pl.songs.length === 1 ? 'song' : 'songs'}
                      </small>
                    </span>

                    <span>
                      {alreadyAdded ? '✓' : '＋'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              className="primary"
              onClick={() => {
                const name = window.prompt("Enter playlist name:");

                if (name && name.trim()) {
                  const newPlaylist = {
                    id: Date.now().toString(),
                    name: name.trim(),
                    songs: [playing]
                  };

                  setPlaylists(current => [...current, newPlaylist]);
                  setActivePlaylistId(newPlaylist.id);
                  setPlaylistPickerOpen(false);
                }
              }}
            >
              ＋ Create New Playlist
            </button>
          </div>
        </div>
      )}

      </main>

      {searchOpen && tab === 'Search' && !publicArtistOpen && (
        <main className="searchPage">
          <div className="searchPageHeading">
            <h1>Search</h1>
            <p>Discover music, artists and people.</p>
          </div>

          <div className="compactSearch">
            <div className="searchInputWrap">
              <span className="searchInputIcon">⌕</span>
              <input
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search songs, artists, people..."
              />
              {search && (
                <button
                  className="searchClear"
                  type="button"
                  onClick={() => setSearch('')}
                >
                  ×
                </button>
              )}
            </div>

            <div className="searchFilters">
              {['All', 'Songs', 'Artists', 'Users'].map(filter => (
                <button
                  key={filter}
                  type="button"
                  className={searchFilter === filter ? 'active' : ''}
                  onClick={() => setSearchFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="searchResults">
              {!search.trim() ? (
                <div className="searchEmpty">
                  <span>⌕</span>
                  <p>Search for your favourite music, artists or people.</p>
                </div>
              ) : directoryLoading ? (
                <p className="searchStatus">Searching...</p>
              ) : filteredSearch.length === 0 ? (
                <p className="searchStatus">No results found.</p>
              ) : (
                filteredSearch.map((result, index) => {
                  if (result.searchType === 'online') {
                    const artwork = result.artworkUrl || result.artwork;

                    return (
                      <div className="searchResult" key={`song-${result.id || index}`}>
                        <button
                          className="searchResultMain"
                          type="button"
                          onClick={() => startSong({
                            ...result,
                            uri: result.audioUrl,
                            title: result.song || result.title,
                            artist: result.artist,
                            album: 'Bashdat Plays',
                            artwork: result.artworkUrl
                          })}
                        >
                          <span className="searchResultImage songResultImage">
                            {artwork ? (
                              <img src={artwork} alt="" />
                            ) : (
                              <span>♫</span>
                            )}
                          </span>
                          <span className="searchResultInfo">
                            <b>{result.song || result.title}</b>
                            <small>♫ Song · {result.name}</small>
                          </span>
                        </button>
                        <button
                          className="searchAddButton"
                          type="button"
                          onClick={() => addToPlaylist(result)}
                          aria-label="Add to playlist"
                        >
                          ＋
                        </button>
                      </div>
                    );
                  }

                  const isArtist = result.account_type === 'artist';
                  const profileName = result.display_name || 'Unnamed profile';

                  return (
                    <div className="searchResult" key={`profile-${result.id}`}>
                      <button
                        className="searchResultMain"
                        type="button"
                        onClick={() => {
                          if (isArtist) {
                            openPublicArtist({
                              id: result.id,
                              name: profileName,
                              artistName: profileName,
                              country: result.country || ''
                            });
                          } else {
                            alert('Public member profiles are coming in the next stage.');
                          }
                        }}
                      >
                        <span className="searchResultImage profileResultImage">
                          {result.photo_url || result.avatar_url ? (
                            <img
                              src={result.photo_url || result.avatar_url}
                              alt=""
                            />
                          ) : (
                            <span>{profileName.trim().charAt(0).toUpperCase()}</span>
                          )}
                        </span>
                        <span className="searchResultInfo">
                          <b>{profileName}</b>
                          <small>
                            {isArtist ? '🎤 Artist' : '👤 User'}
                            {result.country ? ` · ${result.country}` : ''}
                          </small>
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </main>
      )}
      {!artistOpen && !publicArtistOpen && (
        <nav className="bottomNav">
          {['Discover', 'Search', 'Charts', 'Library', 'Profile'].map(x => (
          <button
            className={`navItem ${tab === x && !settings && !showSignIn ? 'active' : ''}`}
            onClick={() => {
              setNavigationStack([x]);
              setTab(x);
              setSettings(false);
              setChangePasswordOpen(false);
              setAccountInfoOpen(false);
              setShowSignIn(false);
              setArtistOpen(false);
              setArtistAuth(null);
              setArtistMusicOpen(false);
              setArtistProfileOpen(false);
              setArtistAnalyticsOpen(false);
              setArtistAudienceOpen(false);
              setArtistEarningsOpen(false);

              if (x === 'Search') {
                setSearchOpen(true);
              } else {
                setSearchOpen(false);
              }
            }}
            key={x}
          >
            <span className="navIcon">
              {{
                Discover: '◉',
                Search: '⌕',
                Charts: '▥',
                Library: '♫',
                Profile: '●'
              }[x]}
            </span>
            <span className="navLabel">{x}</span>
          </button>
          ))}
        </nav>
      )}

      {(settings || changePasswordOpen || accountInfoOpen || showSignIn || searchOpen || expandedPlayer || artistOpen || artistProfileEditOpen || artistReleaseOpen || artistMusicOpen || artistProfileOpen || artistAnalyticsOpen || artistAudienceOpen || artistEarningsOpen) && (
        <button className="backButton" onClick={goBack}>
          ← Back
        </button>
      )}

      {playing && !expandedPlayer && (
        <div
          className="player"
          onClick={() => setExpandedPlayer(true)}
        >
          <div className="cover">
            {playing.artwork ? (
              <img
                src={playing.artwork}
                alt=""
              />
            ) : (
              '♪'
            )}
          </div>

          <div className="pmeta">
            <b>{playing.title || playing.song || 'Unknown Song'}</b>
            <span className="playerArtist">
              {playing.artist || playing.artistName || playing.name || 'Unknown Artist'}
            </span>
          </div>

          <button
            onClick={async e => {
              e.stopPropagation();

              try {
                if (!Capacitor.isNativePlatform()) {
                  if (webAudioRef.current) {
                    webAudioRef.current.pause();
                    webAudioRef.current.removeAttribute('src');
                    webAudioRef.current.load();
                    webAudioRef.current = null;
                  }
                } else {
                  await DeviceMusic.stop();
                }
              } catch (error) {
                console.error("Stop playback error:", error);
              }
              setPlaying(null);
              setIsPlaying(false);
              setCurrentTime(0);
              setDuration(0);
            }}
          >
            ✕
          </button>

          <button
            className={`play${isSongLoading ? " isLoading" : ""}`}
            onClick={togglePlayback}
            disabled={isSongLoading}
            aria-label={isSongLoading ? "Loading song" : isPlaying ? "Pause" : "Play"}
            aria-busy={isSongLoading}
          >
            {isSongLoading ? <span className="playerLoadingSpinner" aria-hidden="true" /> : isPlaying ? "❚❚" : "▶"}
          </button>

          <button
            onClick={e => {
              e.stopPropagation();
              openPlaylistPicker(playing);
            }}
          >
            ＋
          </button>
        </div>
      )}

      {playing && expandedPlayer && (
        <div className="fullPlayer">
          <button
            className="minimize"
            onClick={() => setExpandedPlayer(false)}
          >
            ↓
          </button>

          <div className="largeCover">
            {playing.artwork ? (
              <img
                src={playing.artwork}
                alt=""
              />
            ) : (
              '♪'
            )}
          </div>

          <p className="eyebrow">NOW PLAYING</p>
          <h1>{playing.title || playing.song || 'Unknown Song'}</h1>
          <p>
            <button
              type="button"
              className="playerArtistButton"
              onClick={openPlayingArtist}
            >
              {playing.artist || playing.artistName || playing.name || 'Unknown Artist'}
            </button>
            {playing.country ? ` · ${playing.country}` : ''}
          </p>

          <div
            className="progress"
            ref={seekBarRef}
            onPointerDown={handleSeekPointerDown}
            onPointerMove={handleSeekPointerMove}
            onPointerUp={handleSeekPointerUp}
            onPointerCancel={handleSeekPointerUp}
            role="slider"
            aria-label="Song progress"
            aria-valuemin="0"
            aria-valuemax={duration || 0}
            aria-valuenow={currentTime}
          >
            <span
              style={{
                width: `${duration ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0}%`
              }}
            ></span>

            <div
              className="seekThumb"
              style={{
                left: `${duration ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0}%`
              }}
            ></div>
          </div>

          <div className="times">
            <small>{formatTime(currentTime)}</small>
            <small>{formatTime(duration)}</small>
          </div>

          <div className="controls">
            <button
              className={`utilityButton ${shuffleEnabled ? 'activeUtility' : ''}`}
              aria-label={shuffleEnabled ? "Disable Shuffle" : "Enable Shuffle"}
              type="button"
              onClick={() => setShuffleEnabled(value => !value)}
            >
              🔀
            </button>

            <button
              className="skipButton"
              onClick={playPrevious}
              aria-label="Previous song"
            >
              ⏮
            </button>

            <button
              className={`playButton${isSongLoading ? " isLoading" : ""}`}
              onClick={togglePlayback}
              disabled={isSongLoading}
              aria-label={isSongLoading ? "Loading song" : isPlaying ? "Pause" : "Play"}
              aria-busy={isSongLoading}
            >
              {isSongLoading ? <span className="playerLoadingSpinner" aria-hidden="true" /> : isPlaying ? "❚❚" : "▶"}
            </button>

            <button
              className="skipButton"
              onClick={playNext}
              aria-label="Next song"
            >
              ⏭
            </button>

            <button
              className={`utilityButton repeatButton repeat-${repeatMode}`}
              aria-label={
                repeatMode === 'off'
                  ? "Repeat Off"
                  : repeatMode === 'all'
                    ? "Repeat All"
                    : "Repeat One"
              }
              type="button"
              onClick={async () => {
                const nextMode =
                  repeatMode === 'off'
                    ? 'all'
                    : repeatMode === 'all'
                      ? 'one'
                      : 'off';

                setRepeatMode(nextMode);

                try {
                  if (Capacitor.isNativePlatform()) {
                    await DeviceMusic.setRepeatMode({
                      repeatMode: nextMode
                    });
                  }
                } catch (error) {
                  console.error('Repeat mode error:', error);
                }
              }}
            >
              <span className="repeatIcon">🔁</span>
              {repeatMode === 'one' && (
                <span className="repeatOneBadge">1</span>
              )}
            </button>
          </div>

          <div className="playerActionRow">
            <button
              className="playerActionButton"
              onClick={() => openPlaylistPicker(playing)}
            >
              ＋ <span>Add to Playlist</span>
            </button>
          </div>

          <div className="playerActionButtons">
{playing && onlineSongs.some(
            song => song?.id === playing?.id
          ) && (
            <div className="playerActionRow">
              <button
                className="playerActionButton favoritePlayerButton"
                onClick={() => toggleFavorite(playing)}
                type="button"
              >
                {favoriteSongs.some(
                  song => song?.id === playing?.id
                )
                  ? '❤️ Remove from Favorites'
                  : '♡ Add to Favorites'}
              </button>
            </div>
          )}

          {playing && onlineSongs.some(
            song => song?.id === playing?.id
          ) && (
            <div className="playerActionRow">
              <button
                className="playerActionButton offlineDownloadButton"
                onClick={async () => {
                  try {
                    await downloadSongForOffline(playing);
                  } catch (error) {
                    console.error('Offline download error:', error);
                  }
                }}
                disabled={
                  offlineMusicLoading ||
                  offlineSongs.some(song => song?.id === playing?.id)
                }
              >
                {offlineSongs.some(song => song?.id === playing?.id)
                  ? '✓ Available Offline'
                  : offlineMusicLoading
                    ? 'Downloading...'
                    : '↓ Download for Offline'}
              </button>
            </div>
          )}

                    </div>

          <section className="playerLyricsPanel" aria-label="Song lyrics">
            <div className="playerLyricsHeading">
              <span>LYRICS</span>
              <span className="playerLyricsAccent">♪</span>
            </div>

            {playerLyricsLoading ? (
              <p className="playerLyricsMessage">Loading lyrics...</p>
            ) : playerLyricsError ? (
              <p className="playerLyricsMessage">{playerLyricsError}</p>
            ) : playerLyricsTimedLines.length ? (
              <div className="playerLyricsSynced">
                {playerLyricsTimedLines.map((line, index) => (
                  <div
                    key={`${line.time}-${index}`}
                    ref={index === activeLyricsIndex ? activeLyricsLineRef : null}
                    className={`playerLyricsLine ${
                      index === activeLyricsIndex ? 'active' : ''
                    }`}
                  >
                    {line.text}
                  </div>
                ))}
              </div>
            ) : playerLyricsText ? (
              <div className="playerLyricsText">{playerLyricsText}</div>
            ) : (
              <p className="playerLyricsMessage">
                Lyrics haven't been added for this song yet.
              </p>
            )}
          </section>

        </div>
      )}

    </div>
  );
}

function Section({ title, action, onAction, children }) {
  return (
    <section>
      <div className="sectionHead">
        <h2>{title}</h2>
        {action && (
          <button onClick={onAction}>
            {action} →
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function Title({ title }) {
  return (
    <div className="title">
      <p className="eyebrow">BASHDAT PLAYS</p>
      <h1>{title}</h1>
    </div>
  );
}

function Track({ a, onPlay }) {
  return (
    <button className="track" onClick={onPlay}>
      <div className="art">♫</div>
      <b>#{a.rank} · {a.song}</b>
      <small>{a.name} · {a.country}</small>
      <span>▶</span>
    </button>
  );
}

createRoot(document.getElementById('root')).render(<App />);
