import React, { useEffect, useRef, useState } from "react";
import { CloudUpload, Mic, StopCircle, Play, Trash2 } from "lucide-react";

// AdminSettings component: Route /train-agent
// Tailwind + simple client-side recorder + upload + voices list UI

export default function TrainCallingAgent() {
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("");
  const [voices, setVoices] = useState([]); // saved voices from DB
  const [uploading, setUploading] = useState(false);
  const audioRef = useRef(null);
  const streamRef = useRef(null);

  // fetch existing voices on mount (example endpoint)
  useEffect(() => {
    async function loadVoices() {
      try {
        const res = await fetch(`/api/voices`);
        if (res.ok) {
          const data = await res.json();
          setVoices(data.voices || []);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadVoices();
  }, []);

  // start recording using MediaRecorder
  const startRecording = async () => {
    setStatus("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream, { mimeType: "audio/webm" });
      setChunks([]);
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) setChunks((c) => [...c, e.data]);
      };
      mr.onstop = () => finishRecording();
      mr.start();
      setMediaRecorder(mr);
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      setStatus("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
    }
    setIsRecording(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const finishRecording = () => {
    const blob = new Blob(chunks, { type: "audio/webm" });
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setFileName(`recording-${Date.now()}.webm`);
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFileName(f.name);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
    setChunks([f]);
  };

  // Upload to backend which will call ElevenLabs /api/addVoice
  const handleTrain = async (e) => {
    e?.preventDefault();
    if (!previewUrl || !chunks.length) {
      setStatus("Please record or select a voice sample (≥ 20s recommended).");
      return;
    }

    setUploading(true);
    setStatus("Uploading sample and requesting voice clone...");

    try {
      const form = new FormData();
      // If chunk is a File (from input), use it directly otherwise convert blob
      const first = chunks[0];
      let blob;
if (first instanceof File) {
  blob = first;
} else {
  blob = new Blob(chunks, { type: "audio/webm" });
}
form.append("file", blob, fileName || `sample-${Date.now()}.webm`);
form.append("name", `User Voice ${Date.now()}`);

      // console.log("NEXT_PUBLIC_ELEVENLABS_API_KEY", process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY);
      

      const res = await fetch(`https://tele-core-production.up.railway.app/api/train-voice`, {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to upload");
      }

      const data = await res.json();
      // expected { voiceId, name }
      setStatus("Voice training started — saved voice ID.");

      // update local list
      setVoices((v) => [{ id: data.voiceId, name: data.name, createdAt: new Date().toISOString() }, ...v]);

    } catch (err) {
      console.error(err);
      setStatus("Upload / training failed: " + (err.message || ""));
    } finally {
      setUploading(false);
    }
  };

  const handlePlay = (url) => {
    if (!url) return;
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.play();
    }
  };
 
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this voice?")) return;
    try {
      const res = await fetch(`/api/voices/${id}`, { method: "DELETE" });
      if (res.ok) setVoices((v) => v.filter((x) => x.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Train AI Caller Voice</h1>
          <p className="text-sm text-slate-500 mt-1">Record or upload a clear audio sample and train a cloned voice for the AI calling agent.</p>
        </div>
        <div className="text-sm text-slate-600">Route: <code className="bg-slate-100 px-2 py-1 rounded">/train-agent</code></div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Recording & Upload */}
        <section className="md:col-span-2 bg-white rounded-2xl p-6 shadow">
          <h2 className="text-lg font-medium mb-3">1. Record or Upload Sample</h2>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 border border-dashed border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center">
              <div className="flex items-center gap-3">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium shadow-sm focus:outline-none ${isRecording ? 'bg-red-500 text-white' : 'bg-indigo-600 text-white'}`}
                >
                  {isRecording ? <StopCircle size={16} /> : <Mic size={16} />}
                  {isRecording ? 'Stop' : 'Record'}
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-slate-50 border cursor-pointer">
                  <CloudUpload size={14} />
                  <input type="file" accept="audio/*" onChange={handleFileChange} className="hidden" />
                  <span className="text-sm">Upload</span>
                </label>
              </div>

              <p className="mt-4 text-sm text-slate-500 text-center">Recommended: 30–60 seconds of clean audio (no background noise). You can re-record as needed.</p>

              {previewUrl ? (
                <div className="w-full mt-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Play size={16} className="text-slate-600" />
                      <div>
                        <div className="font-medium">{fileName || 'Sample'}</div>
                        <div className="text-xs text-slate-500">Preview your recording or uploaded file</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handlePlay(previewUrl)} className="px-3 py-1 rounded-md border">Play</button>
                      <button onClick={() => { setPreviewUrl(''); setChunks([]); setFileName(''); }} className="px-3 py-1 rounded-md border text-red-600">Clear</button>
                    </div>
                  </div>
                  <audio ref={audioRef} className="w-full mt-3" controls src={previewUrl}></audio>
                </div>
              ) : (
                <div className="w-full mt-6 text-center text-slate-400">No sample selected</div>
              )}

            </div>

            <div className="w-72 bg-slate-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">Quick Actions</h3>
              <ol className="text-sm space-y-2 text-slate-600">
                <li>1. Record a clear voice sample (30–60s)</li>
                <li>2. Or upload an existing .wav/.mp3</li>
                <li>3. Click <strong>Train Voice</strong> to send to ElevenLabs</li>
                <li>4. Wait for the voice to be created — it will appear below</li>
              </ol>

              <div className="mt-4">
                <button onClick={handleTrain} disabled={uploading} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-emerald-600 text-white font-medium disabled:opacity-60">
                  <CloudUpload size={14} />
                  {uploading ? 'Uploading...' : 'Train Voice'}
                </button>
              </div>

              {status && <p className="mt-3 text-xs text-slate-600">{status}</p>}
            </div>
          </div>

        </section>

        {/* Right: Saved voices */}
        <aside className="bg-white rounded-2xl p-4 shadow h-fit">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-md font-medium">Saved Voices</h3>
            <span className="text-xs text-slate-500">{voices.length} found</span>
          </div>

          <div className="space-y-3">
            {voices.length === 0 && (
              <div className="text-sm text-slate-500">No voices yet — trained voices will appear here.</div>
            )}

            {voices.map((v) => (
              <div key={v.id} className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-12 h-12 bg-indigo-50 rounded-md flex items-center justify-center text-indigo-600 font-semibold">{(v.name || 'U').charAt(0)}</div>
                <div className="flex-1">
                  <div className="font-medium">{v.name || 'Untitled'}</div>
                  <div className="text-xs text-slate-500">ID: <code className="bg-slate-100 px-1 py-0.5 rounded">{v.id}</code></div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handlePlay(`/api/voices/${v.id}/sample`)} title="Play sample" className="p-2 rounded-md border"><Play size={14} /></button>
                  <button onClick={() => handleDelete(v.id)} title="Delete" className="p-2 rounded-md border text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}

          </div>

          <div className="mt-4 text-xs text-slate-500">Note: Voices are created on ElevenLabs. You control uploads and consent.</div>
        </aside>
      </main>

      <footer className="mt-6 text-sm text-slate-500">Tips: use a quiet room, a decent microphone, and speak naturally. Avoid heavy background music.</footer>
    </div>
  );
}
