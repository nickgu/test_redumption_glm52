/**
 * QuestSystem.js —— 任务系统
 * 管理任务的激活、进度、完成。数据驱动。
 */
import quests from '../data/quests.js';

class QuestSystem {
    constructor(game) {
        this.game = game;
        this.activeQuests = new Map();   // id -> { data, progress }
        this.completedQuests = new Set();
        this.failedQuests = new Set();
    }

    /** 激活任务 */
    activate(questId) {
        if (this.activeQuests.has(questId) || this.completedQuests.has(questId)) return;
        const data = quests[questId];
        if (!data) {
            console.warn('任务不存在:', questId);
            return;
        }
        this.activeQuests.set(questId, { data, progress: 0 });
        this.game.hud.notify(`新任务：${data.name}`, 3500);
        this.game.hud.setObjective(data.objective);

        // 自动激活后续（如果有的话，这里不自动激活，由事件触发）
    }

    /** 完成任务 */
    complete(questId) {
        const quest = this.activeQuests.get(questId);
        if (!quest) return;
        this.activeQuests.delete(questId);
        this.completedQuests.add(questId);

        // 发放奖励
        const r = quest.data.rewards || {};
        if (r.money) {
            this.game.playerState.money += r.money;
            this.game.hud.notify(`任务完成：${quest.data.name} (+$${r.money})`, 4000);
        } else {
            this.game.hud.notify(`任务完成：${quest.data.name}`, 4000);
        }
        if (r.honor) {
            this.game.playerState.honor = Math.max(-100, Math.min(100,
                this.game.playerState.honor + r.honor));
        }
        if (r.flag) {
            this.game.dialogueSystem.flags.add(r.flag);
        }

        // 激活后续任务
        if (quest.data.next) {
            setTimeout(() => this.activate(quest.data.next), 1500);
        } else {
            this.game.hud.setObjective('暂无任务，自由探索');
        }
    }

    /** 任务进度推进 */
    advance(questId, amount = 1) {
        const quest = this.activeQuests.get(questId);
        if (!quest) return;
        quest.progress += amount;
        const target = quest.data.target;
        if (target.count && quest.progress >= target.count) {
            this.complete(questId);
        }
    }

    /** 是否激活中 */
    isActive(questId) { return this.activeQuests.has(questId); }
    /** 是否完成 */
    isCompleted(questId) { return this.completedQuests.has(questId); }

    /** 获取当前主线条目 */
    getCurrentMainQuest() {
        for (const [id, q] of this.activeQuests) {
            if (q.data.type === 'main') return q;
        }
        return null;
    }
}

export default QuestSystem;
