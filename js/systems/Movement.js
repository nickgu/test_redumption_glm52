/**
 * Movement.js —— 角色移动系统（TPS越肩视角）
 * WASD 基于相机朝向移动，角色面向移动方向。
 * 鼠标控制相机旋转（指针锁定），角色跟随相机朝向。
 */
import * as THREE from 'three';
import { GameInput } from '../core/Input.js';

class MovementSystem {
    constructor(player, camera, terrain) {
        this.player = player;
        this.camera = camera;
        this.terrain = terrain;

        this.walkSpeed = 4.0;
        this.runSpeed = 7.5;
        this.rotationSpeed = 14;

        this.velocity = new THREE.Vector3();
        this.facingAngle = 0;
        this.isMoving = false;
        this.isRunning = false;

        this._animPhase = 0;
    }

    update(dt) {
        const move = GameInput.getMoveVector();

        const basis = this.camera.getMoveBasis();
        const worldDir = new THREE.Vector3();
        worldDir.addScaledVector(basis.forward, -move.z);   // W=forward
        worldDir.addScaledVector(basis.right, move.x);      // D=right

        const hasInput = move.magnitude > 0.01;
        this.isRunning = GameInput.isDown('ShiftLeft') || GameInput.isDown('ShiftRight');
        const speed = this.isRunning ? this.runSpeed : this.walkSpeed;

        if (hasInput) {
            worldDir.normalize();
            this.velocity.x = worldDir.x * speed;
            this.velocity.z = worldDir.z * speed;
            this.isMoving = true;
            // 角色面向移动方向
            this.facingAngle = Math.atan2(worldDir.x, worldDir.z);
        } else {
            this.velocity.x *= 0.8;
            this.velocity.z *= 0.8;
            this.isMoving = Math.hypot(this.velocity.x, this.velocity.z) > 0.1;
            // 静止时面向相机朝向
            if (!this.isMoving) {
                this.facingAngle = this.camera.getFacingAngle();
            }
        }

        // 应用位移
        let newX = this.player.position.x + this.velocity.x * dt;
        let newZ = this.player.position.z + this.velocity.z * dt;

        const collided = this.terrain.collide(newX, newZ, 0.4);
        newX = collided.x;
        newZ = collided.z;

        this.player.position.x = newX;
        this.player.position.z = newZ;

        const groundY = this.terrain.getGroundHeight(newX, newZ);
        this.player.position.y = groundY;

        // 平滑转向
        let angleDiff = this.facingAngle - this.player.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.player.rotation.y += angleDiff * Math.min(1, this.rotationSpeed * dt);

        this._animate(dt);
    }

    _animate(dt) {
        const parts = this.player.userData.parts;
        if (!parts) return;

        if (this.isMoving) {
            const freq = this.isRunning ? 12 : 7;
            this._animPhase += dt * freq;
            const swing = Math.sin(this._animPhase);
            const swing2 = Math.sin(this._animPhase + Math.PI);

            parts.leftLeg.rotation.x = swing * 0.5;
            parts.rightLeg.rotation.x = swing2 * 0.5;
            parts.leftBoot.rotation.x = swing * 0.5;
            parts.rightBoot.rotation.x = swing2 * 0.5;
            parts.leftArm.rotation.x = swing2 * 0.4;
            parts.rightArm.rotation.x = swing * 0.4;
            parts.torso.position.y = 1.1 + Math.abs(swing) * 0.04;
            parts.head.position.y = 1.85 + Math.abs(swing) * 0.04;
            parts.hatBrim.position.y = 2.05 + Math.abs(swing) * 0.04;
            parts.hatTop.position.y = 2.18 + Math.abs(swing) * 0.04;
        } else {
            parts.leftLeg.rotation.x *= 0.8;
            parts.rightLeg.rotation.x *= 0.8;
            parts.leftBoot.rotation.x *= 0.8;
            parts.rightBoot.rotation.x *= 0.8;
            parts.leftArm.rotation.x *= 0.8;
            parts.rightArm.rotation.x *= 0.8;
            parts.torso.position.y = 1.1;
            parts.head.position.y = 1.85;
            parts.hatBrim.position.y = 2.05;
            parts.hatTop.position.y = 2.18;
        }
    }
}

export default MovementSystem;
