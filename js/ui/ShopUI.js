/**
 * ShopUI.js —— 商店界面
 * 标签页：商店(购买消耗品/武器) / 背包(使用物品/装备武器) / 升级(铁匠) / 马厩(马匹)
 */
import { getShopInventory, getHorseInventory, getUpgradeInventory, items } from '../data/items.js';

class ShopUI {
    constructor(game, economy) {
        this.game = game;
        this.eco = economy;
        this.currentTab = 'shop';
        this.shopType = 'shop';   // shop | upgrade (决定升级页是否可用)

        this.el = document.getElementById('shop-ui');
        this.titleEl = document.getElementById('shop-title');
        this.moneyEl = document.getElementById('shop-money-amount');
        this.contentEl = document.getElementById('shop-content');

        this._bindEvents();
    }

    _bindEvents() {
        document.getElementById('shop-close').addEventListener('click', () => this.hide());
        document.querySelectorAll('.shop-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.currentTab = tab.dataset.tab;
                document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.render();
            });
        });
    }

    /** 打开商店。type: 'shop'(萨拉) | 'upgrade'(老杰克) | 'horse'(马厩) */
    show(type = 'shop') {
        this.shopType = type;
        this.el.classList.remove('hidden');
        // 根据类型默认显示哪个标签
        if (type === 'upgrade') {
            this.currentTab = 'upgrade';
        } else if (type === 'horse') {
            this.currentTab = 'horses';
        } else {
            this.currentTab = 'shop';
        }
        // 同步标签高亮
        document.querySelectorAll('.shop-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === this.currentTab);
        });
        this.titleEl.textContent = type === 'upgrade' ? '铁匠铺' : (type === 'horse' ? '马厩' : '杂货铺');
        this.render();
    }

    hide() {
        this.el.classList.add('hidden');
    }

    render() {
        this.moneyEl.textContent = this.game.playerState.money;
        this.contentEl.innerHTML = '';

        switch (this.currentTab) {
            case 'shop': this._renderShop(); break;
            case 'inventory': this._renderInventory(); break;
            case 'upgrade': this._renderUpgrade(); break;
            case 'horses': this._renderHorses(); break;
        }
    }

    _renderShop() {
        const inv = getShopInventory();
        for (const item of inv) {
            this._renderItem(item, 'buy');
        }
    }

    _renderInventory() {
        // 已拥有的武器（可装备）
        const weapons = Array.from(this.eco.ownedWeapons).map(id => items.weapons[id]);
        if (weapons.length === 0) {
            this.contentEl.innerHTML = '<div class="shop-empty">背包空空如也</div>';
            return;
        }
        // 武器
        for (const w of weapons) {
            const isEquipped = this.eco.currentWeapon === w.id;
            const div = this._createItemDiv(w, isEquipped ? '已装备' : '装备', () => {
                const r = this.eco.equipWeapon(w.id);
                this.game.hud.notify(r.message);
                this.render();
            });
            if (isEquipped) div.querySelector('.shop-item-btn').classList.add('owned');
            this.contentEl.appendChild(div);
        }
        // 消耗品
        const consumables = Object.entries(this.eco.ownedConsumables)
            .filter(([id, n]) => n > 0)
            .map(([id]) => items.consumables[id]);
        for (const c of consumables) {
            const count = this.eco.ownedConsumables[c.id];
            const div = this._createItemDiv(
                { ...c, name: `${c.name} ×${count}` },
                '使用', () => {
                    const r = this.eco.use(c.id);
                    this.game.hud.notify(r.message);
                    this.render();
                });
            this.contentEl.appendChild(div);
        }
    }

    _renderUpgrade() {
        if (this.shopType !== 'upgrade') {
            this.contentEl.innerHTML = '<div class="shop-empty">请到铁匠铺进行武器升级</div>';
            return;
        }
        const weapon = this.eco.getCurrentWeapon();
        if (!weapon) {
            this.contentEl.innerHTML = '<div class="shop-empty">未装备武器</div>';
            return;
        }
        // 显示当前武器
        const info = document.createElement('div');
        info.style.cssText = 'padding:0.8em;background:rgba(217,132,79,0.15);border:1px solid var(--ui-accent);margin-bottom:1em;';
        info.innerHTML = `<span style="color:var(--ui-accent)">当前武器：</span><span style="color:var(--cream)">${weapon.name}</span>
            <span style="color:var(--cactus);font-family:monospace;margin-left:1em;">伤害${weapon.stats.damage} | 射速${weapon.stats.fireRate.toFixed(2)}s | 弹匣${weapon.stats.magazineSize}</span>`;
        this.contentEl.appendChild(info);

        const upgrades = getUpgradeInventory();
        for (const up of upgrades) {
            const div = this._createItemDiv(up, '升级', () => {
                const r = this.eco.buy(up.id);
                this.game.hud.notify(r.message);
                this.eco.syncWeaponToCombat();
                this.render();
            });
            this.contentEl.appendChild(div);
        }
    }

    _renderHorses() {
        // 玩家拥有的马匹
        const owned = Array.from(this.eco.ownedHorses).map(id => items.horses[id]);
        // 可购买的马匹
        const forSale = getHorseInventory();

        if (owned.length > 0) {
            const header = document.createElement('div');
            header.style.cssText = 'color:var(--cactus);margin-bottom:0.5em;letter-spacing:0.1em;';
            header.textContent = '—— 我的马匹 ——';
            this.contentEl.appendChild(header);
            for (const h of owned) {
                const isEquipped = this.eco.currentHorse === h.id;
                const div = this._createItemDiv(h, isEquipped ? '骑乘中' : '骑乘', () => {
                    const r = this.eco.equipHorse(h.id);
                    this.game.hud.notify(r.message);
                    this.render();
                });
                if (isEquipped) div.querySelector('.shop-item-btn').classList.add('owned');
                this.contentEl.appendChild(div);
            }
        }

        const header2 = document.createElement('div');
        header2.style.cssText = 'color:var(--cactus);margin:1em 0 0.5em;letter-spacing:0.1em;';
        header2.textContent = '—— 出售马匹 ——';
        this.contentEl.appendChild(header2);
        for (const h of forSale) {
            if (this.eco.ownedHorses.has(h.id)) continue;
            const div = this._createItemDiv(h, '购买', () => {
                const r = this.eco.buy(h.id);
                this.game.hud.notify(r.message);
                this.render();
            });
            this.contentEl.appendChild(div);
        }
    }

    _createItemDiv(item, btnText, onClick) {
        const div = document.createElement('div');
        div.className = 'shop-item';

        const info = document.createElement('div');
        info.className = 'shop-item-info';
        let html = `<div class="shop-item-name">${item.name}</div>`;
        if (item.desc) html += `<div class="shop-item-desc">${item.desc}</div>`;
        if (item.stats) {
            html += `<div class="shop-item-stats">伤害${item.stats.damage} · 射速${item.stats.fireRate}s · 弹匣${item.stats.magazineSize}</div>`;
        }
        info.innerHTML = html;

        const price = document.createElement('div');
        price.className = 'shop-item-price';
        price.textContent = item.price ? `$${item.price}` : '';

        const btn = document.createElement('button');
        btn.className = 'shop-item-btn';
        btn.textContent = btnText;
        btn.addEventListener('click', onClick);
        // 金钱不足时禁用
        if (item.price && this.game.playerState.money < item.price) {
            btn.disabled = true;
        }

        div.appendChild(info);
        div.appendChild(price);
        div.appendChild(btn);
        return div;
    }

    _renderItem(item, action) {
        const div = this._createItemDiv(item, action === 'buy' ? '购买' : '出售', () => {
            const r = this.eco.buy(item.id);
            this.game.hud.notify(r.message);
            this.render();
        });
        this.contentEl.appendChild(div);
    }
}

export default ShopUI;
