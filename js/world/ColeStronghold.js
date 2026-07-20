/**
 * ColeStronghold.js —— 科尔据点（峡谷要塞）
 * 位于东北方。包含城墙、瞭望塔、主楼、密道入口。
 * 第四章场景，最终决战之地。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class ColeStronghold {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.factory = AssetFactory;
        this.center = { x: 55, z: 50 };  // 东北方
        this.enemyPositions = [];

        this._build();
    }

    _build() {
        const cx = this.center.x;
        const cz = this.center.z;

        // 1. 城墙（四面）
        this._buildWalls(cx, cz);

        // 2. 瞭望塔（四角）
        this._buildTower(cx - 10, cz - 10);
        this._buildTower(cx + 10, cz - 10);
        this._buildTower(cx - 10, cz + 10);
        this._buildTower(cx + 10, cz + 10);

        // 3. 主楼（科尔所在）
        this._buildKeep(cx, cz);

        // 4. 营地帐篷
        this._buildTent(cx - 5, cz - 4);
        this._buildTent(cx + 5, cz - 4);
        this._buildTent(cx - 6, cz + 4);

        // 5. 篝火
        this._buildCampfire(cx, cz);

        // 6. 密道入口（南方，从牧场主拿的地图用的）
        this._buildSecretPassage(cx, cz + 14);

        // 7. 敌人位置（据点守卫 + 科尔）
        this.enemyPositions = [
            { x: cx - 5, z: cz - 6, health: 80, patrolRadius: 4 },
            { x: cx + 5, z: cz - 6, health: 80, patrolRadius: 4 },
            { x: cx - 6, z: cz + 4, health: 90, patrolRadius: 5 },
            { x: cx + 6, z: cz + 5, health: 90, patrolRadius: 5 },
            { x: cx - 8, z: cz, health: 100, patrolRadius: 6 },
            { x: cx + 8, z: cz - 2, health: 100, patrolRadius: 6 },
            { x: cx, z: cz - 8, health: 110, patrolRadius: 5 },
        ];
        // 科尔（Boss，最后出现）
        this.colePosition = { x: cx, z: cz, health: 200, isBoss: true };

        // 8. 周围岩石峭壁
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const r = 20 + Math.random() * 4;
            const x = cx + Math.cos(angle) * r;
            const z = cz + Math.sin(angle) * r;
            const rock = this.factory.createRock(2 + Math.random() * 1.5);
            rock.position.set(x, this.terrain.getGroundHeight(x, z) + 1, z);
            this.scene.add(rock);
        }
    }

    _buildWalls(cx, cz) {
        const wallMat = this.factory._mat(0x6B5A48);
        const wallH = 3.5;
        const wallLen = 20;
        const groundY = this.terrain.getGroundHeight(cx, cz);

        // 四面墙
        const walls = [
            { x: cx, z: cz - 10, rot: 0, len: wallLen },
            { x: cx, z: cz + 10, rot: 0, len: wallLen },
            { x: cx - 10, z: cz, rot: Math.PI / 2, len: wallLen },
            { x: cx + 10, z: cz, rot: Math.PI / 2, len: wallLen },
        ];
        for (const w of walls) {
            const geo = new THREE.BoxGeometry(w.len, wallH, 0.6);
            const wall = new THREE.Mesh(geo, wallMat);
            wall.position.set(w.x, groundY + wallH / 2, w.z);
            wall.rotation.y = w.rot;
            wall.castShadow = true;
            wall.receiveShadow = true;
            this.scene.add(wall);
            // 城垛（顶部锯齿）
            for (let i = -w.len / 2 + 0.5; i < w.len / 2; i += 2) {
                const merlonGeo = new THREE.BoxGeometry(0.8, 0.5, 0.7);
                const merlon = new THREE.Mesh(merlonGeo, wallMat);
                const lx = w.rot === 0 ? i : 0;
                const lz = w.rot === 0 ? 0 : i;
                merlon.position.set(w.x + lx, groundY + wallH + 0.25, w.z + lz);
                merlon.rotation.y = w.rot;
                merlon.castShadow = true;
                this.scene.add(merlon);
            }
        }
        // 大门（南墙开口）
        const gateGeo = new THREE.BoxGeometry(3, 2.8, 0.4);
        const gate = new THREE.Mesh(gateGeo, this.factory._mat(this.factory.palette.woodDark));
        gate.position.set(cx, groundY + 1.4, cz + 10);
        this.scene.add(gate);
    }

    _buildTower(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const group = new THREE.Group();
        // 塔身
        const towerGeo = new THREE.CylinderGeometry(1.2, 1.4, 6, 6);
        const tower = new THREE.Mesh(towerGeo, this.factory._mat(0x7A6850));
        tower.position.y = 3;
        tower.castShadow = true;
        group.add(tower);
        // 塔顶
        const topGeo = new THREE.ConeGeometry(1.5, 1.5, 6);
        const top = new THREE.Mesh(topGeo, this.factory._mat(0x5C3A21));
        top.position.y = 6.75;
        top.castShadow = true;
        group.add(top);
        group.position.set(x, groundY, z);
        this.scene.add(group);
    }

    _buildKeep(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const group = new THREE.Group();
        // 主楼（高大）
        const bodyGeo = new THREE.BoxGeometry(7, 7, 7);
        const body = new THREE.Mesh(bodyGeo, this.factory._mat(0x5C4A38));
        body.position.y = 3.5;
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);
        // 顶层
        const topGeo = new THREE.BoxGeometry(5, 3, 5);
        const top = new THREE.Mesh(topGeo, this.factory._mat(0x4A3A2A));
        top.position.y = 8.5;
        top.castShadow = true;
        group.add(top);
        // 屋顶
        const roofGeo = new THREE.ConeGeometry(4, 2, 4);
        const roof = new THREE.Mesh(roofGeo, this.factory._mat(0x3A2A1A));
        roof.position.y = 11;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        group.add(roof);
        // 大门
        const doorGeo = new THREE.BoxGeometry(1.5, 3, 0.2);
        const door = new THREE.Mesh(doorGeo, this.factory._mat(this.factory.palette.woodDark));
        door.position.set(0, 1.5, 3.6);
        group.add(door);
        group.position.set(x, groundY, z);
        this.scene.add(group);
    }

    _buildTent(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const geo = new THREE.CylinderGeometry(1.5, 1.5, 3, 3);
        const tent = new THREE.Mesh(geo, this.factory._mat(0x4A3528));
        tent.position.set(x, groundY + 1.2, z);
        tent.rotation.y = Math.PI / 6;
        tent.scale.set(1, 0.7, 1);
        tent.castShadow = true;
        this.scene.add(tent);
    }

    _buildCampfire(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        // 火堆
        const fireGeo = new THREE.ConeGeometry(0.3, 0.8, 5);
        const fire = new THREE.Mesh(fireGeo, new THREE.MeshBasicMaterial({ color: 0xFF7020 }));
        fire.position.set(x, groundY + 0.4, z);
        this.scene.add(fire);
        const light = new THREE.PointLight(0xFF8030, 2, 10);
        light.position.set(x, groundY + 0.8, z);
        this.scene.add(light);
        // 柴堆
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const stone = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.2, 0),
                this.factory._mat(this.factory.palette.rock)
            );
            stone.position.set(x + Math.cos(angle) * 0.8, groundY + 0.1, z + Math.sin(angle) * 0.8);
            this.scene.add(stone);
        }
        this._campfire = { fire, light };
    }

    _buildSecretPassage(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        // 洞口
        const geo = new THREE.CylinderGeometry(1, 1, 0.3, 8);
        const hole = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
        hole.position.set(x, groundY + 0.15, z);
        this.scene.add(hole);
        // 木盖
        const lidGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.1, 8);
        const lid = new THREE.Mesh(lidGeo, this.factory._mat(this.factory.palette.woodDark));
        lid.position.set(x, groundY + 0.35, z);
        lid.rotation.x = 0.4;
        this.scene.add(lid);
    }

    update(dt) {
        if (this._campfire) {
            const scale = 0.9 + Math.sin(performance.now() * 0.01) * 0.2;
            this._campfire.fire.scale.set(scale, 0.8 + Math.random() * 0.3, scale);
            this._campfire.light.intensity = 1.8 + Math.sin(performance.now() * 0.008) * 0.4;
        }
    }

    getEnemyPositions() {
        return this.enemyPositions;
    }

    getColePosition() {
        return this.colePosition;
    }
}

export default ColeStronghold;
