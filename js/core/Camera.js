/**
 * Camera.js —— 越肩式第三人称相机（荒野大镖客式）
 * 透视相机跟随角色身后偏上，鼠标移动控制视角旋转。
 * 画风仍由低多边形材质保证（纪念碑谷风），此处只改视角。
 */
import * as THREE from 'three';
import { GameInput } from './Input.js';

class TpsCamera {
    constructor(canvas) {
        this.canvas = canvas;

        // 透视相机
        this.camera = new THREE.PerspectiveCamera(
            55,                       // FOV
            canvas.clientWidth / canvas.clientHeight,
            0.1, 1000
        );

        // 相机参数：相对主角的偏移（身后、抬高、越肩）
        this.distance = 5.5;          // 与主角距离
        this.height = 2.6;            // 抬高
        this.shoulderOffset = 0.9;    // 右肩偏移

        // 视角角度（鼠标控制）
        this.yaw = 0;                 // 水平旋转
        this.pitch = 0.18;            // 俯仰（正值=俯视）
        this.targetYaw = 0;
        this.targetPitch = 0.18;

        // 鼠标灵敏度
        this.sensitivity = 0.0022;

        // 指针锁定状态
        this.pointerLocked = false;

        // 平滑跟随
        this.currentPos = new THREE.Vector3(0, 5, 8);
        this.target = new THREE.Vector3(0, 0, 0);
        this.followLerp = 0.18;

        // 瞄准模式（右键瞄准时拉近）
        this.aiming = false;

        // 用于移动方向计算的临时向量
        this._forward = new THREE.Vector3();
        this._right = new THREE.Vector3();

        this._bindEvents();
        this._updatePosition();
    }

    _bindEvents() {
        // 点击画布锁定指针（游戏进行中才锁定）
        this.canvas.addEventListener('click', () => {
            if (this._gamePlaying && !this.pointerLocked) {
                this.canvas.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.pointerLocked = document.pointerLockElement === this.canvas;
        });

        // 鼠标移动控制视角（需指针锁定）
        document.addEventListener('mousemove', (e) => {
            if (!this.pointerLocked) return;
            this.targetYaw -= e.movementX * this.sensitivity;
            this.targetPitch -= e.movementY * this.sensitivity;
            // 限制俯仰范围
            this.targetPitch = Math.max(-0.5, Math.min(0.9, this.targetPitch));
        });
    }

    /** 由 Game 设置是否处于可玩状态（控制指针锁定） */
    setGamePlaying(v) { this._gamePlaying = v; }

    setTarget(x, y, z) {
        this.target.set(x, y, z);
    }

    setAiming(v) {
        this.aiming = v;
    }

    /** 每帧更新 */
    update(dt) {
        // 平滑插值角度
        this.yaw += (this.targetYaw - this.yaw) * 0.25;
        this.pitch += (this.targetPitch - this.pitch) * 0.25;

        // 瞄准时拉近
        const dist = this.aiming ? this.distance * 0.6 : this.distance;

        this._updatePosition(dist);
    }

    _updatePosition(dist = this.distance) {
        // 相机围绕目标旋转（球坐标）
        // yaw=0 时相机在角色正后方
        const cp = Math.cos(this.pitch);
        const offsetX = Math.sin(this.yaw) * cp * dist;
        const offsetZ = Math.cos(this.yaw) * cp * dist;
        const offsetY = Math.sin(this.pitch) * dist + this.height;

        // 越肩偏移（相机往右肩偏，在水平面）
        const shoulderX = Math.cos(this.yaw) * this.shoulderOffset;
        const shoulderZ = -Math.sin(this.yaw) * this.shoulderOffset;

        const desired = new THREE.Vector3(
            this.target.x + offsetX + shoulderX,
            this.target.y + offsetY,
            this.target.z + offsetZ + shoulderZ
        );

        // 平滑跟随
        this.currentPos.lerp(desired, this.followLerp);
        this.camera.position.copy(this.currentPos);

        // 看向目标（略高于角色脚部，对准胸部/头部）
        const lookAt = new THREE.Vector3(
            this.target.x + shoulderX * 0.3,
            this.target.y + 1.4,
            this.target.z + shoulderZ * 0.3
        );
        this.camera.lookAt(lookAt);
    }

    onResize() {
        this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
        this.camera.updateProjectionMatrix();
    }

    /**
     * 获取移动方向基底（用于 WASD 移动）
     * W = 相机 forward（水平投影），D = 相机 right
     */
    getMoveBasis() {
        // forward：相机朝向的水平投影
        this._forward.set(
            -Math.sin(this.yaw), 0, -Math.cos(this.yaw)
        ).normalize();
        // right：forward 顺时针旋转90度
        this._right.set(
            -Math.cos(this.yaw), 0, Math.sin(this.yaw)
        ).normalize();
        return { forward: this._forward, right: this._right };
    }

    /**
     * 获取相机水平朝向角度（用于角色面向）
     * 角色应面向相机 forward 方向，即 yaw 决定
     */
    getFacingAngle() {
        // 角色的 rotation.y = atan2(forward.x, forward.z)
        return Math.atan2(-Math.sin(this.yaw), -Math.cos(this.yaw));
    }

    /** 获取相机 forward 方向（用于射击瞄准） */
    getAimDirection() {
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        return dir;
    }

    /** 获取相机位置（用于子弹发射起点参考） */
    getPosition() {
        return this.camera.position.clone();
    }

    get threeCamera() { return this.camera; }
}

export default TpsCamera;
