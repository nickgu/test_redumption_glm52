/**
 * CombatUI.js —— 战斗界面
 * 准星、弹药、敌人计数、装填提示。
 */
class CombatUI {
    constructor(combatSystem) {
        this.cs = combatSystem;
        this.el = document.getElementById('combat-ui');
        this.ammoCurrent = document.getElementById('ammo-current');
        this.ammoReserve = document.getElementById('ammo-reserve');
        this.enemyCount = document.getElementById('enemy-count');
        this.reloadIndicator = document.getElementById('reload-indicator');
        this.crosshair = document.getElementById('crosshair');
    }

    show() { this.el.classList.remove('hidden'); }
    hide() { this.el.classList.add('hidden'); }

    update() {
        const info = this.cs.getCombatInfo();
        this.ammoCurrent.textContent = info.ammo;
        this.ammoReserve.textContent = info.reserveAmmo;
        this.enemyCount.textContent = info.enemiesLeft;

        // 弹药为空时高亮
        if (info.ammo === 0) {
            this.ammoCurrent.style.color = '#FF4040';
        } else {
            this.ammoCurrent.style.color = '';
        }

        // 装填提示
        if (info.isReloading) {
            this.reloadIndicator.classList.remove('hidden');
        } else {
            this.reloadIndicator.classList.add('hidden');
        }
    }
}

export default CombatUI;
