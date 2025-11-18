import React, { useState, useEffect } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { FaMicrophone } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
import Waveform from './components/Waveform';
import extractIntentAndEntity from './utils/extractIntentAndEntity';

function App() {
  const [isListening, setIsListening] = useState(false);
  const [waveform, setWaveform] = useState(false);

  const [deviceStatus, setDeviceStatus] = useState({
    light: false,
    fan: false,
    ac: false,
    door: false,
  });

  const {
    transcript,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      toast.error('Your browser does not support speech recognition.');
    }
  }, [browserSupportsSpeechRecognition]);

  useEffect(() => {
    if (!isListening && transcript) {
      handleCommand(transcript);
    }
  }, [isListening, transcript]);

  const handleMicClick = () => {
    if (isListening) {
      SpeechRecognition.stopListening();
      setIsListening(false);
      setWaveform(false);
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: false });
      setIsListening(true);
      setWaveform(true);
    }
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const handleCommand = async (text) => {
    const { intent, entity } = extractIntentAndEntity(text);

    if (!intent) {
      speak("Sorry, I didn't understand that.");
      toast.warn("Unknown command.");
      return;
    }

    try {
      switch (intent) {
        case 'getWeather':
          const weatherRes = await fetch(`http://localhost:5050/api/weather?city=${entity}`);
          const weatherData = await weatherRes.json();
          const weatherMsg = `The weather in ${entity} is ${weatherData.temp}°C with ${weatherData.description}.`;
          speak(weatherMsg);
          toast.success(weatherMsg);
          break;

        case 'playMusic':
          const musicMsg = `Playing ${entity} on Spotify.`;
          speak(musicMsg);
          toast.info(musicMsg);
          break;

        case 'generalQuestion':
          const gptRes = await fetch('http://localhost:5050/api/gpt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text }),
          });
          const gptData = await gptRes.json();
          speak(gptData.reply);
          toast.success(gptData.reply);
          break;

        default:
          if (intent.startsWith('iot')) {
            const iotRes = await fetch(`http://localhost:5050/api/iot/${entity}`);
            const iotData = await iotRes.json();
            speak(iotData.message);
            toast.success(iotData.message);

            const deviceKey = ['light', 'fan', 'ac', 'door'].find(dev => entity.includes(dev));
            if (deviceKey) {
              setDeviceStatus(prev => ({
                ...prev,
                [deviceKey]: entity.includes('on') || entity.includes('lock'),
              }));
            }
          } else {
            speak("Sorry, I don't know how to do that yet.");
            toast.warn("Command not implemented.");
          }
          break;
      }
    } catch (err) {
      speak("Something went wrong.");
      toast.error('Backend error occurred.');
      console.error(err);
    }
  };

  const toggleDevice = async (device) => {
    try {
      const res = await fetch(`http://localhost:5050/api/iot/${device}`);
      const data = await res.json();
      speak(data.message);
      toast.success(data.message);

      setDeviceStatus(prev => ({
        ...prev,
        [device]: !prev[device]
      }));
    } catch (err) {
      toast.error(`Failed to toggle ${device}`);
    }
  };

  return (
    <div className="app-container">
      <h1 className="app-title">🧠 AI Voice Assistant</h1>

      <div className={`mic-container ${isListening ? 'glow' : ''}`} onClick={handleMicClick}>
        <FaMicrophone className="mic-icon" />
      </div>

      {waveform && <Waveform />}

      <p className="transcript">
        {transcript || 'Click the mic and speak your command...'}
      </p>

      <div className="button-group">
        <button onClick={() => toggleDevice('light')}>
          💡 {deviceStatus.light ? 'Turn Off' : 'Turn On'} Light
        </button>
        <button onClick={() => toggleDevice('fan')}>
          🌀 {deviceStatus.fan ? 'Turn Off' : 'Turn On'} Fan
        </button>
        <button onClick={() => toggleDevice('ac')}>
          ❄️ {deviceStatus.ac ? 'Turn Off' : 'Turn On'} AC
        </button>
        <button onClick={() => toggleDevice('door')}>
          🔒 {deviceStatus.door ? 'Unlock' : 'Lock'} Door
        </button>
      </div>

      <div className="status-panel">
        <div className="status-row">
          <span className={`icon light ${deviceStatus.light ? 'glow' : ''}`}>💡</span>
          <span>Light is <strong>{deviceStatus.light ? 'ON' : 'OFF'}</strong></span>
        </div>
        <div className="status-row">
          <span className={`icon fan ${deviceStatus.fan ? 'spin' : ''}`}>🌀</span>
          <span>Fan is <strong>{deviceStatus.fan ? 'ON' : 'OFF'}</strong></span>
        </div>
        <div className="status-row">
          <span className={`icon ac ${deviceStatus.ac ? 'cool' : ''}`}>❄️</span>
          <span>AC is <strong>{deviceStatus.ac ? 'ON' : 'OFF'}</strong></span>
        </div>
        <div className="status-row">
          <span className={`icon door ${deviceStatus.door ? 'pulse' : ''}`}>
            {deviceStatus.door ? '🔒' : '🔓'}
          </span>
          <span>Door is <strong>{deviceStatus.door ? 'LOCKED' : 'UNLOCKED'}</strong></span>
        </div>
      </div>

      <ToastContainer position="bottom-center" />
    </div>
  );
}

export default App;
