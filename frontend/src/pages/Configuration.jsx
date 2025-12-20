import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { Save, Settings, Shield, Bell } from 'lucide-react';

const Configuration = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({
        general: { appName: '', currency: '', pointsPerUnit: 1, timezone: '' },
        security: { require2FA: false, passwordExpiryDays: 90, sessionTimeoutMins: 30 },
        notifications: { emailAlerts: true, mobilePush: true, adminDigests: true }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSettings();
    }, [user.token]);

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get(`${config.API_URL}/settings`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSettings(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching settings", error);
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const { data } = await axios.put(`${config.API_URL}/settings`, settings, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSettings(data);
            alert("Settings saved successfully!");
        } catch (error) {
            console.error("Error saving settings", error);
            alert("Failed to save settings.");
        }
    };

    const updateNestedSetting = (category, field, value) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [field]: value
            }
        }));
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">System Configuration</h2>
                <p className="text-gray-500 text-sm">Manage application settings and preferences</p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Settings Sidebar */}
                <div className="w-full md:w-64 flex-shrink-0">
                    <div className="card p-2 space-y-1">
                        <button
                            onClick={() => setActiveTab('general')}
                            className={`w-full flex items-center px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'general' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <Settings size={18} className="mr-3" /> General
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`w-full flex items-center px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'security' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <Shield size={18} className="mr-3" /> Security
                        </button>
                        <button
                            onClick={() => setActiveTab('notifications')}
                            className={`w-full flex items-center px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'notifications' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <Bell size={18} className="mr-3" /> Notifications
                        </button>
                    </div>
                </div>

                {/* Settings Content */}
                <div className="flex-1">
                    <div className="card space-y-6">
                        {activeTab === 'general' && (
                            <>
                                <h3 className="text-lg font-bold border-b pb-2">General Settings</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Application Name</label>
                                        <input
                                            type="text"
                                            className="input-field"
                                            value={settings.general.appName}
                                            onChange={(e) => updateNestedSetting('general', 'appName', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Currency Symbol</label>
                                        <input
                                            type="text"
                                            className="input-field"
                                            value={settings.general.currency}
                                            onChange={(e) => updateNestedSetting('general', 'currency', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Points per X Spent</label>
                                        <input
                                            type="number"
                                            className="input-field"
                                            value={settings.general.pointsPerUnit}
                                            onChange={(e) => updateNestedSetting('general', 'pointsPerUnit', Number(e.target.value))}
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Customers earn 1 point for every ₹{settings.general.pointsPerUnit} spent</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                                        <select
                                            className="input-field"
                                            value={settings.general.timezone}
                                            onChange={(e) => updateNestedSetting('general', 'timezone', e.target.value)}
                                        >
                                            <option>Asia/Kolkata (IST)</option>
                                            <option>UTC</option>
                                            <option>America/New_York (EST)</option>
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'security' && (
                            <>
                                <h3 className="text-lg font-bold border-b pb-2">Security Settings</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium">Two-Factor Authentication</h4>
                                            <p className="text-sm text-gray-500">Require 2FA for admin accounts</p>
                                        </div>
                                        <div
                                            className={`w-12 h-6 rounded-full relative cursor-pointer transition ${settings.security.require2FA ? 'bg-blue-600' : 'bg-gray-200'}`}
                                            onClick={() => updateNestedSetting('security', 'require2FA', !settings.security.require2FA)}
                                        >
                                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${settings.security.require2FA ? 'right-1' : 'left-1'}`}></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium">Force Password Reset</h4>
                                            <p className="text-sm text-gray-500">Compel users to reset password every {settings.security.passwordExpiryDays} days</p>
                                        </div>
                                        <div>
                                            <input
                                                type="number"
                                                className="input-field w-20 text-center"
                                                value={settings.security.passwordExpiryDays}
                                                onChange={(e) => updateNestedSetting('security', 'passwordExpiryDays', Number(e.target.value))}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'notifications' && (
                            <>
                                <h3 className="text-lg font-bold border-b pb-2">Notification Settings</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium">Email Alerts</h4>
                                            <p className="text-sm text-gray-500">Receive system alerts via email</p>
                                        </div>
                                        <div
                                            className={`w-12 h-6 rounded-full relative cursor-pointer transition ${settings.notifications.emailAlerts ? 'bg-blue-600' : 'bg-gray-200'}`}
                                            onClick={() => updateNestedSetting('notifications', 'emailAlerts', !settings.notifications.emailAlerts)}
                                        >
                                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${settings.notifications.emailAlerts ? 'right-1' : 'left-1'}`}></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium">Mobile Push Notifications</h4>
                                            <p className="text-sm text-gray-500">Send push notifications to mobile app</p>
                                        </div>
                                        <div
                                            className={`w-12 h-6 rounded-full relative cursor-pointer transition ${settings.notifications.mobilePush ? 'bg-blue-600' : 'bg-gray-200'}`}
                                            onClick={() => updateNestedSetting('notifications', 'mobilePush', !settings.notifications.mobilePush)}
                                        >
                                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${settings.notifications.mobilePush ? 'right-1' : 'left-1'}`}></div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="pt-4 border-t flex justify-end">
                            <button onClick={handleSave} className="btn-primary flex items-center">
                                <Save size={18} className="mr-2" /> Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Configuration;
