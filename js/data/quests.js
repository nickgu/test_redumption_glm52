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
        objective: '前往红石牧场，寻找杰克·哈丁（西方枯树林外）',
        target: { location: 'redstone_ranch' },
        next: 'ch2_talk_hardin',
    },

    // ============================================================
    // 主线 第二章：红石牧场
    // ============================================================
    ch2_talk_hardin: {
        id: 'ch2_talk_hardin',
        type: 'main',
        chapter: 2,
        name: '牧场主',
        description: '你来到了红石牧场。牧场主杰克·哈丁似乎知道科尔的秘密。',
        objective: '与牧场主杰克·哈丁交谈',
        target: { npc: 'jack_hardin' },
        next: 'ch2_defend_ranch',
    },
    ch2_defend_ranch: {
        id: 'ch2_defend_ranch',
        type: 'main',
        chapter: 2,
        name: '夜袭牧场',
        description: '科尔的打手前来追杀杰克·哈丁灭口。守住牧场！',
        objective: '击退袭击牧场的科尔打手',
        target: { location: 'ranch_battle' },
        rewards: { money: 60, honor: 15 },
        next: 'ch2_get_list',
    },
    ch2_get_list: {
        id: 'ch2_get_list',
        type: 'main',
        chapter: 2,
        name: '名单',
        description: '击退袭击后，杰克·哈丁交出了科尔的名册。上面记录了所有帮凶——包括一些意想不到的名字。',
        objective: '从杰克·哈丁处取得名单',
        target: { npc: 'jack_hardin' },
        next: 'ch2_return_town',
    },
    ch2_return_town: {
        id: 'ch2_return_town',
        type: 'main',
        chapter: 2,
        name: '震惊的真相',
        description: '名单上的内容让你震惊。回黑水镇找玛丽安，她也许能解释这一切。',
        objective: '回黑水镇酒馆找玛丽安',
        target: { npc: 'marian' },
        next: 'ch3_sheriff_confront',
    },

    // ============================================================
    // 主线 第三章：暗流
    // ============================================================
    ch3_sheriff_confront: {
        id: 'ch3_sheriff_confront',
        type: 'main',
        chapter: 3,
        name: '旧日同谋',
        description: '玛丽安揭露：警长威廉斯曾与科尔是同谋。去质问警长。',
        objective: '质问警长威廉斯',
        target: { npc: 'sheriff_williams' },
        next: 'ch3_choose_side',
    },
    ch3_choose_side: {
        id: 'ch3_choose_side',
        type: 'main',
        chapter: 3,
        name: '抉择',
        description: '警长承认了往事，但声称早已反悔。你必须决定：信任警长，还是跟随玛丽安？',
        objective: '做出阵营抉择（与警长或玛丽安交谈）',
        target: { flag: 'chose_side' },
        next: 'ch4_prepare_assault',
    },
    ch3_side_bounty_hunter: {
        id: 'ch3_side_bounty_hunter',
        type: 'side',
        chapter: 3,
        name: '赏金猎人',
        description: '警长给了你一张新的悬赏令。追捕在逃的科尔旧部，积累声望。',
        objective: '追捕悬赏目标',
        target: { kill: 'bounty_target', count: 3 },
        rewards: { money: 45, honor: 10 },
    },

    // ============================================================
    // 主线 第四章：清算
    // ============================================================
    ch4_prepare_assault: {
        id: 'ch4_prepare_assault',
        type: 'main',
        chapter: 4,
        name: '备战',
        description: '最终决战在即。去商店补充弹药、升级武器，到马厩挑一匹好马。准备就绪后去找你的盟友。',
        objective: '整备装备后寻找盟友（警长或玛丽安）',
        target: { flag: 'ready_for_assault' },
        next: 'ch4_assault_stronghold',
    },
    ch4_assault_stronghold: {
        id: 'ch4_assault_stronghold',
        type: 'main',
        chapter: 4,
        name: '攻打据点',
        description: '科尔的据点在荒野东北方的峡谷要塞。和你的盟友一起发起进攻！',
        objective: '攻入科尔据点，消灭守卫',
        target: { location: 'cole_stronghold' },
        rewards: { money: 80, honor: 20 },
        next: 'ch4_confront_cole',
    },
    ch4_confront_cole: {
        id: 'ch4_confront_cole',
        type: 'main',
        chapter: 4,
        name: '旧仇',
        description: '据点深处，科尔·麦卡利斯特在等着你。是时候了结这段血债了。',
        objective: '击败科尔·麦卡利斯特',
        target: { kill: 'cole' },
        next: 'ch5_finale',
    },

    // ============================================================
    // 主线 第五章：救赎
    // ============================================================
    ch5_finale: {
        id: 'ch5_finale',
        type: 'main',
        chapter: 5,
        name: '救赎',
        description: '科尔已倒下。现在，你面临最后的选择——这决定了你的结局。',
        objective: '做出最终抉择',
        target: { flag: 'finale_choice' },
        next: null,  // 结局
    },

    // ============================================================
    // 支线任务
    // ============================================================
    side_lost_cattle: {
        id: 'side_lost_cattle',
        type: 'side',
        name: '走失的牛群',
        description: '牧场主杰克抱怨有牛群走失。帮忙找回来。',
        objective: '在牧场周围找回走失的牛群（5头）',
        target: { collect: 'cattle', count: 5 },
        rewards: { money: 30, honor: 8 },
    },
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
