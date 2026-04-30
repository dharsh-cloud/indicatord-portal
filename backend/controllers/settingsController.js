import Settings from '../models/Settings.js';

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { maintenanceMode, emailNotifications, pointValues, submissionDeadline } = req.body;
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings({
        maintenanceMode,
        emailNotifications,
        pointValues,
        submissionDeadline,
        updatedBy: req.user.id,
        updatedAt: Date.now()
      });
    } else {
      if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
      if (emailNotifications !== undefined) settings.emailNotifications = emailNotifications;
      if (pointValues !== undefined) settings.pointValues = pointValues;
      if (submissionDeadline !== undefined) settings.submissionDeadline = submissionDeadline;
      
      settings.updatedBy = req.user.id;
      settings.updatedAt = Date.now();
    }

    await settings.save();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
