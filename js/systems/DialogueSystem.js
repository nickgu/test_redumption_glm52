/**
 * DialogueSystem.js —— 对话系统
 * 管理对话树遍历、选项处理、荣誉/金钱/标记/任务副作用。
 * 与 DialogueUI 配合：系统负责逻辑，UI 负责显示。
 */
import dialogues from '../data/dialogues.js';
import quests from '../data/quests.js';

class DialogueSystem {
    constructor(game) {
        this.game = game;
        this.active = false;
        this.currentDialogue = null;
        this.currentNode = null;
        this.currentNPC = null;

        // 全局剧情标记（影响对话分支）
        this.flags = new Set();

        // 回调
        this.onUpdate = null;       // 节点变更时调用（UI 更新）
        this.onEnd = null;          // 对话结束
        this.onAction = null;       // 动作回调（open_shop / open_upgrade 等）
    }

    /** 开始一段对话。dialogueId 可以是 "对话ID" 或 "对话ID.起始节点" */
    start(dialogueId, npc) {
        // 支持 "对话ID.节点ID" 格式
        const parts = dialogueId.split('.');
        const baseId = parts[0];
        const startNode = parts[1] || null;

        const dialogue = dialogues[baseId];
        if (!dialogue) {
            console.warn('对话不存在:', dialogueId);
            return;
        }
        this.active = true;
        this.currentDialogue = dialogue;
        this.currentNPC = npc;
        this.currentNode = dialogue.nodes[startNode || dialogue.start];
        if (!this.currentNode) {
            console.warn('对话起始节点不存在:', startNode || dialogue.start);
            this.active = false;
            return;
        }
        if (this.onUpdate) this.onUpdate(this.currentNode, npc);
    }

    /** 选择某个选项（索引） */
    choose(index) {
        if (!this.active || !this.currentNode || !this.currentNode.choices) return;

        const choice = this.currentNode.choices[index];
        if (!choice) return;

        // 检查前置条件
        if (!this._checkRequirement(choice.require)) {
            this.game.hud.notify('条件不满足');
            return;
        }

        // 应用副作用
        this._applyEffects(choice);

        // 跳转
        if (choice.next === 'END' || choice.action === 'end') {
            this.end();
            return;
        }
        const nextNode = this.currentDialogue.nodes[choice.next];
        if (!nextNode) {
            console.warn('对话节点不存在:', choice.next);
            this.end();
            return;
        }
        this.currentNode = nextNode;

        // 自动触发节点级副作用
        if (this.onUpdate) this.onUpdate(this.currentNode, this.currentNPC);
    }

    /** 检查选项的前置条件 */
    _checkRequirement(require) {
        if (!require) return true;
        if (require.money && this.game.playerState.money < require.money) return false;
        if (require.flag && !this.flags.has(require.flag)) return false;
        if (require.honor && this.game.playerState.honor < require.honor) return false;
        return true;
    }

    /** 应用选项的副作用 */
    _applyEffects(choice) {
        // 荣誉值
        if (choice.honor) {
            this.game.playerState.honor = Math.max(-100, Math.min(100,
                this.game.playerState.honor + choice.honor));
        }
        // 金钱
        if (choice.action === 'pay' && choice.amount) {
            this.game.playerState.money = Math.max(0,
                this.game.playerState.money - choice.amount);
        }
        if (choice.action === 'reward' && choice.money) {
            this.game.playerState.money += choice.money;
        }
        // 剧情标记
        if (choice.flag) {
            this.flags.add(choice.flag);
            // 根据 flag 自动完成对应任务（location/flag 类任务的完成机制）
            this._completeQuestByFlag(choice.flag);
        }
        // 任务触发
        if (choice.quest) {
            // 自动完成"与某NPC交谈"类型的当前任务
            this._completeTalkQuestFor(npc => npc.id === (this.currentNPC && this.currentNPC.id));
            this.game.questSystem.activate(choice.quest);
        }
        // 动作回调（打开商店/升级等）
        if (choice.action && this.onAction) {
            this.onAction(choice.action);
        }
    }

    /** 完成所有"与当前对话NPC交谈"的主线任务 */
    _completeTalkQuestFor(matcher) {
        const toComplete = [];
        for (const [id, q] of this.game.questSystem.activeQuests) {
            if (q.data.type === 'main' && q.data.target && q.data.target.npc) {
                // 检查任务目标NPC是否是当前对话的NPC
                const npcConfig = this.currentNPC;
                if (npcConfig && q.data.target.npc === npcConfig.id) {
                    toComplete.push(id);
                }
            }
        }
        for (const id of toComplete) {
            this.game.questSystem.complete(id);
        }
    }

    /** flag → quest 映射表：设置某 flag 时自动完成对应任务 */
    _completeQuestByFlag(flag) {
        const flagToQuest = {
            // 第一章→第二章：接受防守，完成红石牧场任务链
            'agreed_defend': ['ch1_go_redstone', 'ch2_talk_hardin', 'ch2_get_list'],
            // 第二章结束：拿名单后完成 get_list + return_town
            'chapter2_complete': ['ch2_get_list', 'ch2_return_town'],
            // 第三章：决定质问警长，完成 sheriff_confront
            'chose_ask_sheriff': ['ch3_sheriff_confront'],
            // 第三章：选择阵营后完成 choose_side
            'chose_side': ['ch3_choose_side', 'ch3_sheriff_confront'],
            // 第四章：准备好进攻
            'ready_for_assault': ['ch4_prepare_assault'],
            // 第五章：结局抉择
            'finale_choice': ['ch5_finale'],
        };
        const questIds = flagToQuest[flag];
        if (questIds) {
            for (const qid of questIds) {
                if (this.game.questSystem.isActive(qid)) {
                    this.game.questSystem.complete(qid);
                }
            }
        }
    }

    /** 结束对话 */
    end() {
        const npc = this.currentNPC;
        this.active = false;
        this.currentDialogue = null;
        this.currentNode = null;
        this.currentNPC = null;
        if (this.onEnd) this.onEnd(npc);
    }

    /** 检查是否拥有某标记 */
    hasFlag(flag) { return this.flags.has(flag); }

    /** 根据当前剧情进度，选择 NPC 应该使用的对话 */
    resolveDialogue(npc) {
        const f = this.flags;

        // 酒保汤姆
        if (npc.id === 'bartender_tom') {
            if (f.has('mission_accepted') && !f.has('tom_told_camp')) {
                f.add('tom_told_camp');
                return 'bartender_tom_intro.after_sheriff';
            }
            if (f.has('chapter2_complete')) {
                return 'bartender_tom_intro.after_sheriff';
            }
            return npc.dialogue;
        }

        // 警长威廉斯
        if (npc.id === 'sheriff_williams') {
            if (f.has('mission_complete') && !f.has('reported_sheriff')) {
                f.add('reported_sheriff');
                return 'sheriff_williams_intro.mission_complete';
            }
            // 第三章：知道警长是同谋后，质问对话
            if (f.has('know_sheriff_traitor') && !f.has('chose_side')) {
                return 'sheriff_confront';
            }
            // 第四章：备战完成后，发起进攻
            if (f.has('chose_side') && !f.has('ready_for_assault')) {
                return 'assault_ready';
            }
            return npc.dialogue;
        }

        // 玛丽安
        if (npc.id === 'marian') {
            // 第二章完成后（拿到名单回镇），揭露真相
            if (f.has('chapter2_complete') && !f.has('chose_side')) {
                return 'marian_reveal';
            }
            return npc.dialogue;
        }

        // 杰克·哈丁（第二章）
        if (npc.id === 'jack_hardin') {
            // 战斗胜利后，交名单
            if (f.has('ranch_defended') && !f.has('chapter2_complete')) {
                return 'hardin_intro.after_defend';
            }
            return npc.dialogue;
        }

        return npc.dialogue;
    }
}

export default DialogueSystem;
