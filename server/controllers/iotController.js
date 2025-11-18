// server/controllers/iotController.js
exports.controlDevice = (req, res) => {
    const { device, action } = req.body;
  
    console.log(`Received command to ${action} the ${device}`);
  
    res.status(200).json({
      message: `Successfully ${action}ed the ${device}`,
      device,
      status: action.toUpperCase(),
    });
  };
  