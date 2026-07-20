/**
 * EnemyManager.js —— 敌人AI管理
 * 匪徒敌人：巡逻、发现玩家、追击、射击、掩体。
 * 状态机：idle(待机) -> patrol(巡逻) -> alert(警觉) -> chase(追击) -> attack(射击)
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class EnemyManager {
    constructor(scene, terrain, game) {
        this.scene = scene;
        this.terrain = terrain;
        this.game = game;
        this.enemies = [];
        this.spawned = false;
    }

    /** 在指定区域生成一伙敌人 */
    spawnAt(positions) {
        this.clear();
        for (const pos of positions) {
            this._createEnemy(pos);
        }
        this.spawned = true;
    }

    _createEnemy(pos) {
        // 敌人模型（匪徒，深色衣服）
        const mesh = AssetFactory.createCharacter({
            shirt: 0x4A3528,
            pants: 0x2A1F18,
            skin: 0xC4966A,
            hat: 0x3D2E22,
            hatType: 'cowboy',
        });
        const groundY = this.terrain.getGroundHeight(pos.x, pos.z);
        mesh.position.set(pos.x, groundY, pos.z);
        mesh.rotation.y = Math.random() * Math.PI * 2;
        this.scene.add(mesh);

        // 头顶红色标记（敌对标识）
        const markerGeo = new THREE.ConeGeometry(0.2, 0.5, 4);
        const markerMat = new THREE.MeshBasicMaterial({ color: 0xFF3030, transparent: true, opacity: 0.8 });
        const marker = new THREE.Mesh(markerGeo, markerMat);
        marker.position.copy(mesh.position);
        marker.position.y += 2.6;
        this.scene.add(marker);

        const enemy = {
            mesh,
            marker,
            alive: true,
            health: pos.health || 100,
            maxHealth: pos.health || 100,
            state: 'idle',          // idle | patrol | alert | chase | attack | dead
            position: pos,
            homePos: { x: pos.x, z: pos.z },
            patrolRadius: pos.patrolRadius || 6,
            patrolTarget: null,
            lastShotTime: 0,
            shotInterval: 1.5 + Math.random() * 1.5,
            detectRange: 18,
            attackRange: 14,
            moveSpeed: 2.5,
            alertTimer: 0,          // 警觉持续时间
            aimAccuracy: 0.3 + Math.random() * 0.3,  // 敌人射击精度
        };
        this.enemies.push(enemy);
        return enemy;
    }

    update(dt, playerPos) {
        for (const enemy of this.enemies) {
            if (!enemy.alive) continue;

            const distToPlayer = Math.hypot(
                playerPos.x - enemy.mesh.position.x,
                playerPos.z - enemy.mesh.position.z
            );

            // 状态机
            switch (enemy.state) {
                case 'idle':
                case 'patrol':
                    this._updatePatrol(enemy, dt, distToPlayer);
                    break;
                case 'alert':
                    this._updateAlert(enemy, dt, distToPlayer, playerPos);
                    break;
                case 'chase':
                    this._updateChase(enemy, dt, distToPlayer, playerPos);
                    break;
                case 'attack':
                    this._updateAttack(enemy, dt, distToPlayer, playerPos);
                    break;
            }

            // 标记跟随
            enemy.marker.position.x = enemy.mesh.position.x;
            enemy.marker.position.z = enemy.mesh.position.z;
            enemy.marker.position.y = enemy.mesh.position.y + 2.6 + Math.sin(performance.now() * 0.005) * 0.1;
            enemy.marker.rotation.y += dt * 2;
        }
    }

    _updatePatrol(enemy, dt, distToPlayer) {
        // 检测玩家
        if (distToPlayer < enemy.detectRange) {
            enemy.state = 'alert';
            enemy.alertTimer = 0.5;  // 警觉0.5秒后追击
            return;
        }

        // 巡逻
        if (!enemy.patrolTarget || Math.random() < 0.005) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * enemy.patrolRadius;
            enemy.patrolTarget = {
                x: enemy.homePos.x + Math.cos(angle) * r,
                z: enemy.homePos.z + Math.sin(angle) * r,
            };
        }

        this._moveToward(enemy, enemy.patrolTarget, enemy.moveSpeed * 0.4, dt);
    }

    _updateAlert(enemy, dt, distToPlayer, playerPos) {
        enemy.alertTimer -= dt;
        // 面朝玩家
        const dx = playerPos.x - enemy.mesh.position.x;
        const dz = playerPos.z - enemy.mesh.position.z;
        enemy.mesh.rotation.y = Math.atan2(dx, dz);

        if (enemy.alertTimer <= 0) {
            if (distToPlayer < enemy.attackRange) {
                enemy.state = 'attack';
            } else {
                enemy.state = 'chase';
            }
        }
    }

    _updateChase(enemy, dt, distToPlayer, playerPos) {
        if (distToPlayer < enemy.detectRange * 1.5) {
            if (distToPlayer < enemy.attackRange) {
                enemy.state = 'attack';
                return;
            }
            this._moveToward(enemy, { x: playerPos.x, z: playerPos.z }, enemy.moveSpeed, dt);
        } else {
            // 失去目标，回家
            enemy.state = 'patrol';
            enemy.patrolTarget = { x: enemy.homePos.x, z: enemy.homePos.z };
        }
    }

    _updateAttack(enemy, dt, distToPlayer, playerPos) {
        // 面朝玩家
        const dx = playerPos.x - enemy.mesh.position.x;
        const dz = playerPos.z - enemy.mesh.position.z;
        enemy.mesh.rotation.y = Math.atan2(dx, dz);

        if (distToPlayer > enemy.attackRange * 1.2) {
            enemy.state = 'chase';
            return;
        }

        // 射击
        const now = performance.now() / 1000;
        if (now - enemy.lastShotTime > enemy.shotInterval) {
            enemy.lastShotTime = now;
            this._enemyShoot(enemy, playerPos);
        }
    }

    _enemyShoot(enemy, playerPos) {
        const origin = enemy.mesh.position.clone();
        origin.y += 1.2;
        const target = playerPos.clone();
        target.y += 1.0;

        // 敌人精度较低，加散布
        const inaccuracy = 1 - enemy.aimAccuracy;
        target.x += (Math.random() - 0.5) * 8 * inaccuracy;
        target.z += (Math.random() - 0.5) * 8 * inaccuracy;

        const dir = target.sub(origin).normalize();
        this.game.combatSystem._spawnBullet(origin, dir, 15, false);

        // 枪口火焰
        this.game.combatSystem._spawnMuzzleFlash(origin);
    }

    _moveToward(enemy, target, speed, dt) {
        const dx = target.x - enemy.mesh.position.x;
        const dz = target.z - enemy.mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3) return;

        const nx = enemy.mesh.position.x + (dx / d) * speed * dt;
        const nz = enemy.mesh.position.z + (dz / d) * speed * dt;
        const collided = this.terrain.collide(nx, nz, 0.4);
        enemy.mesh.position.x = collided.x;
        enemy.mesh.position.z = collided.z;
        enemy.mesh.position.y = this.terrain.getGroundHeight(collided.x, collided.z);
        enemy.mesh.rotation.y = Math.atan2(dx, dz);

        // 行走动画
        const parts = enemy.mesh.userData.parts;
        if (parts) {
            const phase = performance.now() * 0.008;
            parts.leftLeg.rotation.x = Math.sin(phase) * 0.4;
            parts.rightLeg.rotation.x = Math.sin(phase + Math.PI) * 0.4;
            parts.leftArm.rotation.x = Math.sin(phase + Math.PI) * 0.3;
            parts.rightArm.rotation.x = Math.sin(phase) * 0.3;
        }
    }

    /** 清除所有敌人 */
    clear() {
        for (const e of this.enemies) {
            this.scene.remove(e.mesh);
            this.scene.remove(e.marker);
        }
        this.enemies = [];
        this.spawned = false;
    }

    /** 获取存活的敌人数 */
    aliveCount() {
        return this.enemies.filter(e => e.alive).length;
    }
}

export default EnemyManager;
