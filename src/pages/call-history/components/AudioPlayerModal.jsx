import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AudioPlayerModal = ({ isOpen, onClose, callData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const audioRef = useRef(null);

  // Mock audio URL - in real app this would come from callData.recordingUrl
  const audioUrl = "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav";

  useEffect(() => {
    if (isOpen && audioRef.current) {
      audioRef.current.load();
      setIsLoading(true);
    }
  }, [isOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handlePlaybackRateChange = (rate) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const skipTime = (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-150 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-card border border-border rounded-lg shadow-modal w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
              <Icon name="Play" size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Call Recording</h2>
              <p className="text-sm text-muted-foreground">
                {callData?.contactName} • {callData?.phoneNumber}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <Icon name="X" size={20} />
          </Button>
        </div>

        {/* Audio Player */}
        <div className="p-6">
          <audio
            ref={audioRef}
            src={audioUrl}
            preload="metadata"
            className="hidden"
          />

          {/* Waveform Visualization (Mock) */}
          <div className="mb-6">
            <div className="flex items-center justify-center h-24 bg-muted/30 rounded-lg mb-4">
              <div className="flex items-end space-x-1 h-16">
                {Array.from({ length: 50 }, (_, i) => (
                  <div
                    key={i}
                    className={`w-1 bg-primary/30 rounded-full transition-all duration-200 ${
                      i < (currentTime / duration) * 50 ? 'bg-primary' : ''
                    }`}
                    style={{
                      height: `${Math.random() * 60 + 10}%`,
                      animationDelay: `${i * 50}ms`
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative">
              <div
                className="w-full h-2 bg-muted rounded-full cursor-pointer"
                onClick={handleSeek}
              >
                <div
                  className="h-full bg-primary rounded-full transition-all duration-200"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-muted-foreground font-mono">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center space-x-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(-10)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icon name="RotateCcw" size={20} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(-5)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icon name="Rewind" size={20} />
            </Button>

            <Button
              variant="default"
              size="lg"
              onClick={togglePlayPause}
              disabled={isLoading}
              className="w-14 h-14 rounded-full"
            >
              {isLoading ? (
                <Icon name="Loader2" size={24} className="animate-spin" />
              ) : (
                <Icon name={isPlaying ? "Pause" : "Play"} size={24} />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(5)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icon name="FastForward" size={20} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(10)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icon name="RotateCw" size={20} />
            </Button>
          </div>

          {/* Additional Controls */}
          <div className="flex items-center justify-between">
            {/* Volume Control */}
            <div className="flex items-center space-x-2">
              <Icon name="Volume2" size={16} className="text-muted-foreground" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-muted rounded-full appearance-none cursor-pointer"
              />
            </div>

            {/* Playback Speed */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Speed:</span>
              <div className="flex space-x-1">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <Button
                    key={rate}
                    variant={playbackRate === rate ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handlePlaybackRateChange(rate)}
                    className="text-xs px-2 py-1"
                  >
                    {rate}x
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Call Details */}
        <div className="border-t border-border p-6 bg-muted/30">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Call Date</p>
              <p className="font-medium text-foreground">
                {new Date(callData?.dateTime).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Template Used</p>
              <p className="font-medium text-foreground">{callData?.templateName}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Call Outcome</p>
              <p className="font-medium text-foreground">
                {callData?.outcome?.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ') || 'Not specified'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AudioPlayerModal;