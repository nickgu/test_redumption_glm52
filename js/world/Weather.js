/**
 * Weather.js —— 昼夜循环与天色
 * 模拟一天的流逝，改变太阳方向、颜色、天空背景。
 */
import * as THREE from 'three';

class WeatherSystem {
    constructor(scene, sun, ambient, hemi) {
        this.scene = scene;
        this.sun = sun;
        this.ambient = ambient;
        this.hemi = hemi;

        this.dayLength = 480;
        this.timeOfDay = 0.25;

        this.skyKeyframes = [
            { t: 0.0,  top: 0x1a1a2e, bottom: 0x2d2438, sun: 0x4a4860, intensity: 0.15, amb: 0.2 },
            { t: 0.20, top: 0x3B4A6B, bottom: 0xD9844F, sun: 0xE8A070, intensity: 0.6,  amb: 0.4 },
            { t: 0.30, top: 0x8AB4D4, bottom: 0xF4D8B0, sun: 0xFFF0D0, intensity: 1.1,  amb: 0.6 },
            { t: 0.50, top: 0x9EC8E0, bottom: 0xE8C89A, sun: 0xFFFFFF, intensity: 1.3,  amb: 0.7 },
            { t: 0.70, top: 0xB89060, bottom: 0xD9844F, sun: 0xFF9050, intensity: 1.0,  amb: 0.55 },
            { t: 0.80, top: 0x4A3A5A, bottom: 0xA14B3A, sun: 0xC04030, intensity: 0.5,  amb: 0.35 },
            { t: 0.90, top: 0x1a1a2e, bottom: 0x2d2438, sun: 0x4a4860, intensity: 0.2,  amb: 0.25 },
            { t: 1.0,  top: 0x1a1a2e, bottom: 0x2d2438, sun: 0x4a4860, intensity: 0.15, amb: 0.2 },
        ];
    }

    update(dt) {
        this.timeOfDay = (this.timeOfDay + dt / this.dayLength) % 1.0;
        const sky = this._interpolateSky(this.timeOfDay);

        // 背景：地平线色，雾色用天顶与地平线混合（空气透视更自然）
        this.scene.background = new THREE.Color(sky.bottom);
        const fogColor = new THREE.Color(sky.top).lerp(new THREE.Color(sky.bottom), 0.55).getHex();
        this.scene.fog = new THREE.FogExp2(fogColor, 0.0085);

        const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
        const sunHeight = Math.sin(sunAngle);
        const sunX = Math.cos(sunAngle) * 60;
        const sunY = Math.max(-20, sunHeight * 80);
        const sunZ = 30;
        this.sun.position.set(sunX, sunY, sunZ);
        this.sun.color.setHex(sky.sun);
        this.sun.intensity = Math.max(0.05, sky.intensity);

        this.ambient.intensity = sky.amb;

        this.hemi.color.setHex(sky.top);
        this.hemi.groundColor.setHex(sky.bottom);
        this.hemi.intensity = sky.amb * 0.8;

        return this._timeLabel();
    }

    _interpolateSky(t) {
        let k1 = this.skyKeyframes[0], k2 = this.skyKeyframes[1];
        for (let i = 0; i < this.skyKeyframes.length - 1; i++) {
            if (t >= this.skyKeyframes[i].t && t <= this.skyKeyframes[i + 1].t) {
                k1 = this.skyKeyframes[i];
                k2 = this.skyKeyframes[i + 1];
                break;
            }
        }
        const localT = (t - k1.t) / (k2.t - k1.t);

        const lerpColor = (a, b) => {
            const ca = new THREE.Color(a);
            const cb = new THREE.Color(b);
            return ca.lerp(cb, localT).getHex();
        };

        return {
            top: lerpColor(k1.top, k2.top),
            bottom: lerpColor(k1.bottom, k2.bottom),
            sun: lerpColor(k1.sun, k2.sun),
            intensity: k1.intensity + (k2.intensity - k1.intensity) * localT,
            amb: k1.amb + (k2.amb - k1.amb) * localT,
        };
    }

    _timeLabel() {
        const t = this.timeOfDay;
        if (t < 0.08 || t > 0.92) return '深夜';
        if (t < 0.18) return '黎明前';
        if (t < 0.28) return '黎明';
        if (t < 0.4) return '清晨';
        if (t < 0.55) return '正午';
        if (t < 0.7) return '午后';
        if (t < 0.78) return '黄昏';
        if (t < 0.88) return '日落';
        return '夜晚';
    }

    setTime(t) { this.timeOfDay = t % 1.0; }
    getTime() { return this.timeOfDay; }
}

export default WeatherSystem;
