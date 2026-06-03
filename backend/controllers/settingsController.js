const Settings = require('../models/Settings');
const { logAction } = require('../utils/auditLogger');

// ─── GET SETTINGS ──────────────────────────────────────────────────────────────
// @route   GET /api/settings
const getSettings = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        let settings = await Settings.findOne({ pumpId });
        if (!settings) {
            settings = await Settings.create({ pumpId });
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE SETTINGS ───────────────────────────────────────────────────────────
// @route   PUT /api/settings
const updateSettings = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        let settings = await Settings.findOne({ pumpId });

        if (!settings) {
            settings = await Settings.create({ pumpId, ...req.body });
        } else {
            if (req.body.general) settings.general = { ...settings.general.toObject(), ...req.body.general };
            if (req.body.branding) settings.branding = { ...settings.branding.toObject(), ...req.body.branding };
            if (req.body.security) settings.security = { ...settings.security.toObject(), ...req.body.security };
            if (req.body.notifications) settings.notifications = { ...settings.notifications.toObject(), ...req.body.notifications };
            if (req.body.loyalty) {
                settings.loyalty = { ...(settings.loyalty?.toObject?.() || {}), ...req.body.loyalty };
                settings.markModified('loyalty');
            }
            await settings.save();
        }

        await logAction({
            req,
            action: 'SETTINGS_UPDATE',
            details: 'Updated pump configurations/settings.',
            targetId: settings._id,
            targetModel: 'Settings'
        });

        res.json(settings);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getSettings, updateSettings };
