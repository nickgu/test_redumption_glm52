/**
 * SaveSystem.js —— 存档系统
 * 使用 localStorage 保存游戏进度。
 */
class SaveSystem {
    constructor() {
        this.SAVE_KEY = 'redemption_trail_save';
        this.SETTINGS_KEY = 'redemption_trail_settings';
    }

    save(state) {
        try {
            const data = {
                version: 1,
                timestamp: Date.now(),
                player: {
                    position: state.player.position,
                    rotation: state.player.rotation,
                    health: state.player.health,
                    honor: state.player.honor,
                    money: state.player.money,
                },
                story: state.story || { chapter: 1, flags: {} },
                timestamp_human: new Date().toLocaleString('zh-CN'),
            };
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('保存失败:', e);
            return false;
        }
    }

    load() {
        try {
            const raw = localStorage.getItem(this.SAVE_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            console.error('读取存档失败:', e);
            return null;
        }
    }

    hasSave() {
        return localStorage.getItem(this.SAVE_KEY) !== null;
    }

    deleteSave() {
        localStorage.removeItem(this.SAVE_KEY);
    }

    saveSettings(settings) {
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) { console.error(e); }
    }

    loadSettings() {
        try {
            const raw = localStorage.getItem(this.SETTINGS_KEY);
            return raw ? JSON.parse(raw) : { volume: 0.7, cameraSensitivity: 1.0 };
        } catch (e) {
            return { volume: 0.7, cameraSensitivity: 1.0 };
        }
    }
}

export default new SaveSystem();
