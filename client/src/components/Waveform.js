// Waveform.js
import React from 'react';
import './Waveform.css';

const Waveform = () => {
  return (
    <div className="waveform">
      {[...Array(20)].map((_, i) => (
        <div key={i} className="bar" />
      ))}
    </div>
  );
};

export default Waveform;
