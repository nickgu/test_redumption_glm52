/**
 * main.js —— 入口
 * 等待 Three.js 加载完成后初始化游戏，绑定 UI 事件。
 */
import Game from './core/Game.js';

// 挂载到 window 便于调试（生产环境无副作用）
window.Game = Game;

(function () {
    'use strict';

    function init() {
        // 绑定主菜单按钮
        document.getElementById('btn-new-game').addEventListener('click', () => {
            Game.startNewGame();
        });
        document.getElementById('btn-continue').addEventListener('click', () => {
            Game.continueGame();
        });
        document.getElementById('btn-settings').addEventListener('click', () => {
            const notif = document.createElement('div');
            notif.className = 'notification';
            notif.textContent = '设置功能将在后续版本开放';
            document.body.appendChild(notif);
            setTimeout(() => notif.remove(), 2500);
        });

        // 暂停菜单按钮
        document.getElementById('btn-resume').addEventListener('click', () => Game.resume());
        document.getElementById('btn-save').addEventListener('click', () => Game.saveGame());
        document.getElementById('btn-quit-main').addEventListener('click', () => Game.quitToMenu());

        // 模拟加载进度
        let progress = 0;
        const loadInterval = setInterval(() => {
            progress += 8 + Math.random() * 12;
            if (progress >= 90) {
                clearInterval(loadInterval);
                Game.init();
            }
            Game._updateLoadProgress(Math.min(90, progress), '正在装载行囊...');
        }, 120);

        // 启动主循环
        Game.start();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
