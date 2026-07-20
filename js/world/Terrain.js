/**
 * Terrain.js —— 程序化沙漠地形 + 植被散布
 * 纪念碑谷风格：低多边形起伏、柔和色块。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class Terrain {
    constructor(scene) {
        this.scene = scene;
        this.factory = AssetFactory;

        this.size = 200;
        this.segments = 80;
        this.maxHeight = 2.5;

        this.terrainMesh = null;
        this.decorations = [];
        this.obstacles = [];

        this._heightNoise = this._buildNoiseField();

        this._build();
    }

    _buildNoiseField() {
        const field = (x, z) => {
            const n1 = Math.sin(x * 0.08) * Math.cos(z * 0.07) * 0.6;
            const n2 = Math.sin(x * 0.15 + 1.3) * Math.cos(z * 0.13 + 2.1) * 0.3;
            const n3 = Math.sin(x * 0.3) * Math.cos(z * 0.35) * 0.1;
            return (n1 + n2 + n3);
        };
        return field;
    }

    getHeightAt(x, z) {
        const n = this._heightNoise(x, z);
        const distFromCenter = Math.hypot(x, z);
        const flatten = Math.max(0, Math.min(1, (distFromCenter - 15) / 30));
        return n * this.maxHeight * flatten;
    }

    _build() {
        const geo = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments);
        geo.rotateX(-Math.PI / 2);

        const pos = geo.attributes.position;
        const colors = [];
        // 多层沙色：高处亮金、中处沙金、低处暗沙、洼地微绿（稀疏草地）
        const highColor = new THREE.Color(0xEFD4A8);
        const baseColor = new THREE.Color(0xE0BE8C);
        const lowColor = new THREE.Color(0xC0986A);
        const patchColor = new THREE.Color(0xB89860);   // 沙地斑块
        const greenTint = new THREE.Color(0x9AA868);     // 洼地微绿

        // 用稳定噪声生成斑块（避免每帧随机闪烁，这里只在构建时一次）
        const patchNoise = (x, z) => Math.sin(x * 0.4) * Math.cos(z * 0.35) + Math.sin(x * 0.7 + z * 0.5);

        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const y = this.getHeightAt(x, z);
            pos.setY(i, y);

            // 按高度分层着色
            const t = (y + this.maxHeight) / (this.maxHeight * 2);
            let c;
            if (t > 0.6) {
                c = baseColor.clone().lerp(highColor, (t - 0.6) / 0.4);
            } else if (t > 0.35) {
                c = baseColor.clone();
            } else {
                c = baseColor.clone().lerp(lowColor, (0.35 - t) / 0.35);
            }

            // 沙地斑块纹理
            const pn = patchNoise(x, z);
            if (pn > 0.7) c.lerp(patchColor, 0.18);
            else if (pn < -0.7) c.lerp(patchColor, 0.1);

            // 低洼处微微泛绿（模拟稀疏草地）
            if (t < 0.3 && pn < -0.3) c.lerp(greenTint, 0.15);

            colors.push(c.r, c.g, c.b);
        }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geo.computeVertexNormals();

        const mat = new THREE.MeshLambertMaterial({
            vertexColors: true,
            flatShading: true,
        });
        this.terrainMesh = new THREE.Mesh(geo, mat);
        this.terrainMesh.receiveShadow = true;
        this.terrainMesh.name = 'terrain';
        this.scene.add(this.terrainMesh);

        this._scatterSandDunes();
        this._scatterVegetation();
        this._buildDistantMountains();
        this._buildBoundary();
    }

    _scatterSandDunes() {
        const duneMat = new THREE.MeshLambertMaterial({
            color: 0xD4B888,
            flatShading: true,
        });
        for (let i = 0; i < 25; i++) {
            const r = 1.5 + Math.random() * 3;
            const geo = new THREE.SphereGeometry(r, 5, 3);
            const dune = new THREE.Mesh(geo, duneMat);
            dune.scale.y = 0.3;
            const angle = Math.random() * Math.PI * 2;
            const dist = 25 + Math.random() * 60;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            dune.position.set(x, this.getHeightAt(x, z) - 0.2, z);
            dune.rotation.y = Math.random() * Math.PI;
            dune.receiveShadow = true;
            dune.castShadow = true;
            this.scene.add(dune);
            this.decorations.push(dune);
        }
    }

    _scatterVegetation() {
        for (let i = 0; i < 40; i++) {
            const pos = this._randomPosition(15, 90);
            if (!pos) continue;
            const h = 1.2 + Math.random() * 1.2;
            const cactus = this.factory.createCactus(h);
            cactus.position.set(pos.x, pos.y, pos.z);
            cactus.rotation.y = Math.random() * Math.PI * 2;
            this.scene.add(cactus);
            this.decorations.push(cactus);
            this.obstacles.push({ x: pos.x, z: pos.z, radius: 0.4 });
        }

        for (let i = 0; i < 18; i++) {
            const pos = this._randomPosition(18, 85);
            if (!pos) continue;
            const h = 1.8 + Math.random() * 1.2;
            const tree = this.factory.createDeadTree(h);
            tree.position.set(pos.x, pos.y, pos.z);
            tree.rotation.y = Math.random() * Math.PI * 2;
            this.scene.add(tree);
            this.decorations.push(tree);
            this.obstacles.push({ x: pos.x, z: pos.z, radius: 0.3 });
        }

        for (let i = 0; i < 35; i++) {
            const pos = this._randomPosition(12, 95);
            if (!pos) continue;
            const s = 0.4 + Math.random() * 1.2;
            const rock = this.factory.createRock(s);
            rock.position.set(pos.x, pos.y + s * 0.2, pos.z);
            this.scene.add(rock);
            this.decorations.push(rock);
            this.obstacles.push({ x: pos.x, z: pos.z, radius: s * 0.6 });
        }

        for (let i = 0; i < 30; i++) {
            const pos = this._randomPosition(10, 90);
            if (!pos) continue;
            const bush = this.factory.createBush();
            bush.position.set(pos.x, pos.y, pos.z);
            this.scene.add(bush);
            this.decorations.push(bush);
        }
    }

    _randomPosition(minDist, maxDist) {
        const angle = Math.random() * Math.PI * 2;
        const dist = minDist + Math.random() * (maxDist - minDist);
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        return { x, y: this.getHeightAt(x, z), z };
    }

    _buildDistantMountains() {
        // 远景山脉：顶亮底暗渐变，营造空气透视
        const mountainColors = [0x8B6A4F, 0x6B5040, 0x5C4438];
        const mountainCount = 14;
        for (let i = 0; i < mountainCount; i++) {
            const angle = (i / mountainCount) * Math.PI * 2 + Math.random() * 0.3;
            const dist = 125 + Math.random() * 45;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            const w = 18 + Math.random() * 14;
            const h = 14 + Math.random() * 12;

            const geo = new THREE.ConeGeometry(w, h, 4);
            // 顶底色差：用顶点色让山顶偏亮（受光多）
            const pos = geo.attributes.position;
            const colors = [];
            const topC = new THREE.Color(mountainColors[i % 3]).lerp(new THREE.Color(0xC9A88A), 0.35);
            const botC = new THREE.Color(mountainColors[i % 3]);
            for (let j = 0; j < pos.count; j++) {
                const yNorm = (pos.getY(j) + h / 2) / h;
                const c = botC.clone().lerp(topC, yNorm);
                colors.push(c.r, c.g, c.b);
            }
            geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            const mat = new THREE.MeshLambertMaterial({
                vertexColors: true,
                flatShading: true,
            });
            const mountain = new THREE.Mesh(geo, mat);
            mountain.position.set(x, h / 2 - 1, z);
            mountain.rotation.y = Math.random() * Math.PI;
            this.scene.add(mountain);
        }

        // 台地（扁平方顶山，纪念碑谷标志元素）
        for (let i = 0; i < 6; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 105 + Math.random() * 35;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            const w = 8 + Math.random() * 7;
            const h = 4 + Math.random() * 4;
            const geo = new THREE.BoxGeometry(w, h, w);
            const mat = new THREE.MeshLambertMaterial({
                color: 0xA88A6A,
                flatShading: true,
            });
            const mesa = new THREE.Mesh(geo, mat);
            mesa.position.set(x, h / 2, z);
            this.scene.add(mesa);
            // 台地顶部小帽（更亮的平顶）
            const capGeo = new THREE.BoxGeometry(w * 1.05, 0.4, w * 1.05);
            const cap = new THREE.Mesh(capGeo, new THREE.MeshLambertMaterial({ color: 0xC4A888, flatShading: true }));
            cap.position.set(x, h + 0.2, z);
            this.scene.add(cap);
        }
    }

    _buildBoundary() {
        const fenceRadius = 95;
        const segCount = 40;
        for (let i = 0; i < segCount; i++) {
            const angle = (i / segCount) * Math.PI * 2;
            const x = Math.cos(angle) * fenceRadius;
            const z = Math.sin(angle) * fenceRadius;
            const fence = this.factory.createFenceSegment(2);
            fence.position.set(x, this.getHeightAt(x, z), z);
            fence.rotation.y = -angle + Math.PI / 2;
            this.scene.add(fence);
            this.decorations.push(fence);
        }
    }

    collide(x, z, radius = 0.4) {
        for (const ob of this.obstacles) {
            const dx = x - ob.x;
            const dz = z - ob.z;
            const d = Math.hypot(dx, dz);
            const minD = ob.radius + radius;
            if (d < minD && d > 0.001) {
                const push = (minD - d);
                x += (dx / d) * push;
                z += (dz / d) * push;
            }
        }
        const distFromCenter = Math.hypot(x, z);
        if (distFromCenter > 93) {
            const scale = 93 / distFromCenter;
            x *= scale;
            z *= scale;
        }
        return { x, z };
    }

    getGroundHeight(x, z) {
        return this.getHeightAt(x, z);
    }
}

export default Terrain;
