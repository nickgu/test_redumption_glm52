/**
 * EconomySystem.js —— 经济系统
 * 管理玩家持有的武器、物品、马匹；购买/使用/升级。
 */
import items, { getShopInventory, getHorseInventory, getUpgradeInventory } from '../data/items.js';

class EconomySystem {
    constructor(game) {
        this.game = game;

        // 玩家拥有的物品
        this.ownedWeapons = new Set(['revolver_default']);  // 起始武器
        this.ownedConsumables = { ammo_revolver: 24, medicine: 1 };  // 起始物品
        this.ownedHorses = new Set();
        this.currentWeapon = 'revolver_default';
        this.currentHorse = null;

        // 武器升级等级
        this.weaponUpgrades = {};  // weaponId -> { damage, fireRate, magazineSize }
    }

    /** 获取当前武器（含升级加成） */
    getCurrentWeapon() {
        const base = items.weapons[this.currentWeapon];
        if (!base) return null;
        const up = this.weaponUpgrades[this.currentWeapon] || {};
        return {
            ...base,
            stats: {
                damage: base.stats.damage + (up.damage || 0),
                fireRate: Math.max(0.1, base.stats.fireRate + (up.fireRate || 0)),
                magazineSize: base.stats.magazineSize + (up.magazineSize || 0),
                range: base.stats.range,
            }
        };
    }

    /** 购买物品，返回 {success, message} */
    buy(itemId) {
        // 在所有类别里找
        const item = this._findItem(itemId);
        if (!item) return { success: false, message: '物品不存在' };

        if (this.game.playerState.money < item.price) {
            return { success: false, message: '金钱不足' };
        }

        // 武器
        if (item.type === 'weapon') {
            if (this.ownedWeapons.has(itemId)) {
                return { success: false, message: '已拥有该武器' };
            }
            this.game.playerState.money -= item.price;
            this.ownedWeapons.add(itemId);
            return { success: true, message: `购买了 ${item.name}` };
        }

        // 马匹
        if (item.type === 'horse') {
            if (this.ownedHorses.has(itemId)) {
                return { success: false, message: '已拥有该马匹' };
            }
            this.game.playerState.money -= item.price;
            this.ownedHorses.add(itemId);
            return { success: true, message: `购买了 ${item.name}` };
        }

        // 消耗品
        if (item.type === 'consumable') {
            this.game.playerState.money -= item.price;
            this.ownedConsumables[itemId] = (this.ownedConsumables[itemId] || 0) + 1;
            return { success: true, message: `购买了 ${item.name}` };
        }

        // 升级
        if (item.type === 'upgrade') {
            return this.applyUpgrade(item);
        }

        return { success: false, message: '无法购买' };
    }

    /** 应用武器升级 */
    applyUpgrade(item) {
        const weaponId = this.currentWeapon;
        if (!this.weaponUpgrades[weaponId]) this.weaponUpgrades[weaponId] = {};
        const up = this.weaponUpgrades[weaponId];

        // 检查是否已升过该项
        const effectKey = Object.keys(item.effect)[0];
        if (up[effectKey] !== undefined && item.type === 'upgrade') {
            // 允许重复升级但价格递增会太复杂，这里限制每种只能升1级
            return { success: false, message: '该升级已应用' };
        }

        this.game.playerState.money -= item.price;
        for (const k in item.effect) {
            up[k] = (up[k] || 0) + item.effect[k];
        }
        return { success: true, message: `升级了 ${item.name}` };
    }

    /** 使用消耗品 */
    use(itemId) {
        const item = this._findItem(itemId);
        if (!item || item.type !== 'consumable') return { success: false, message: '无法使用' };
        if (!this.ownedConsumables[itemId] || this.ownedConsumables[itemId] <= 0) {
            return { success: false, message: '没有该物品' };
        }

        this.ownedConsumables[itemId]--;

        if (item.effect.heal) {
            this.game.playerState.health = Math.min(
                this.game.playerState.maxHealth,
                this.game.playerState.health + item.effect.heal
            );
        }
        if (item.effect.ammo) {
            this.game.combatSystem.weapon.reserveAmmo += item.effect.ammo;
        }
        return { success: true, message: `使用了 ${item.name}` };
    }

    /** 切换装备武器 */
    equipWeapon(weaponId) {
        if (!this.ownedWeapons.has(weaponId)) return { success: false, message: '未拥有该武器' };
        this.currentWeapon = weaponId;
        // 应用到战斗系统
        const weapon = this.getCurrentWeapon();
        if (this.game.combatSystem) {
            this.game.combatSystem.weapon.damage = weapon.stats.damage;
            this.game.combatSystem.weapon.fireRate = weapon.stats.fireRate;
            this.game.combatSystem.weapon.magazineSize = weapon.stats.magazineSize;
            this.game.combatSystem.weapon.range = weapon.stats.range;
            this.game.combatSystem.weapon.ammo = Math.min(
                this.game.combatSystem.weapon.ammo, weapon.stats.magazineSize
            );
        }
        return { success: true, message: `装备了 ${weapon.name}` };
    }

    /** 切换马匹 */
    equipHorse(horseId) {
        if (!this.ownedHorses.has(horseId)) return { success: false, message: '未拥有该马匹' };
        this.currentHorse = horseId;
        return { success: true, message: `骑上了 ${items.horses[horseId].name}` };
    }

    _findItem(itemId) {
        return items.weapons[itemId] || items.consumables[itemId] ||
               items.horses[itemId] || items.upgrades[itemId];
    }

    /** 同步武器属性到战斗系统（每次战斗开始时调用） */
    syncWeaponToCombat() {
        const w = this.getCurrentWeapon();
        if (!w || !this.game.combatSystem) return;
        const cs = this.game.combatSystem.weapon;
        cs.damage = w.stats.damage;
        cs.fireRate = w.stats.fireRate;
        cs.magazineSize = w.stats.magazineSize;
        cs.range = w.stats.range;
    }
}

export default EconomySystem;
