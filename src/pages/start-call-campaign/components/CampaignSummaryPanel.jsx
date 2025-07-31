import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const CampaignSummaryPanel = ({ 
  selectedContacts, 
  selectedTemplate, 
  contacts,
  onStartCampaign,
  isStarting 
}) => {
  const [campaignName, setCampaignName] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState('');
  const [conversationEnded, setConversationEnded] = useState(false);
    const [message, setMessage] = useState('');


  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef([]);
  const silenceTimer = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const micStreamRef = useRef(null);
  const ws = useRef(null);

  const SILENCE_THRESHOLD = 0.01;
  const SILENCE_DURATION = 1000;

  const selectedContactsData = contacts.filter(contact => 
    selectedContacts.includes(contact.id)
  );

  console.log("contacts", contacts);
  console.log("selectedTemplate", selectedTemplate);
  console.log("selectedContacts", selectedContacts);
  

  const estimatedDuration = selectedTemplate && selectedContacts.length > 0
    ? Math.ceil((selectedContacts.length * parseInt(selectedTemplate.avgDuration.replace('m', ''))) / 60)
    : 0;

    useEffect(() => {
    let wsInstance;

    const connectWebSocket = () => {
      wsInstance = new WebSocket('ws://localhost:5000/ws');
      ws.current = wsInstance;

      wsInstance.onopen = () => {
        console.log('✅ WebSocket connected');
      };

      wsInstance.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('📩 Message received:', data);

        if (data.type === 'bot_response') {
          // setBotResponse(data);

          if (data.audioBase64) {
            const audio = new Audio(`data:audio/mp3;base64,${data.audioBase64}`);
            console.log("audio", audio);
            
            audio.play();

            audio.onended = () => {
              console.log("🎙️ Bot finished speaking, start user recording...");
              startRecording();
            };
          }
        }
      };

      wsInstance.onclose = () => {
        console.log('🔌 WebSocket disconnected. Retrying in 1s...');
        setTimeout(connectWebSocket, 1000); // reconnect
      };

      wsInstance.onerror = (err) => {
        console.error('❌ WebSocket error:', err.message);
      };
    };

    connectWebSocket();

    return () => {
      if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
        wsInstance.close();
      }
    };
  }, []);

    useEffect(() => {
    fetch('http://localhost:5000/')
      .then(res => res.text())
      .then(data => setMessage(data))
      .catch(err => console.error('Backend fetch error:', err));
  }, []);

   const detectSilence = () => {
    if (conversationEnded) return;

    const buffer = new Uint8Array(analyserRef.current.fftSize);
    analyserRef.current.getByteTimeDomainData(buffer);

    const volume = buffer.reduce((sum, val) => {
      const norm = (val - 128) / 128;
      return sum + norm * norm;
    }, 0) / buffer.length;

    if (volume < SILENCE_THRESHOLD) {
      if (!silenceTimer.current) {
        silenceTimer.current = setTimeout(() => {
          stopRecording();
        }, SILENCE_DURATION);
      }
    } else {
      clearTimeout(silenceTimer.current);
      silenceTimer.current = null;
    }

    requestAnimationFrame(detectSilence);
  };

  const startRecording = async () => {
     const campaignData = {
      name: campaignName || `Campaign - ${new Date().toLocaleDateString()}`,
      contactIds: selectedContacts,
      templateId: selectedTemplate.id,
      scheduledTime: scheduledTime || 'immediate',
      estimatedDuration,
      createdAt: new Date().toISOString()
    };
    // onStartCampaign(campaignData);
    console.log("campaignData",campaignData);

     // ✅ Send template to backend before audio recording starts
  if (ws.current && ws.current.readyState === WebSocket.OPEN) {
    ws.current.send(JSON.stringify({
      type: "template",
      data: selectedTemplate
    }));
    console.log("📝 Sent template to backend");
  }

  // Wait a second before beginning to record (optional)
  // setTimeout(() => {
  //   beginMicRecording();
  // }, 1000);

    if (conversationEnded) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      sourceRef.current.connect(analyserRef.current);

      detectSilence();

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        audioChunks.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(audioChunks.current, { type: "audio/webm" });

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result.split(',')[1];
          sendAudio(base64Audio);
        };
        reader.readAsDataURL(blob);

        setStatus("⏳ Bot replying...");
        audioChunks.current = [];

        if (audioContextRef.current) {
          audioContextRef.current.close();
        }

        clearTimeout(silenceTimer.current);
      };

      mediaRecorderRef.current.start();
      setRecording(true);
      setStatus("🎙️ Listening...");
    } catch (err) {
      console.error("❌ Mic error:", err);
      setStatus("Mic access error.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setRecording(false);
      setStatus("Processing...");
    }
  };

  const endConversation = () => {
    setConversationEnded(true);
    setStatus("🛑 Conversation ended.");

    stopRecording();

    // Stop media stream tracks
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    clearTimeout(silenceTimer.current);
  };

  // Allow parent to restart
  // useImperativeHandle(ref, () => ({
  //   startRecording,
  //   endConversation
  // }));

    const sendAudio = (base64Audio) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      console.log('🎙️ Sending audio via WebSocket...');
      ws.current.send(JSON.stringify({
        type: 'audio',
        audioData: base64Audio
      }));
    } else {
      console.error('❌ WebSocket is not open');
    }
  };


  const canStartCampaign = selectedContacts.length > 0 && selectedTemplate;

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Campaign Summary
        </h3>
        <p className="text-sm text-muted-foreground">
          Review your campaign details before starting
        </p>
      </div>

      {/* Campaign Details */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Campaign Name */}
        <div>
          <Input
            label="Campaign Name"
            type="text"
            placeholder="Enter campaign name (optional)"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            description="Leave blank to auto-generate based on date"
          />
        </div>

        {/* Selected Contacts Summary */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-foreground flex items-center space-x-2">
              <Icon name="Users" size={18} />
              <span>Selected Contacts</span>
            </h4>
            <span className="text-lg font-semibold text-primary">
              {selectedContacts.length}
            </span>
          </div>
          
          {selectedContactsData.length > 0 && (
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {selectedContactsData.slice(0, 5).map(contact => (
                <div key={contact.id} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{contact.name}</span>
                  <span className="text-muted-foreground">{contact.phone}</span>
                </div>
              ))}
              {selectedContactsData.length > 5 && (
                <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
                  +{selectedContactsData.length - 5} more contacts
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Template Summary */}
        {selectedTemplate && (
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-foreground flex items-center space-x-2">
                <Icon name="FileText" size={18} />
                <span>Selected Template</span>
              </h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                {selectedTemplate.type}
              </span>
            </div>
            
            <div className="space-y-2">
              <div>
                <span className="font-medium text-foreground">{selectedTemplate.title}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                {selectedTemplate.description}
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                <div className="text-center">
                  <div className="text-sm font-semibold text-success">
                    {selectedTemplate.successRate}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Success Rate
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-semibold text-foreground">
                    {selectedTemplate.avgDuration}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Avg Duration
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Estimates */}
        {canStartCampaign && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h4 className="font-medium text-foreground mb-3 flex items-center space-x-2">
              <Icon name="Clock" size={18} />
              <span>Campaign Estimates</span>
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {estimatedDuration}h
                </div>
                <div className="text-xs text-muted-foreground">
                  Estimated Duration
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(selectedTemplate.successRate * selectedContacts.length / 100)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Expected Conversions
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scheduling Options */}
        <div>
          <Input
            label="Schedule Campaign"
            type="datetime-local"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            description="Leave blank to start immediately"
            min={new Date().toISOString().slice(0, 16)}
          />
        </div>

        {/* Campaign Settings */}
        <div className="bg-muted/30 rounded-lg p-4">
          <h4 className="font-medium text-foreground mb-3 flex items-center space-x-2">
            <Icon name="Settings" size={18} />
            <span>Campaign Settings</span>
          </h4>
          
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Call Interval</span>
              <span className="text-foreground">30 seconds</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Max Retries</span>
              <span className="text-foreground">3 attempts</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Recording</span>
              <span className="text-success">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">AI Analysis</span>
              <span className="text-success">Enabled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-border bg-muted/30">
        {!canStartCampaign && (
          <div className="mb-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <div className="flex items-center space-x-2 text-warning">
              <Icon name="AlertTriangle" size={16} />
              <span className="text-sm font-medium">
                Please select contacts and a template to continue
              </span>
            </div>
          </div>
        )}
        
        <Button
          onClick={startRecording }
          disabled={!canStartCampaign || isStarting}
          loading={isStarting}
          variant="default"
          size="lg"
          fullWidth
          iconName="Phone"
          iconPosition="left"
        >
          {isStarting ? 'Starting Campaign...' : 'Start Campaign'}
        </Button>
        
        <div className="text-center mt-3">
          <p className="text-xs text-muted-foreground">
            Campaign will begin {scheduledTime ? 'at scheduled time' : 'immediately'} with AI-powered calling
          </p>
        </div>
      </div>
    </div>
  );
};

export default CampaignSummaryPanel;