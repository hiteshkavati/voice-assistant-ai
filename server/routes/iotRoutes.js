// server/routes/iotRoutes.js
const express = require('express');
const router = express.Router();

let deviceStates = {
  light: false,
  fan: false,
  ac: false,
  door: false,
};

router.get('/:device', (req, res) => {
  const device = req.params.device.toLowerCase();

  if (!deviceStates.hasOwnProperty(device)) {
    return res.status(400).json({ message: `Unknown device: ${device}` });
  }

  deviceStates[device] = !deviceStates[device];

  res.json({
    message: `${device.charAt(0).toUpperCase() + device.slice(1)} turned ${deviceStates[device] ? 'ON' : 'OFF'}`,
    status: deviceStates
  });
});

module.exports = router;
