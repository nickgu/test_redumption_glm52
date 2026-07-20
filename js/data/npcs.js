/**
 * npcs.js —— NPC 配置数据
 * 每个 NPC 定义：id, name, role, position, model, dialogue, schedule
 */
export const npcConfigs = {
    bartender_tom: {
        id: 'bartender_tom',
        name: '汤姆',
        role: '酒保',
        position: { x: -3, z: -8 },
        building: 'saloon',
        model: 'bartender',
        dialogue: 'bartender_tom_intro',
        dialogueAlt: 'bartender_tom_intro',  // 可根据 flag 切换
        interactText: '与汤姆交谈',
        portrait: 'bartender',
        color: { shirt: 0x8B6440, pants: 0x3D2E22, hat: 0x5C3A21, skin: 0xD4A574 },
    },
    sheriff_williams: {
        id: 'sheriff_williams',
        name: '警长威廉斯',
        role: '警长',
        position: { x: 8, z: -6 },
        building: 'sheriff_office',
        model: 'sheriff',
        dialogue: 'sheriff_williams_intro',
        interactText: '与警长交谈',
        portrait: 'sheriff',
        color: { shirt: 0x4A5D7A, pants: 0x1a1a2e, hat: 0x3D2E22, skin: 0xC4966A, badge: true },
    },
    merchant_sarah: {
        id: 'merchant_sarah',
        name: '萨拉',
        role: '商人',
        position: { x: -8, z: 2 },
        building: 'shop',
        model: 'merchant',
        dialogue: 'merchant_sarah_intro',
        interactText: '与萨拉交谈',
        portrait: 'merchant',
        color: { shirt: 0xA14B3A, pants: 0x5C3A21, skin: 0xE8B890, hat: null },
    },
    blacksmith_jack: {
        id: 'blacksmith_jack',
        name: '老杰克',
        role: '铁匠',
        position: { x: 6, z: 5 },
        building: 'blacksmith',
        model: 'blacksmith',
        dialogue: 'blacksmith_jack_intro',
        interactText: '与老杰克交谈',
        portrait: 'blacksmith',
        color: { shirt: 0x5C3A21, pants: 0x3D2E22, skin: 0xC4966A, hat: null, apron: true },
    },
    marian: {
        id: 'marian',
        name: '玛丽安',
        role: '神秘女子',
        position: { x: -2, z: -10 },
        building: 'saloon_corner',
        model: 'mystery_woman',
        dialogue: 'marian_intro',
        interactText: '与神秘女子交谈',
        portrait: 'mystery',
        color: { shirt: 0x3B4A6B, pants: 0x2a2a3e, skin: 0xE8B890, hat: null, veil: true },
        condition: { time: 'evening' },  // 只在黄昏出现
    },

    // ============================================================
    // 第二章 NPC —— 红石牧场
    // ============================================================
    jack_hardin: {
        id: 'jack_hardin',
        name: '杰克·哈丁',
        role: '牧场主',
        position: { x: -42, z: 8 },
        building: 'ranch_house',
        model: 'rancher',
        dialogue: 'hardin_intro',
        interactText: '与杰克·哈丁交谈',
        portrait: 'rancher',
        color: { shirt: 0x8B5A2B, pants: 0x4A3522, skin: 0xC4966A, hat: 0x5C3A21, hatType: 'cowboy' },
    },
};

export default npcConfigs;
