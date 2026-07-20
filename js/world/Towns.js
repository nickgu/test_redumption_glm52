/**
 * Towns.js —— 小镇布局
 * 在沙漠中央放置黑水镇：酒馆、警长办公室、商店、铁匠铺、杂项装饰。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class Town {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.factory = AssetFactory;

        this.buildings = [];
        this.interactZones = [];   // 互动区域 { x, z, radius, type, data }
        this.center = { x: 0, z: 0 };

        this._build();
    }

    _build() {
        // 镇中心压平区域的地面已由 Terrain 处理（中心15米内压平）

        // 1. 酒馆（西北）
        this._placeBuilding('saloon', -8, -8, 0, {
            name: '黑水酒馆',
            width: 6, depth: 7, height: 3.5,
            sign: 'SALOON',
        });

        // 2. 警长办公室（东北）
        this._placeBuilding('sheriff_office', 9, -7, -Math.PI / 2, {
            name: '警长办公室',
            width: 5, depth: 6, height: 3,
            sign: 'SHERIFF',
        });

        // 3. 商店（西南）
        this._placeBuilding('shop', -10, 4, Math.PI / 6, {
            name: '萨拉杂货铺',
            width: 5, depth: 5, height: 3,
            sign: 'STORE',
        });

        // 4. 铁匠铺（东南）
        this._placeBuilding('blacksmith', 8, 6, -Math.PI / 4, {
            name: '老杰克铁匠铺',
            width: 5, depth: 6, height: 2.8,
            sign: 'BLACKSMITH',
        });

        // 5. 中央水塔
        this._buildWaterTower(0, 0);

        // 6. 道路（连接建筑的土路）
        this._buildRoads();

        // 7. 杂项：木箱、桶、围栏、招牌
        this._scatterProps();

        // 8. 镇外坟场（东南角，渲染氛围）
        this._buildGraveyard(20, 15);

        // 9. 镇外废弃马车（西北，剧情氛围）
        this._buildAbandonedWagon(-18, -12);
    }

    _placeBuilding(type, x, z, rotation, opts = {}) {
        const w = opts.width || 5;
        const d = opts.depth || 5;
        const h = opts.height || 3;
        const building = this.factory.createBuilding(type, w, d, h);
        const groundY = this.terrain.getGroundHeight(x, z);
        building.position.set(x, groundY, z);
        building.rotation.y = rotation;
        building.userData = { type, name: opts.name, isBuilding: true };
        this.scene.add(building);
        this.buildings.push(building);

        // 互动区域（门的位置）
        const doorOffset = d / 2 + 1.2;
        const doorX = x + Math.sin(rotation) * doorOffset;
        const doorZ = z + Math.cos(rotation) * doorOffset;
        this.interactZones.push({
            x: doorX, z: doorZ, radius: 2.5,
            type: 'building', buildingType: type, name: opts.name
        });

        // 招牌
        if (opts.sign) {
            this._addSign(opts.sign, x, z, rotation, d);
        }

        return building;
    }

    _addSign(text, x, z, rotation, depth) {
        const signGeo = new THREE.BoxGeometry(2, 0.5, 0.08);
        const signMat = new THREE.MeshLambertMaterial({ color: 0x5C3A21, flatShading: true });
        const sign = new THREE.Mesh(signGeo, signMat);
        sign.castShadow = true;
        const signX = x + Math.sin(rotation) * (depth / 2 + 0.5);
        const signZ = z + Math.cos(rotation) * (depth / 2 + 0.5);
        const groundY = this.terrain.getGroundHeight(signX, signZ);
        sign.position.set(signX, groundY + 3.8, signZ);
        sign.rotation.y = rotation;
        this.scene.add(sign);

        // 文字（用 canvas 纹理）
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#F4E8D0';
        ctx.font = 'bold 40px Georgia';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 128, 32);
        const tex = new THREE.CanvasTexture(canvas);
        const textMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
        const textGeo = new THREE.PlaneGeometry(1.8, 0.45);
        const textMesh = new THREE.Mesh(textGeo, textMat);
        textMesh.position.set(signX, groundY + 3.8, signZ + 0.05);
        textMesh.rotation.y = rotation;
        this.scene.add(textMesh);
    }

    _buildWaterTower(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);

        // 四根支柱
        const postMat = this.factory._mat(this.factory.palette.woodDark);
        for (const [sx, sz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
            const postGeo = new THREE.BoxGeometry(0.15, 3, 0.15);
            const post = new THREE.Mesh(postGeo, postMat);
            post.position.set(sx, 1.5, sz);
            post.castShadow = true;
            group.add(post);
        }
        // 水箱
        const tankGeo = new THREE.CylinderGeometry(1.3, 1.3, 1.5, 8);
        const tankMat = this.factory._mat(this.factory.palette.leatherLight);
        const tank = new THREE.Mesh(tankGeo, tankMat);
        tank.position.y = 3.8;
        tank.castShadow = true;
        tank.receiveShadow = true;
        group.add(tank);

        // 顶盖
        const topGeo = new THREE.ConeGeometry(1.4, 0.6, 8);
        const top = new THREE.Mesh(topGeo, this.factory._mat(this.factory.palette.rust));
        top.position.y = 4.85;
        top.castShadow = true;
        group.add(top);

        group.position.set(x, groundY, z);
        this.scene.add(group);
    }

    _buildRoads() {
        // 简单的土路：用扁平的棕色平面连接建筑
        const roadMat = new THREE.MeshLambertMaterial({
            color: 0xB89968,
            flatShading: true,
        });
        const roadPoints = [
            // 酒馆到中心
            { from: [-8, -8], to: [0, 0] },
            // 警长到中心
            { from: [9, -7], to: [0, 0] },
            // 商店到中心
            { from: [-10, 4], to: [0, 0] },
            // 铁匠到中心
            { from: [8, 6], to: [0, 0] },
        ];
        for (const r of roadPoints) {
            const dx = r.to[0] - r.from[0];
            const dz = r.to[1] - r.from[1];
            const len = Math.hypot(dx, dz);
            const angle = Math.atan2(dx, dz);
            const geo = new THREE.PlaneGeometry(2.2, len);
            const road = new THREE.Mesh(geo, roadMat);
            road.rotation.x = -Math.PI / 2;
            road.rotation.z = -angle;
            const mx = (r.from[0] + r.to[0]) / 2;
            const mz = (r.from[1] + r.to[1]) / 2;
            road.position.set(mx, this.terrain.getGroundHeight(mx, mz) + 0.05, mz);
            road.receiveShadow = true;
            this.scene.add(road);
        }
    }

    _scatterProps() {
        // 木箱、桶散落在建筑周围
        const props = [
            { type: 'crate', x: -5, z: -7 },
            { type: 'crate', x: -5.5, z: -6.5 },
            { type: 'barrel', x: 5, z: -8 },
            { type: 'barrel', x: 5.5, z: -8.5 },
            { type: 'crate', x: -11, z: 6 },
            { type: 'barrel', x: 6, z: 8 },
            { type: 'crate', x: -3, z: 3 },
        ];
        for (const p of props) {
            let obj;
            if (p.type === 'crate') obj = this.factory.createCrate(0.6);
            else obj = this.factory.createBarrel();
            const y = this.terrain.getGroundHeight(p.x, p.z);
            obj.position.set(p.x, y, p.z);
            obj.rotation.y = Math.random() * Math.PI;
            this.scene.add(obj);
        }

        // 沿主路放几段围栏
        for (const [fx, fz, rot] of [[-3, -2, 0], [3, -2, 0], [-3, 3, 0], [3, 3, 0]]) {
            const fence = this.factory.createFenceSegment(2);
            fence.position.set(fx, this.terrain.getGroundHeight(fx, fz), fz);
            fence.rotation.y = rot;
            this.scene.add(fence);
        }
    }

    _buildGraveyard(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const r = 1.5 + Math.random();
            const gx = x + Math.cos(angle) * r;
            const gz = z + Math.sin(angle) * r;
            // 墓碑：十字木牌
            const crossV = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.8, 0.1),
                this.factory._mat(this.factory.palette.woodDark)
            );
            crossV.position.set(gx, groundY + 0.4, gz);
            crossV.castShadow = true;
            this.scene.add(crossV);
            const crossH = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.1, 0.1),
                this.factory._mat(this.factory.palette.woodDark)
            );
            crossH.position.set(gx, groundY + 0.6, gz);
            crossH.castShadow = true;
            this.scene.add(crossH);
        }
    }

    _buildAbandonedWagon(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const group = new THREE.Group();
        // 车厢
        const bodyGeo = new THREE.BoxGeometry(2, 0.8, 1.2);
        const body = new THREE.Mesh(bodyGeo, this.factory._mat(this.factory.palette.woodDark));
        body.position.y = 0.9;
        body.castShadow = true;
        group.add(body);
        // 轮子
        for (const [wx, wz] of [[-0.8, 0.6], [0.8, 0.6], [-0.8, -0.6], [0.8, -0.6]]) {
            const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 8);
            const wheel = new THREE.Mesh(wheelGeo, this.factory._mat(this.factory.palette.leather));
            wheel.position.set(wx, 0.4, wz);
            wheel.rotation.x = Math.PI / 2;
            wheel.castShadow = true;
            group.add(wheel);
        }
        // 倾斜放置，营造废弃感
        group.position.set(x, groundY, z);
        group.rotation.set(0.05, 0.7, 0.12);
        this.scene.add(group);
    }

    /** 检查玩家是否在某建筑互动区 */
    checkInteraction(x, z) {
        for (const zone of this.interactZones) {
            const d = Math.hypot(x - zone.x, z - zone.z);
            if (d < zone.radius) return zone;
        }
        return null;
    }
}

export default Town;
