/**
 * HorseSystem.js —— 马匹系统
 * 玩家可骑马（移动更快），马有耐力（奔跑消耗、静止恢复）。
 * 上马/下马切换玩家模型与马模型。
 */
import * as THREE from 'three';
import { GameInput } from '../core/Input.js';
import AssetFactory from '../core/AssetFactory.js';
import items from '../data/items.js';

class HorseSystem {
    constructor(game) {
        this.game = game;
        this.player = game.player;
        this.terrain = game.terrain;

        this.isRiding = false;
        this.horseMesh = null;
        this.horseStamina = 100;
        this.maxStamina = 100;
        this._animPhase = 0;
    }

    /** 上马 */
    mount(horseId) {
        if (this.isRiding) return;
        const horseData = horseId ? items.horses[horseId] : items.horses.horse_gray;
        if (!horseData) return;

        // 创建马模型
        this.horseMesh = AssetFactory.createHorse(horseData.stats.color);
        this.horseMesh.position.copy(this.player.position);
        this.horseMesh.rotation.y = this.player.rotation.y;
        this.game.scene.add(this.horseMesh);

        // 隐藏玩家模型（让玩家"骑"在马上）
        this.player.visible = false;
        // 把玩家位置同步到马的位置
        this.isRiding = true;
        this.horseStamina = this.maxStamina;
        this._horseSpeed = horseData.stats.speed;
        this._horseMaxStamina = horseData.stats.stamina;
        this.maxStamina = horseData.stats.stamina;
        this.horseStamina = horseData.stats.stamina;

        this.game.hud.notify(`骑上了 ${horseData.name}（按 H 下马）`, 2500);
    }

    /** 下马 */
    dismount() {
        if (!this.isRiding) return;
        // 玩家出现在马旁边
        this.player.visible = true;
        this.player.position.copy(this.horseMesh.position);
        this.player.position.x += 1.0;
        this.player.rotation.y = this.horseMesh.rotation.y;

        if (this.horseMesh) {
            this.game.scene.remove(this.horseMesh);
            this.horseMesh = null;
        }
        this.isRiding = false;
        this.game.hud.notify('下了马', 1500);
    }

    update(dt) {
        if (!this.isRiding) {
            // 检查上马键（仅当拥有马匹时）
            if (GameInput.wasPressed('KeyH') && this.game.economy.currentHorse) {
                this.mount(this.game.economy.currentHorse);
            }
            return;
        }

        // 下马键
        if (GameInput.wasPressed('KeyH')) {
            this.dismount();
            return;
        }

        const move = GameInput.getMoveVector();
        const basis = this.game.camera.getMoveBasis();
        const worldDir = new THREE.Vector3();
        worldDir.addScaledVector(basis.forward, -move.z);
        worldDir.addScaledVector(basis.right, move.x);

        const isRunning = GameInput.isDown('ShiftLeft');
        let speed = this._horseSpeed * 1.2;
        if (isRunning && this.horseStamina > 0) {
            speed *= 1.4;
            this.horseStamina = Math.max(0, this.horseStamina - 25 * dt);
        } else {
            this.horseStamina = Math.min(this.maxStamina, this.horseStamina + 15 * dt);
        }

        const hasInput = move.magnitude > 0.01;
        if (hasInput) {
            worldDir.normalize();
            const newX = this.horseMesh.position.x + worldDir.x * speed * dt;
            const newZ = this.horseMesh.position.z + worldDir.z * speed * dt;
            const collided = this.terrain.collide(newX, newZ, 0.6);
            this.horseMesh.position.x = collided.x;
            this.horseMesh.position.z = collided.z;
            this.horseMesh.position.y = this.terrain.getGroundHeight(collided.x, collided.z);
            this.horseMesh.rotation.y = Math.atan2(worldDir.x, worldDir.z);

            // 马奔跑动画
            this._animPhase += dt * (isRunning ? 14 : 9);
            const parts = this.horseMesh.userData.parts;
            if (parts && parts.legs) {
                const s = Math.sin(this._animPhase);
                parts.legs[0].rotation.x = s * 0.6;
                parts.legs[3].rotation.x = s * 0.6;
                parts.legs[1].rotation.x = -s * 0.6;
                parts.legs[2].rotation.x = -s * 0.6;
                parts.body.position.y = 1.3 + Math.abs(s) * 0.05;
                parts.mane.position.y = 1.85 + Math.abs(s) * 0.05;
                parts.head.position.y = 2.05 + Math.abs(s) * 0.05;
            }
        }

        // 同步玩家位置到马（用于相机跟随和战斗瞄准）
        this.player.position.copy(this.horseMesh.position);
        this.player.position.y = this.horseMesh.position.y;

        // 更新耐力条
        this.game.playerState.stamina = (this.horseStamina / this.maxStamina) * 100;
    }
}

export default HorseSystem;
