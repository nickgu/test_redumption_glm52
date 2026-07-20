/**
 * HUD.js —— 抬头显示
 * 管理血量、荣誉、耐力、金钱、时间、目标提示等UI元素。
 */
class HUD {
    constructor(game) {
        this.game = game;

        this.el = document.getElementById('hud');
        this.healthBar = document.getElementById('health-bar');
        this.honorBar = document.getElementById('honor-bar');
        this.staminaBar = document.getElementById('stamina-bar');
        this.moneyEl = document.getElementById('money-amount');
        this.timeEl = document.getElementById('time-display');
        this.objectiveBox = document.getElementById('objective-box');
        this.objectiveText = document.getElementById('objective-text');
        this.interactPrompt = document.getElementById('interact-prompt');
        this.interactText = document.getElementById('interact-text');
    }

    show() { this.el.classList.remove('hidden'); }
    hide() { this.el.classList.add('hidden'); }

    update(state) {
        this.healthBar.style.width = `${state.health}%`;
        this.honorBar.style.width = `${(state.honor + 100) / 2}%`;
        this.staminaBar.style.width = `${state.stamina}%`;

        if (state.honor < -30) {
            this.honorBar.style.background = 'linear-gradient(90deg, #A14B3A, #c75d4a)';
        } else if (state.honor > 30) {
            this.honorBar.style.background = 'linear-gradient(90deg, #6B8E5A, #8fb070)';
        } else {
            this.honorBar.style.background = 'linear-gradient(90deg, #C9A876, #D9844F)';
        }

        this.moneyEl.textContent = state.money;
        if (state.timeLabel) {
            this.timeEl.textContent = state.timeLabel;
        }
    }

    setObjective(text) {
        if (text) {
            this.objectiveBox.classList.remove('hidden');
            this.objectiveText.textContent = text;
        } else {
            this.objectiveBox.classList.add('hidden');
        }
    }

    showInteractPrompt(text) {
        this.interactText.textContent = text || '互动';
        this.interactPrompt.classList.remove('hidden');
    }

    hideInteractPrompt() {
        this.interactPrompt.classList.add('hidden');
    }

    notify(text, duration = 3000) {
        const notif = document.createElement('div');
        notif.className = 'notification';
        notif.textContent = text;
        document.body.appendChild(notif);
        setTimeout(() => notif.remove(), duration);
    }
}

export default HUD;
