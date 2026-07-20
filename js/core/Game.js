/**
 * Game.js —— 游戏核心
 * 状态机：LOADING -> MENU -> PLAYING -> PAUSED
 * 场景管理、主循环、各系统协调。
 */
import * as THREE from 'three';
import { GameInput } from './Input.js';
import IsoCamera from './Camera.js';
import AssetFactory from './AssetFactory.js';
import SaveSystem from './SaveSystem.js';
import Terrain from '../world/Terrain.js';
import Town from '../world/Towns.js';
import BanditCamp from '../world/BanditCamp.js';
import RedstoneRanch from '../world/RedstoneRanch.js';
import ColeStronghold from '../world/ColeStronghold.js';
import NPCManager from '../world/NPCs.js';
import WeatherSystem from '../world/Weather.js';
import MovementSystem from '../systems/Movement.js';
import DialogueSystem from '../systems/DialogueSystem.js';
import QuestSystem from '../systems/QuestSystem.js';
import CombatSystem from '../systems/CombatSystem.js';
import EnemyManager from '../systems/EnemyManager.js';
import EconomySystem from '../systems/EconomySystem.js';
import HorseSystem from '../systems/HorseSystem.js';
import HUD from '../ui/HUD.js';
import DialogueUI from '../ui/DialogueUI.js';
import CombatUI from '../ui/CombatUI.js';
import ShopUI from '../ui/ShopUI.js';

class Game {
    constructor() {
        this.state = 'LOADING';
        this.canvas = document.getElementById('game-canvas');
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.terrain = null;
        this.town = null;
        this.npcManager = null;
        this.weather = null;
        this.movement = null;
        this.hud = null;
        this.dialogueSystem = null;
        this.dialogueUI = null;
        this.questSystem = null;
        this.combatSystem = null;
        this.enemyManager = null;
        this.combatUI = null;
        this.banditCamp = null;
        this.combatTriggered = false;
        this.redstoneRanch = null;
        this.coleStronghold = null;
        this.ranchBattleTriggered = false;
        this.strongholdBattleTriggered = false;
        this.coleBoss = null;
        this.coleDefeated = false;
        this.economy = null;
        this.horseSystem = null;
        this.shopUI = null;

        this.player = null;

        this.playerState = {
            health: 100,
            maxHealth: 100,
            honor: 0,
            stamina: 100,
            maxStamina: 100,
            money: 25,
        };

        this.clock = new THREE.Clock();
        this.timeLabel = '清晨';

        this.interactables = [];
        this.currentInteractable = null;

        this._loadProgress = 0;

        this._bindResize();
    }

    init() {
        this._setupRenderer();
        this._setupScene();
        this._setupLights();
        this._setupCamera();
        this._setupWorld();
        this._setupPlayer();
        this._setupSystems();

        this.renderer.render(this.scene, this.camera.threeCamera);

        this._updateLoadProgress(100, '准备就绪');
        setTimeout(() => this._enterMenu(), 400);
    }

    _setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        // 色调映射：让画面更有电影感、色彩柔和过渡
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;
    }

    _setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xE8C89A);
    }

    _setupLights() {
        // 半球光：暖色天光 + 沙色地面反射
        this.hemiLight = new THREE.HemisphereLight(0xC8D8E8, 0xC9A06A, 0.55);
        this.scene.add(this.hemiLight);

        // 环境光：暖色调补底
        this.ambientLight = new THREE.AmbientLight(0xF2D8B0, 0.35);
        this.scene.add(this.ambientLight);

        // 太阳：暖白光，模拟黄昏金色质感
        this.sunLight = new THREE.DirectionalLight(0xFFE8C0, 1.3);
        this.sunLight.position.set(40, 60, 30);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.left = -60;
        this.sunLight.shadow.camera.right = 60;
        this.sunLight.shadow.camera.top = 60;
        this.sunLight.shadow.camera.bottom = -60;
        this.sunLight.shadow.camera.near = 1;
        this.sunLight.shadow.camera.far = 200;
        this.sunLight.shadow.bias = -0.0005;
        this.sunLight.shadow.radius = 4;   // 软阴影
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);

        // 补光：冷色侧光，增加立体感（纪念碑谷式的明暗对比）
        this.fillLight = new THREE.DirectionalLight(0x88A0C0, 0.25);
        this.fillLight.position.set(-30, 25, -20);
        this.scene.add(this.fillLight);
    }

    _setupCamera() {
        this.camera = new IsoCamera(this.canvas);
    }

    _setupWorld() {
        this.terrain = new Terrain(this.scene);
        this.town = new Town(this.scene, this.terrain);
        this.banditCamp = new BanditCamp(this.scene, this.terrain);
        this.redstoneRanch = new RedstoneRanch(this.scene, this.terrain);
        this.coleStronghold = new ColeStronghold(this.scene, this.terrain);
        this.weather = new WeatherSystem(this.scene, this.sunLight, this.ambientLight, this.hemiLight);
    }

    _setupPlayer() {
        this.player = AssetFactory.createPlayer();
        this.player.position.set(0, 0, 0);
        this.scene.add(this.player);
    }

    _setupSystems() {
        this.movement = new MovementSystem(this.player, this.camera, this.terrain);
        this.hud = new HUD(this);
        this.dialogueSystem = new DialogueSystem(this);
        this.dialogueUI = new DialogueUI(this, this.dialogueSystem);
        this.questSystem = new QuestSystem(this);
        this.npcManager = new NPCManager(this.scene, this.terrain, this);
        this.combatSystem = new CombatSystem(this);
        this.enemyManager = new EnemyManager(this.scene, this.terrain, this);
        this.combatUI = new CombatUI(this.combatSystem);
        this.economy = new EconomySystem(this);
        this.horseSystem = new HorseSystem(this);
        this.shopUI = new ShopUI(this, this.economy);

        // 战斗系统回调：根据当前场景决定清除后的处理
        this.combatSystem.onAllCleared = () => this._onCombatCleared();
        this.combatSystem.onColeDefeated = () => this._onColeDefeated();

        // 对话系统的动作回调：打开商店/升级
        this.dialogueSystem.onAction = (action) => {
            if (action === 'open_shop') this.shopUI.show('shop');
            else if (action === 'open_upgrade') this.shopUI.show('upgrade');
        };
    }

    _updateLoadProgress(pct, text) {
        document.getElementById('loading-fill').style.width = pct + '%';
        if (text) document.getElementById('loading-text').textContent = text;
    }

    _enterMenu() {
        this.state = 'MENU';
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');

        if (SaveSystem.hasSave()) {
            document.getElementById('btn-continue').disabled = false;
        }
    }

    startNewGame() {
        this.state = 'PLAYING';
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        this.camera.setGamePlaying(true);

        this.playerState = {
            health: 100, maxHealth: 100,
            honor: 0, stamina: 100, maxStamina: 100, money: 25,
        };
        // 重置剧情标记
        this.dialogueSystem.flags = new Set();
        this.questSystem.activeQuests = new Map();
        this.questSystem.completedQuests = new Set();
        this.combatTriggered = false;
        this.ranchBattleTriggered = false;
        this.strongholdBattleTriggered = false;
        this.coleDefeated = false;
        this.coleBoss = null;
        if (this.combatSystem.isActive) {
            this.combatSystem.deactivate();
            this.combatUI.hide();
        }
        this.enemyManager.clear();
        // 玩家从镇外南方进入
        this.player.position.set(0, 0, 18);
        this.player.rotation.y = Math.PI;

        this.hud.notify('荒野纪行 · 第一章：归乡', 3500);
        setTimeout(() => {
            this.hud.notify('三年了。黑水镇，我回来了。', 3500);
        }, 1000);

        // 激活第一个主线任务
        setTimeout(() => {
            this.questSystem.activate('ch1_arrive_town');
        }, 2500);

        this.camera.setTarget(
            this.player.position.x,
            this.player.position.y,
            this.player.position.z
        );
    }

    continueGame() {
        const save = SaveSystem.load();
        if (!save) { this.startNewGame(); return; }

        this.state = 'PLAYING';
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        this.camera.setGamePlaying(true);

        this.playerState.health = save.player.health;
        this.playerState.honor = save.player.honor;
        this.playerState.money = save.player.money;
        this.player.position.set(
            save.player.position.x,
            save.player.position.y,
            save.player.position.z
        );
        this.player.rotation.y = save.player.rotation;
        // 同步 movement 的 facingAngle，防止下一帧被覆盖
        if (this.movement) this.movement.facingAngle = save.player.rotation;
        this.hud.setObjective('继续你的旅程');
        this.hud.notify('已读取存档', 2000);
    }

    pause() {
        if (this.state !== 'PLAYING') return;
        this.state = 'PAUSED';
        document.getElementById('pause-menu').classList.remove('hidden');
        this.camera.setGamePlaying(false);
        if (document.pointerLockElement) document.exitPointerLock();
    }

    resume() {
        if (this.state !== 'PAUSED') return;
        this.state = 'PLAYING';
        document.getElementById('pause-menu').classList.add('hidden');
        this.camera.setGamePlaying(true);
        this.clock.getDelta();
    }

    quitToMenu() {
        this.state = 'MENU';
        document.getElementById('pause-menu').classList.add('hidden');
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
        this.camera.setGamePlaying(false);
        if (document.pointerLockElement) document.exitPointerLock();
    }

    saveGame() {
        const state = {
            player: {
                position: {
                    x: this.player.position.x,
                    y: this.player.position.y,
                    z: this.player.position.z,
                },
                rotation: this.player.rotation.y,
                health: this.playerState.health,
                honor: this.playerState.honor,
                money: this.playerState.money,
            },
            story: { chapter: 1, flags: {} },
        };
        if (SaveSystem.save(state)) {
            this.hud.notify('进度已保存', 2000);
        } else {
            this.hud.notify('保存失败', 2000);
        }
    }

    start() {
        this._loop();
    }

    _loop() {
        requestAnimationFrame(() => this._loop());

        const dt = Math.min(this.clock.getDelta(), 0.1);

        if (this.state === 'PLAYING') {
            this._update(dt);
        } else if (this.state === 'MENU' || this.state === 'PAUSED') {
            this.weather.update(dt * 0.3);
            // 菜单背景：相机绕小镇缓慢旋转展示
            this.camera.targetYaw += dt * 0.08;
            this.camera.setTarget(0, 0, 0);
            this.camera.update(dt);
        }

        if (this.renderer && this.camera) {
            this.renderer.render(this.scene, this.camera.threeCamera);
        }

        GameInput.endFrame();
    }

    _update(dt) {
        if (GameInput.wasPressed('Escape')) {
            // 对话中按 Esc 结束对话
            if (this.dialogueSystem.active) {
                this.dialogueSystem.end();
                return;
            }
            this.pause();
            return;
        }

        // 对话状态：不更新移动，但仍渲染
        if (this.dialogueSystem.active) {
            // NPC 朝向玩家
            if (this.dialogueSystem.currentNPC) {
                const npc = this.npcManager.npcs.find(n => n.id === this.dialogueSystem.currentNPC.id);
                if (npc) this.npcManager.facePlayer(npc, this.player.position);
            }
            this.weather.update(dt * 0.2);
            this.camera.update(dt);
            this._updateHUD();
            return;
        }

        // 商店打开时：暂停游戏更新（类似对话）
        if (!document.getElementById('shop-ui').classList.contains('hidden')) {
            this.weather.update(dt * 0.2);
            this.camera.update(dt);
            this._updateHUD();
            return;
        }

        this.timeLabel = this.weather.update(dt);

        // 移动：骑马时用马匹系统，否则普通移动
        if (this.horseSystem.isRiding) {
            this.horseSystem.update(dt);
        } else {
            this.movement.update(dt);
            this.horseSystem.update(dt);  // 检查上马键
        }

        // NPC 更新与互动检测（战斗中、骑马时禁用）
        if (!this.combatSystem.isActive && !this.horseSystem.isRiding) {
            this.npcManager.update(dt, this.player.position);

            // F 键互动
            if (GameInput.wasPressed('KeyF')) {
                if (this.npcManager.nearbyNPC) {
                    this.npcManager.tryInteract();
                }
            }
        } else if (this.horseSystem.isRiding) {
            // 骑马时隐藏互动提示
            this.hud.hideInteractPrompt();
            this.npcManager.nearbyNPC = null;
        }

        // 战斗触发检测：匪徒营地（第一章）
        if (!this.combatTriggered &&
            this.questSystem.isActive('ch1_clear_camp')) {
            const camp = this.banditCamp.center;
            const distToCamp = Math.hypot(
                this.player.position.x - camp.x,
                this.player.position.z - camp.z
            );
            if (distToCamp < 15) {
                this._triggerBanditCampCombat();
            }
        }

        // 战斗触发检测：红石牧场夜袭（第二章）
        if (!this.ranchBattleTriggered &&
            this.dialogueSystem.hasFlag('defend_ready') &&
            this.questSystem.isActive('ch2_defend_ranch')) {
            // 接受防守后，靠近牧场中心或等几秒自动触发
            const ranch = this.redstoneRanch.center;
            const distToRanch = Math.hypot(
                this.player.position.x - ranch.x,
                this.player.position.z - ranch.z
            );
            if (distToRanch < 12) {
                this._triggerRanchBattle();
            }
        }

        // 战斗触发检测：科尔据点（第四章）
        if (!this.strongholdBattleTriggered &&
            this.questSystem.isActive('ch4_assault_stronghold')) {
            const sh = this.coleStronghold.center;
            const distToSH = Math.hypot(
                this.player.position.x - sh.x,
                this.player.position.z - sh.z
            );
            if (distToSH < 16) {
                this._triggerStrongholdBattle();
            }
        }

        // 战斗系统更新
        if (this.combatSystem.isActive) {
            this.combatSystem.update(dt);
            this.enemyManager.update(dt, this.player.position);
            // 科尔 Boss 更新
            if (this.coleBoss && this.coleBoss.alive) {
                this.enemyManager.update.call(this.enemyManager, dt, this.player.position);
            }
            this.combatUI.update();
        }

        // 场景动态效果（篝火、风车等）
        this.banditCamp.update(dt);
        this.redstoneRanch.update(dt);
        this.coleStronghold.update(dt);

        this.camera.setTarget(
            this.player.position.x,
            this.player.position.y,
            this.player.position.z
        );
        // 瞄准模式（战斗中右键）
        this.camera.setAiming(this.combatSystem.isActive && GameInput.isMouseDown('right'));
        this.camera.update(dt);

        this.sunLight.target.position.copy(this.player.position);
        this.sunLight.position.set(
            this.player.position.x + 40,
            60,
            this.player.position.z + 30
        );

        this._updateHUD();
    }

    /** 触发匪徒营地战斗 */
    _triggerBanditCampCombat() {
        this.combatTriggered = true;
        const positions = this.banditCamp.getEnemyPositions();
        this.enemyManager.spawnAt(positions);
        this.combatSystem.activate(this.enemyManager.enemies);
        this.combatUI.show();
        this.hud.notify('匪徒发现了你！战斗开始！', 3000);
        this.hud.setObjective('消灭所有匪徒');
        // 同步当前武器属性到战斗系统
        this.economy.syncWeaponToCombat();
        // 补满弹药
        this.combatSystem.weapon.ammo = this.combatSystem.weapon.magazineSize;
        this.combatSystem.weapon.reserveAmmo = Math.max(24, this.combatSystem.weapon.reserveAmmo);
        // 提高血量上限提示
        this.playerState.health = Math.max(this.playerState.health, 100);
        this.playerState.maxHealth = 100;
    }

    /** 匪徒营地被清空 */
    _onCampCleared() {
        this.hud.notify('矿井已肃清！回镇上找警长。', 4000);
        this.hud.setObjective('向警长威廉斯汇报');
        this.dialogueSystem.flags.add('mission_complete');
        if (this.questSystem.isActive('ch1_clear_camp')) {
            this.questSystem.complete('ch1_clear_camp');
        }
        setTimeout(() => {
            this.combatSystem.deactivate();
            this.combatUI.hide();
        }, 2000);
    }

    /** 触发红石牧场夜袭战斗（第二章） */
    _triggerRanchBattle() {
        this.ranchBattleTriggered = true;
        const positions = this.redstoneRanch.getEnemyPositions();
        this.enemyManager.spawnAt(positions);
        this._startCombat('夜袭！科尔的打手来了！', '击退袭击者，守住牧场');
    }

    /** 触发科尔据点战斗（第四章） */
    _triggerStrongholdBattle() {
        this.strongholdBattleTriggered = true;
        const positions = this.coleStronghold.getEnemyPositions();
        this.enemyManager.spawnAt(positions);
        this._startCombat('攻入据点！', '消灭据点守卫');
    }

    /** 通用战斗启动 */
    _startCombat(notifyText, objectiveText) {
        this.combatSystem.activate(this.enemyManager.enemies);
        this.combatUI.show();
        this.hud.notify(notifyText, 3000);
        this.hud.setObjective(objectiveText);
        this.economy.syncWeaponToCombat();
        this.combatSystem.weapon.ammo = this.combatSystem.weapon.magazineSize;
        this.combatSystem.weapon.reserveAmmo = Math.max(24, this.combatSystem.weapon.reserveAmmo);
        this.playerState.health = this.playerState.maxHealth;
    }

    /** 通用：战斗清除完成，根据当前任务决定后续 */
    _onCombatCleared() {
        // 第一章：匪徒营地
        if (this.combatTriggered && !this.dialogueSystem.hasFlag('mission_complete')) {
            this._onCampCleared();
            return;
        }
        // 第二章：牧场夜袭
        if (this.ranchBattleTriggered && this.questSystem.isActive('ch2_defend_ranch')) {
            this.hud.notify('牧场守住了！找杰克·哈丁拿名单。', 4000);
            this.hud.setObjective('从杰克·哈丁处取得名单');
            this.dialogueSystem.flags.add('ranch_defended');
            this.questSystem.complete('ch2_defend_ranch');
            setTimeout(() => {
                this.combatSystem.deactivate();
                this.combatUI.hide();
            }, 2000);
            return;
        }
        // 第四章：据点守卫清完后，完成据点任务，生成科尔 Boss
        if (this.strongholdBattleTriggered && !this.coleDefeated && !this.coleBoss) {
            if (this.questSystem.isActive('ch4_assault_stronghold')) {
                this.questSystem.complete('ch4_assault_stronghold');
            }
            this._spawnColeBoss();
            return;
        }
    }

    /** 生成科尔 Boss */
    _spawnColeBoss() {
        this.hud.notify('科尔·麦卡利斯特出现了！', 3500);
        this.hud.setObjective('击败科尔·麦卡利斯特');
        const pos = this.coleStronghold.getColePosition();
        // 用 EnemyManager 创建科尔（高血量、高伤害、快射速）
        this.enemyManager.spawnAt([{
            x: pos.x, z: pos.z, health: pos.health,
            patrolRadius: 3
        }]);
        // 强化科尔
        const cole = this.enemyManager.enemies[0];
        if (cole) {
            cole.mesh.scale.set(1.15, 1.15, 1.15);  // 体型更大
            cole.shotInterval = 0.9;  // 射速快
            cole.aimAccuracy = 0.6;   // 精度高
            cole.moveSpeed = 3.5;
            cole.isBoss = true;       // Boss 标记
            this.coleBoss = cole;
        }
        this.combatSystem.enemies = this.enemyManager.enemies;
        this.combatSystem.activate(this.enemyManager.enemies);
        this.combatUI.show();
    }

    /** 科尔被击败，进入结局 */
    _onColeDefeated() {
        this.coleDefeated = true;
        this.hud.notify('科尔倒下了...', 3000);
        // 完成第四章，进入第五章
        if (this.questSystem.isActive('ch4_confront_cole')) {
            this.questSystem.complete('ch4_confront_cole');
        }
        setTimeout(() => {
            this.combatSystem.deactivate();
            this.combatUI.hide();
            // 触发结局对话
            this.dialogueSystem.start('cole_finale', null);
        }, 2500);
    }

    _updateHUD() {
        this.hud.update({
            health: this.playerState.health,
            honor: this.playerState.honor,
            stamina: this.playerState.stamina,
            money: this.playerState.money,
            timeLabel: this.timeLabel,
        });
    }

    _bindResize() {
        window.addEventListener('resize', () => {
            if (!this.renderer) return;
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            if (this.camera) this.camera.onResize();
        });

        window.addEventListener('wheel', (e) => {
            if (this.state !== 'PLAYING') return;
            // 滚轮控制相机距离
            this.camera.distance = Math.max(3, Math.min(10, this.camera.distance + (e.deltaY > 0 ? 0.4 : -0.4)));
        });
    }
}

export default new Game();
