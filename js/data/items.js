/**
 * items.js —— 物品/武器/马匹数据配置
 * 商店商品、武器属性、马匹属性。
 */
export const items = {
    // ============================================================
    // 武器
    // ============================================================
    weapons: {
        revolver_default: {
            id: 'revolver_default',
            name: '旧左轮',
            type: 'weapon',
            price: 0,
            sellable: false,
            desc: '父亲留下的老枪。还能用，但准头一般。',
            stats: { damage: 34, fireRate: 0.35, magazineSize: 6, range: 50 },
        },
        revolver_army: {
            id: 'revolver_army',
            name: '陆军左轮',
            type: 'weapon',
            price: 45,
            sellable: true,
            desc: '制式军用左轮，威力更大，弹匣6发。',
            stats: { damage: 45, fireRate: 0.32, magazineSize: 6, range: 55 },
        },
        revolver_navy: {
            id: 'revolver_navy',
            name: '海军左轮',
            type: 'weapon',
            price: 60,
            sellable: true,
            desc: '射速更快的精良左轮，适合快枪手。',
            stats: { damage: 38, fireRate: 0.22, magazineSize: 6, range: 55 },
        },
        rifle: {
            id: 'rifle',
            name: '步枪',
            type: 'weapon',
            price: 90,
            sellable: true,
            desc: '远距离精准射击，威力大但射速慢。',
            stats: { damage: 70, fireRate: 0.8, magazineSize: 5, range: 80 },
        },
        shotgun: {
            id: 'shotgun',
            name: '霰弹枪',
            type: 'weapon',
            price: 75,
            sellable: true,
            desc: '近距离杀伤巨大，但远距离几乎无效。',
            stats: { damage: 90, fireRate: 0.9, magazineSize: 4, range: 20 },
        },
    },

    // ============================================================
    // 弹药
    // ============================================================
    consumables: {
        ammo_revolver: {
            id: 'ammo_revolver',
            name: '左轮弹药',
            type: 'consumable',
            price: 2,
            sellable: false,
            desc: '左轮手枪的子弹，一盒12发。',
            effect: { ammo: 12 },
        },
        medicine: {
            id: 'medicine',
            name: '药酒',
            type: 'consumable',
            price: 8,
            sellable: false,
            desc: '恢复40点生命。关键时刻能救命。',
            effect: { heal: 40 },
        },
        whiskey: {
            id: 'whiskey',
            name: '威士忌',
            type: 'consumable',
            price: 3,
            sellable: false,
            desc: '恢复20点生命，但暂时降低准度。',
            effect: { heal: 20, accuracyDebuff: true },
        },
    },

    // ============================================================
    // 马匹
    // ============================================================
    horses: {
        horse_default: {
            id: 'horse_default',
            name: '野马',
            type: 'horse',
            price: 0,
            sellable: false,
            desc: '荒野捕获的野马，速度一般。',
            stats: { speed: 8, stamina: 60, color: 0x6B4A2A },
            owned: false,
        },
        horse_gray: {
            id: 'horse_gray',
            name: '灰斑马',
            type: 'horse',
            price: 80,
            sellable: true,
            desc: '稳健的灰色骏马，耐力出色。',
            stats: { speed: 9, stamina: 100, color: 0x8A8A8A },
            owned: false,
        },
        horse_black: {
            id: 'horse_black',
            name: '黑骏马',
            type: 'horse',
            price: 150,
            sellable: true,
            desc: '传说中的黑马，速度与耐力俱佳。',
            stats: { speed: 11, stamina: 120, color: 0x2A2A2A },
            owned: false,
        },
    },

    // ============================================================
    // 武器升级（铁匠）
    // ============================================================
    upgrades: {
        upgrade_damage: {
            id: 'upgrade_damage',
            name: '强化枪管',
            type: 'upgrade',
            price: 35,
            desc: '提升武器伤害 +10。',
            effect: { damage: 10 },
        },
        upgrade_firerate: {
            id: 'upgrade_firerate',
            name: '轻量化扳机',
            type: 'upgrade',
            price: 30,
            desc: '提升射速，射击间隔 -0.05秒。',
            effect: { fireRate: -0.05 },
        },
        upgrade_capacity: {
            id: 'upgrade_capacity',
            name: '扩容弹匣',
            type: 'upgrade',
            price: 40,
            desc: '弹匣容量 +2。',
            effect: { magazineSize: 2 },
        },
    },
};

/** 获取所有可购买商品（用于商店展示） */
export function getShopInventory() {
    return [
        items.weapons.revolver_army,
        items.weapons.revolver_navy,
        items.weapons.rifle,
        items.weapons.shotgun,
        items.consumables.ammo_revolver,
        items.consumables.medicine,
        items.consumables.whiskey,
    ];
}

/** 获取马匹商品 */
export function getHorseInventory() {
    return [
        items.horses.horse_gray,
        items.horses.horse_black,
    ];
}

/** 获取升级项 */
export function getUpgradeInventory() {
    return [
        items.upgrades.upgrade_damage,
        items.upgrades.upgrade_firerate,
        items.upgrades.upgrade_capacity,
    ];
}

export default items;
