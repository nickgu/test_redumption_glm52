/**
 * quests.js —— 任务定义
 * 主线 + 支线任务。每个任务有：id, name, description, objectives, rewards
 * objective 类型：reach(到达地点)、talk(对话NPC)、kill(击杀)、collect(收集)
 */
export const quests = {
    // ============================================================
    // 主线 第一章：归乡
    // ============================================================
    ch1_arrive_town: {
        id: 'ch1_arrive_town',
        type: 'main',
        chapter: 1,
        name: '归乡',
        description: '你回到了阔别三年的黑水镇。复仇的火焰在胸中燃烧。先去酒馆打听消息。',
        objective: '前往酒馆，与酒保汤姆交谈',
        target: { npc: 'bartender_tom' },
        next: 'ch1_find_sheriff',
    },
    ch1_find_sheriff: {
        id: 'ch1_find_sheriff',
        type: 'main',
        chapter: 1,
        name: '执法者',
        description: '汤姆建议你去找警长威廉斯。也许警长知道科尔的下落。',
        objective: '前往警长办公室，与警长威廉斯交谈',
        target: { npc: 'sheriff_williams' },
        next: 'ch1_clear_camp',
    },
    ch1_clear_camp: {
        id: 'ch1_clear_camp',
        type: 'main',
        chapter: 1,
        name: '清剿矿井',
        description: '警长要你去端掉科尔在废弃矿井的据点，作为投名状。',
        objective: '前往北方废弃矿井，消灭匪徒',
        target: { location: 'bandit_camp' },
        rewards: { money: 50, honor: 10 },
        next: 'ch1_report_sheriff',
    },
    ch1_report_sheriff: {
        id: 'ch1_report_sheriff',
        type: 'main',
        chapter: 1,
        name: '线索',
        description: '回到警长办公室，向威廉斯汇报矿井的情况。',
        objective: '向警长威廉斯汇报',
        target: { npc: 'sheriff_williams' },
        next: 'ch1_go_redstone',
    },
    ch1_go_redstone: {
        id: 'ch1_go_redstone',
        type: 'main',
        chapter: 1,
        name: '红石牧场',
        description: '科尔在红石牧场藏有重要物品。前往西方的红石牧场，找到牧场主杰克·哈丁。',
        objective: '前往红石牧场，寻找杰克·哈丁',
        target: { location: 'redstone_ranch' },
        next: null,  // 第一章结束，进入第二章
    },

    // ============================================================
    // 支线任务
    // ============================================================
    side_lost_cattle: {
        id: 'side_lost_cattle',
        type: 'side',
        name: '走失的牛群',
        description: '牧场主抱怨有牛群走失，怀疑是被盗。帮忙找回来。',
        objective: '在荒野中找回走失的牛群',
        target: { collect: 'cattle', count: 5 },
        rewards: { money: 20, honor: 5 },
    },
    side_drunk_brawler: {
        id: 'side_drunk_brawler',
        type: 'side',
        name: '酒馆醉汉',
        description: '酒馆里有个醉汉在闹事。汤姆希望你能帮忙解决。',
        objective: '在酒馆解决醉汉闹事',
        target: { npc: 'drunkard' },
        rewards: { money: 10, honor: 5 },
    },
    side_marian_truth: {
        id: 'side_marian_truth',
        type: 'side',
        name: '玛丽安的秘密',
        description: '酒馆角落的神秘女子似乎知道科尔的秘密。',
        objective: '与神秘女子玛丽安交谈',
        target: { npc: 'marian' },
        rewards: { honor: 10, flag: 'know_list' },
    },
};

export default quests;
