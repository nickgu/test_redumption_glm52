/**
 * Camera.js —— 等距斜视相机（纪念碑谷式）
 * 使用 OrthographicCamera 正交投影，相机俯视斜45度。
 * 支持绕目标旋转（Q/E），平滑跟随目标。
 */
import * as THREE from 'three';
import { GameInput } from './Input.js';

class IsoCamera {
    constructor(canvas) {
        this.canvas = canvas;
        this.aspect = canvas.clientWidth / canvas.clientHeight;

        this.zoom = 38;
        this.targetZoom = 38;

        this.azimuth = Math.PI / 4;
        this.targetAzimuth = this.azimuth;
        this.elevation = Math.PI / 3.2;

        this.target = new THREE.Vector3(0, 0, 0);
        this.currentPos = new THREE.Vector3(0, 0, 0);
        this.followLerp = 0.12;

        this.camera = new THREE.OrthographicCamera(
            -this.zoom * this.aspect, this.zoom * this.aspect,
            this.zoom, -this.zoom,
            0.1, 1000
        );
        this.camera.position.set(50, 50, 50);
        this.camera.lookAt(0, 0, 0);

        this._updatePosition();
    }

    setTarget(x, y, z) {
        this.target.set(x, y, z);
    }

    rotate(delta) {
        this.targetAzimuth += delta;
    }

    zoomBy(delta) {
        this.targetZoom = Math.max(22, Math.min(80, this.targetZoom + delta));
    }

    update(dt) {
        const rotSpeed = 2.5 * dt;
        if (GameInput.isDown('KeyQ')) this.rotate(rotSpeed);
        if (GameInput.isDown('KeyE')) this.rotate(-rotSpeed);

        this.azimuth += (this.targetAzimuth - this.azimuth) * 0.15;
        this.zoom += (this.targetZoom - this.zoom) * 0.1;

        this.currentPos.lerp(this.target, this.followLerp);

        this._updatePosition();
    }

    _updatePosition() {
        const dist = 80;
        const x = this.currentPos.x + dist * Math.cos(this.elevation) * Math.cos(this.azimuth);
        const z = this.currentPos.z + dist * Math.cos(this.elevation) * Math.sin(this.azimuth);
        const y = this.currentPos.y + dist * Math.sin(this.elevation);

        this.camera.position.set(x, y, z);
        this.camera.lookAt(this.currentPos);

        this.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
        this.camera.left = -this.zoom * this.aspect;
        this.camera.right = this.zoom * this.aspect;
        this.camera.top = this.zoom;
        this.camera.bottom = -this.zoom;
        this.camera.updateProjectionMatrix();
    }

    onResize() {
        this._updatePosition();
    }

    /**
     * 将屏幕方向转换为世界方向基底。
     * 屏幕上，屏幕右对应世界 right。
     */
    getMoveBasis() {
        const forward = new THREE.Vector3(
            -Math.cos(this.azimuth), 0, -Math.sin(this.azimuth)
        ).normalize();
        const right = new THREE.Vector3(
            Math.sin(this.azimuth), 0, -Math.cos(this.azimuth)
        ).normalize();
        return { forward, right };
    }

    get threeCamera() { return this.camera; }
}

export default IsoCamera;
