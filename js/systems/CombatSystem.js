/**
 * CombatSystem.js —— 战斗系统
 * 实时枪战：鼠标左键射击、右键瞄准、空格翻滚闪避。
 * 准星精度系统：移动扩散、静止瞄准收敛。
 * 弹药系统：左轮6发，R键装填。
 */
import * as THREE from 'three';
import { GameInput } from '../core/Input.js';
import AssetFactory from '../core/AssetFactory.js';

class CombatSystem {
    constructor(game) {
        this.game = game;
        this.scene = game.scene;
        this.terrain = game.terrain;
        this.player = game.player;

        // 武器配置
        this.weapon = {
            name: '左轮手枪',
            magazineSize: 6,
            ammo: 6,
            reserveAmmo: 24,
            damage: 34,
            fireRate: 0.35,      // 射击间隔(秒)
            reloadTime: 1.8,     // 装填时间
            range: 50,
            spread: 0.02,        // 基础散布
        };

        // 状态
        this.isActive = false;       // 是否在战斗中
        this.lastShotTime = 0;
        this.isReloading = false;
        this.reloadStart = 0;
        this.isAiming = false;       // 右键瞄准

        // 准星精度（0=最准，1=最散）
        this.accuracy = 0;
        this.targetAccuracy = 0;

        // 翻滚闪避
        this.isRolling = false;
        this.rollStart = 0;
        this.rollDuration = 0.5;
        this.rollDirection = new THREE.Vector3();

        // 子弹与特效
        this.bullets = [];           // { mesh, dir, speed, life, damage, fromPlayer }
        this.particles = [];         // 粒子特效
        this.muzzleFlashes = [];     // 枪口火焰

        // 敌人管理（由 EnemyManager 处理，这里引用）
        this.enemies = [];

        // 鼠标世界坐标（用于瞄准）
        this.aimPoint = new THREE.Vector3();
        this._raycaster = new THREE.Raycaster();
        this._aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

        // 回调
        this.onEnemyKilled = null;
        this.onPlayerHit = null;
        this.onShoot = null;

        // 装填动画用
        this._muzzleLight = null;
    }

    /** 激活战斗模式 */
    activate(enemies = []) {
        this.isActive = true;
        this.enemies = enemies;
        document.body.classList.add('combat-mode');
    }

    /** 停用战斗模式 */
    deactivate() {
        this.isActive = false;
        this.enemies = [];
        // 清理残留子弹
        for (const b of this.bullets) this.scene.remove(b.mesh);
        this.bullets = [];
        document.body.classList.remove('combat-mode');
    }

    update(dt) {
        if (!this.isActive) return;

        const now = performance.now() / 1000;

        // 更新瞄准点
        this._updateAimPoint();

        // 瞄准状态
        this.isAiming = GameInput.isMouseDown('right');

        // 准星精度：移动扩散，静止/瞄准收敛
        const moveVec = GameInput.getMoveVector();
        if (moveVec.magnitude > 0.1) {
            this.targetAccuracy = this.isAiming ? 0.4 : 0.7;
        } else {
            this.targetAccuracy = this.isAiming ? 0.05 : 0.25;
        }
        this.accuracy += (this.targetAccuracy - this.accuracy) * 0.1;

        // 射击
        if (GameInput.isMouseDown('left') && !this.isReloading && !this.isRolling) {
            if (now - this.lastShotTime >= this.weapon.fireRate) {
                this._tryShoot(now);
            }
        }

        // 装填
        if ((GameInput.wasPressed('KeyR') || this.weapon.ammo === 0) && !this.isReloading) {
            if (this.weapon.ammo < this.weapon.magazineSize && this.weapon.reserveAmmo > 0) {
                this._startReload(now);
            }
        }
        if (this.isReloading && now - this.reloadStart >= this.weapon.reloadTime) {
            this._finishReload();
        }

        // 翻滚闪避
        if (GameInput.wasPressed('Space') && !this.isRolling) {
            this._startRoll();
        }
        if (this.isRolling) {
            this._updateRoll(dt, now);
        }

        // 更新子弹
        this._updateBullets(dt);

        // 更新粒子
        this._updateParticles(dt);

        // 更新枪口火焰
        this._updateMuzzleFlashes(dt);

        // 更新准星UI
        this._updateCrosshair();
    }

    _updateAimPoint() {
        // TPS视角：用屏幕中心（相机朝向）射线投射到地面/目标
        const cam = this.game.camera.threeCamera;
        this._raycaster.setFromCamera({ x: 0, y: 0 }, cam);  // 屏幕中心
        // 先尝试射线命中敌人，否则投射地面
        let aimTarget = null;
        const enemyMeshes = this.enemies.filter(e => e.alive).map(e => e.mesh);
        if (enemyMeshes.length > 0) {
            const hits = this._raycaster.intersectObjects(enemyMeshes, true);
            if (hits.length > 0) {
                aimTarget = hits[0].point;
            }
        }
        if (!aimTarget) {
            // 投射到玩家高度的水平面
            this._aimPlane.constant = -this.player.position.y - 1.0;
            const point = new THREE.Vector3();
            if (this._raycaster.ray.intersectPlane(this._aimPlane, point)) {
                aimTarget = point;
            } else {
                // 兜底：相机前方 20 米
                aimTarget = cam.position.clone().add(this._raycaster.ray.direction.clone().multiplyScalar(20));
            }
        }
        this.aimPoint.copy(aimTarget);
    }

    _tryShoot(now) {
        // 装填中、翻滚中禁止射击
        if (this.isReloading || this.isRolling) return;
        if (this.weapon.ammo <= 0) {
            // 空仓，自动装填
            if (this.weapon.reserveAmmo > 0) this._startReload(now);
            return;
        }

        this.weapon.ammo--;
        this.lastShotTime = now;

        // TPS射击：子弹从角色枪口出发，飞向屏幕中心瞄准点
        const origin = this.player.position.clone();
        origin.y += 1.2;  // 枪口高度
        // 略微往角色前方偏移，避免子弹被自身挡住
        const facing = new THREE.Vector3(Math.sin(this.player.rotation.y), 0, Math.cos(this.player.rotation.y));
        origin.add(facing.multiplyScalar(0.3));

        const target = this.aimPoint.clone();

        // 散布
        const spreadAmount = this.weapon.spread * (1 + this.accuracy * 8);
        target.x += (Math.random() - 0.5) * spreadAmount * 10;
        target.y += (Math.random() - 0.5) * spreadAmount * 10;
        target.z += (Math.random() - 0.5) * spreadAmount * 10;

        const dir = target.sub(origin).normalize();

        // 创建子弹
        this._spawnBullet(origin, dir, this.weapon.damage, true);

        // 枪口火焰
        this._spawnMuzzleFlash(origin);

        // 后坐力（准星扩散）
        this.accuracy = Math.min(1, this.accuracy + 0.3);

        if (this.onShoot) this.onShoot();
    }

    _startReload(now) {
        this.isReloading = true;
        this.reloadStart = now;
        this.game.hud.notify('装填中...', 1500);
    }

    _finishReload() {
        const need = this.weapon.magazineSize - this.weapon.ammo;
        const take = Math.min(need, this.weapon.reserveAmmo);
        this.weapon.ammo += take;
        this.weapon.reserveAmmo -= take;
        this.isReloading = false;
    }

    _startRoll() {
        this.isRolling = true;
        this.rollStart = performance.now() / 1000;

        // 翻滚方向：基于移动输入，否则向前
        const moveVec = GameInput.getMoveVector();
        const basis = this.game.camera.getMoveBasis();
        this.rollDirection.set(0, 0, 0);
        this.rollDirection.addScaledVector(basis.forward, -moveVec.z);
        this.rollDirection.addScaledVector(basis.right, moveVec.x);
        if (this.rollDirection.lengthSq() < 0.01) {
            // 没有输入，向前翻滚
            const forward = new THREE.Vector3(Math.sin(this.player.rotation.y), 0, Math.cos(this.player.rotation.y));
            this.rollDirection.copy(forward);
        }
        this.rollDirection.normalize();

        // 翻滚期间短暂无敌
        this._rollInvincible = true;
    }

    _updateRoll(dt, now) {
        const t = (now - this.rollStart) / this.rollDuration;
        if (t >= 1) {
            this.isRolling = false;
            this._rollInvincible = false;
            return;
        }
        // 翻滚速度（前快后慢）
        const speed = 12 * (1 - t * 0.5);
        const dx = this.rollDirection.x * speed * dt;
        const dz = this.rollDirection.z * speed * dt;

        let nx = this.player.position.x + dx;
        let nz = this.player.position.z + dz;
        const collided = this.terrain.collide(nx, nz, 0.4);
        this.player.position.x = collided.x;
        this.player.position.z = collided.z;
        this.player.position.y = this.terrain.getGroundHeight(collided.x, collided.z);

        // 翻滚动画（身体旋转）
        this.player.rotation.y = Math.atan2(this.rollDirection.x, this.rollDirection.z);
        const parts = this.player.userData.parts;
        if (parts) {
            parts.torso.rotation.x = Math.sin(t * Math.PI * 2) * 0.8;
        }
    }

    _spawnBullet(origin, dir, damage, fromPlayer) {
        // 子弹用细长圆柱表示
        const geo = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 4);
        const mat = new THREE.MeshBasicMaterial({
            color: fromPlayer ? 0xFFE080 : 0xFF6040,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(origin);
        // 朝向方向
        mesh.lookAt(origin.clone().add(dir));
        mesh.rotateX(Math.PI / 2);
        this.scene.add(mesh);

        this.bullets.push({
            mesh,
            dir: dir.clone(),
            speed: 80,
            life: 1.0,
            damage,
            fromPlayer,
            prevPos: origin.clone(),
        });
    }

    _updateBullets(dt) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.prevPos.copy(b.mesh.position);
            b.mesh.position.addScaledVector(b.dir, b.speed * dt);
            b.life -= dt;

            let hit = false;

            // 碰撞检测
            if (b.fromPlayer) {
                // 玩家子弹 vs 敌人
                for (const enemy of this.enemies) {
                    if (!enemy.alive) continue;
                    const d = b.mesh.position.distanceTo(enemy.mesh.position);
                    if (d < 0.6) {
                        this._damageEnemy(enemy, b.damage);
                        this._spawnHitEffect(b.mesh.position, 0xFF4020);
                        hit = true;
                        break;
                    }
                }
            } else {
                // 敌人子弹 vs 玩家
                if (!this._rollInvincible) {
                    const d = b.mesh.position.distanceTo(this.player.position.clone().add(new THREE.Vector3(0, 1, 0)));
                    if (d < 0.7) {
                        this._damagePlayer(b.damage);
                        this._spawnHitEffect(b.mesh.position, 0xFF2020);
                        hit = true;
                    }
                }
            }

            // 碰撞地形障碍
            if (!hit) {
                const groundY = this.terrain.getGroundHeight(b.mesh.position.x, b.mesh.position.z);
                if (b.mesh.position.y < groundY + 0.1) {
                    this._spawnHitEffect(b.mesh.position, 0xC9A876);
                    hit = true;
                }
            }

            // 超出范围或命中
            if (hit || b.life <= 0 ||
                Math.hypot(b.mesh.position.x, b.mesh.position.z) > 100) {
                this.scene.remove(b.mesh);
                this.bullets.splice(i, 1);
            }
        }
    }

    _damageEnemy(enemy, damage) {
        enemy.health -= damage;
        enemy.state = 'alert';  // 被打中立即警觉
        if (enemy.health <= 0) {
            enemy.alive = false;
            this._killEnemy(enemy);
        }
    }

    _damagePlayer(damage) {
        if (this._rollInvincible) return;
        this.game.playerState.health = Math.max(0, this.game.playerState.health - damage);
        this.game.hud.notify('受到伤害！', 800);
        // 屏幕红屏效果
        this._flashScreen();
        if (this.game.playerState.health <= 0) {
            this._playerDeath();
        }
    }

    _killEnemy(enemy) {
        // 死亡动画：倒地
        const parts = enemy.mesh.userData.parts;
        if (parts) {
            enemy.mesh.rotation.z = Math.PI / 2;
            enemy.mesh.position.y -= 0.3;
        }
        // 隐藏光柱
        if (enemy.marker) enemy.marker.visible = false;

        if (this.onEnemyKilled) this.onEnemyKilled(enemy);

        // 科尔 Boss 被击败
        if (enemy.isBoss || enemy === this.game.coleBoss) {
            if (this.onColeDefeated) this.onColeDefeated();
            return;  // 不触发全清，单独处理
        }

        // 检查是否全清
        const aliveCount = this.enemies.filter(e => e.alive).length;
        if (aliveCount === 0) {
            this.game.hud.notify('所有敌人已清除！', 3000);
            if (this.onAllCleared) this.onAllCleared();
        }
    }

    _playerDeath() {
        this.game.hud.notify('你倒下了...', 3000);
        setTimeout(() => {
            // 复活在镇子，扣钱
            this.game.playerState.health = 50;
            this.game.playerState.money = Math.max(0, this.game.playerState.money - 10);
            this.player.position.set(0, 0, 18);
            this.game.hud.notify('你在镇子醒来，损失了 $10', 3000);
            this.deactivate();
        }, 2000);
    }

    _spawnMuzzleFlash(pos) {
        const geo = new THREE.SphereGeometry(0.25, 6, 4);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xFFD060,
            transparent: true,
            opacity: 0.9,
        });
        const flash = new THREE.Mesh(geo, mat);
        flash.position.copy(pos);
        this.scene.add(flash);
        this.muzzleFlashes.push({ mesh: flash, life: 0.08 });
    }

    _spawnHitEffect(pos, color) {
        for (let i = 0; i < 6; i++) {
            const geo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
            const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
            const p = new THREE.Mesh(geo, mat);
            p.position.copy(pos);
            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                Math.random() * 3,
                (Math.random() - 0.5) * 4
            );
            this.scene.add(p);
            this.particles.push({ mesh: p, vel, life: 0.4 });
        }
    }

    _updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.addScaledVector(p.vel, dt);
            p.vel.y -= 8 * dt;  // 重力
            p.life -= dt;
            p.mesh.material.opacity = Math.max(0, p.life / 0.4 * 0.9);
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
        }
    }

    _updateMuzzleFlashes(dt) {
        for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
            const f = this.muzzleFlashes[i];
            f.life -= dt;
            f.mesh.material.opacity = Math.max(0, f.life / 0.08 * 0.9);
            f.mesh.scale.multiplyScalar(0.85);
            if (f.life <= 0) {
                this.scene.remove(f.mesh);
                this.muzzleFlashes.splice(i, 1);
            }
        }
    }

    _flashScreen() {
        const flash = document.createElement('div');
        flash.style.cssText = 'position:fixed;inset:0;background:rgba(161,75,58,0.4);z-index:150;pointer-events:none;animation:fadeIn 0.1s ease forwards;';
        document.body.appendChild(flash);
        setTimeout(() => {
            flash.style.transition = 'opacity 0.3s';
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 300);
        }, 100);
    }

    _updateCrosshair() {
        const crosshair = document.getElementById('crosshair');
        if (!crosshair) return;
        const spread = 8 + this.accuracy * 40;
        crosshair.style.setProperty('--spread', spread + 'px');
    }

    /** 获取战斗状态信息（供UI显示） */
    getCombatInfo() {
        const aliveEnemies = this.enemies.filter(e => e.alive).length;
        return {
            active: this.isActive,
            ammo: this.weapon.ammo,
            magazineSize: this.weapon.magazineSize,
            reserveAmmo: this.weapon.reserveAmmo,
            isReloading: this.isReloading,
            isAiming: this.isAiming,
            accuracy: this.accuracy,
            enemiesLeft: aliveEnemies,
            totalEnemies: this.enemies.length,
        };
    }
}

export default CombatSystem;
