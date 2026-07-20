/**
 * RedstoneRanch.js —— 红石牧场
 * 位于黑水镇西方。包含牧场主小屋、畜栏、谷仓、风车。
 * 第二章场景。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class RedstoneRanch {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.factory = AssetFactory;
        this.center = { x: -42, z: 8 };
        this.enemyPositions = [];  // 夜袭敌人位置

        this._build();
    }

    _build() {
        const cx = this.center.x;
        const cz = this.center.z;

        // 1. 牧场主小屋
        const house = this.factory.createBuilding('ranch_house', 5, 6, 3);
        house.position.set(cx, this.terrain.getGroundHeight(cx, cz), cz);
        house.rotation.y = Math.PI;
        this.scene.add(house);

        // 2. 谷仓（大红色长条建筑）
        this._buildBarn(cx + 8, cz - 2);

        // 3. 风车
        this._buildWindmill(cx - 6, cz + 5);

        // 4. 畜栏（围栏圈）
        this._buildCorral(cx + 4, cz + 6, 6, 5);

        // 5. 水槽
        this._buildWaterTrough(cx - 3, cz - 4);

        // 6. 干草堆
        for (const [x, z] of [[cx + 6, cz + 4], [cx - 4, cz + 3], [cx + 9, cz + 5]]) {
            this._buildHaystack(x, z);
        }

        // 7. 散落的牛群（装饰）
        this._buildCattle(cx + 5, cz + 7);
        this._buildCattle(cx + 7, cz + 8);
        this._buildCattle(cx - 5, cz + 10);

        // 8. 夜袭敌人位置（从北方来）
        this.enemyPositions = [
            { x: cx - 3, z: cz - 14, health: 70, patrolRadius: 4 },
            { x: cx + 2, z: cz - 15, health: 70, patrolRadius: 4 },
            { x: cx + 6, z: cz - 13, health: 80, patrolRadius: 5 },
            { x: cx - 6, z: cz - 12, health: 70, patrolRadius: 4 },
            { x: cx + 9, z: cz - 14, health: 90, patrolRadius: 5 },
            { x: cx, z: cz - 16, health: 80, patrolRadius: 5 },
        ];

        // 9. 北方的枯树林（敌人来袭方向）
        for (let i = 0; i < 8; i++) {
            const angle = -Math.PI / 2 + (i / 8 - 0.5) * 1.2;
            const r = 18 + Math.random() * 4;
            const x = cx + Math.cos(angle) * r;
            const z = cz + Math.sin(angle) * r;
            const tree = this.factory.createDeadTree(2 + Math.random());
            tree.position.set(x, this.terrain.getGroundHeight(x, z), z);
            tree.rotation.y = Math.random() * Math.PI * 2;
            this.scene.add(tree);
        }
    }

    _buildBarn(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);
        const w = 5, d = 7, h = 4;

        // 谷仓主体（红色）
        const bodyGeo = new THREE.BoxGeometry(w, h, d);
        const bodyMat = this.factory._mat(0x8A3E30);
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        // 谷仓屋顶（人字形，用三角棱柱近似）
        const roofGeo = new THREE.ConeGeometry(w * 0.85, h * 0.5, 4);
        const roof = new THREE.Mesh(roofGeo, this.factory._mat(0x5C2A20));
        roof.position.y = h + h * 0.25;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        group.add(roof);

        // 大门
        const doorGeo = new THREE.BoxGeometry(2, 2.8, 0.1);
        const door = new THREE.Mesh(doorGeo, this.factory._mat(this.factory.palette.woodDark));
        door.position.set(0, 1.4, d / 2 + 0.05);
        group.add(door);

        group.position.set(x, groundY, z);
        this.scene.add(group);
    }

    _buildWindmill(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);

        // 塔身（梯形）
        const towerGeo = new THREE.CylinderGeometry(0.4, 0.7, 5, 6);
        const tower = new THREE.Mesh(towerGeo, this.factory._mat(this.factory.palette.wood));
        tower.position.y = 2.5;
        tower.castShadow = true;
        group.add(tower);

        // 风车叶片轴
        const hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 6);
        const hub = new THREE.Mesh(hubGeo, this.factory._mat(this.factory.palette.metalDark));
        hub.position.set(0, 5, 0.4);
        hub.rotation.x = Math.PI / 2;
        group.add(hub);

        // 风车叶片
        const bladeGroup = new THREE.Group();
        bladeGroup.position.set(0, 5, 0.5);
        for (let i = 0; i < 4; i++) {
            const bladeGeo = new THREE.BoxGeometry(0.15, 2.2, 0.4);
            const blade = new THREE.Mesh(bladeGeo, this.factory._mat(0xF4E8D0));
            blade.position.y = 1.1;
            const pivot = new THREE.Group();
            pivot.add(blade);
            pivot.rotation.z = (i / 4) * Math.PI * 2;
            bladeGroup.add(pivot);
        }
        group.add(bladeGroup);
        group.userData.blades = bladeGroup;

        group.position.set(x, groundY, z);
        this.scene.add(group);
        this._windmill = group;
    }

    _buildCorral(x, z, w, d) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const mat = this.factory._mat(this.factory.palette.woodDark);
        // 四周围栏
        const posts = [
            [-w/2, -d/2], [w/2, -d/2], [w/2, d/2], [-w/2, d/2],
            [0, -d/2], [0, d/2], [-w/2, 0], [w/2, 0],
        ];
        for (const [px, pz] of posts) {
            const postGeo = new THREE.BoxGeometry(0.12, 1.2, 0.12);
            const post = new THREE.Mesh(postGeo, mat);
            post.position.set(x + px, groundY + 0.6, z + pz);
            post.castShadow = true;
            this.scene.add(post);
        }
        // 横木
        const rails = [
            { pos: [0, -d/2], size: [w, 0.06, 0.06] },
            { pos: [0, d/2], size: [w, 0.06, 0.06] },
            { pos: [-w/2, 0], size: [0.06, 0.06, d] },
            { pos: [w/2, 0], size: [0.06, 0.06, d] },
        ];
        for (const r of rails) {
            for (const y of [0.4, 0.8]) {
                const geo = new THREE.BoxGeometry(...r.size);
                const rail = new THREE.Mesh(geo, mat);
                rail.position.set(x + r.pos[0], groundY + y, z + r.pos[1]);
                this.scene.add(rail);
            }
        }
    }

    _buildWaterTrough(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const geo = new THREE.BoxGeometry(2, 0.5, 0.7);
        const trough = new THREE.Mesh(geo, this.factory._mat(this.factory.palette.woodDark));
        trough.position.set(x, groundY + 0.25, z);
        trough.castShadow = true;
        this.scene.add(trough);
        // 水
        const waterGeo = new THREE.BoxGeometry(1.8, 0.05, 0.5);
        const water = new THREE.Mesh(waterGeo, this.factory._mat(0x4A6E8A, { transparent: true, opacity: 0.7 }));
        water.position.set(x, groundY + 0.45, z);
        this.scene.add(water);
    }

    _buildHaystack(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const geo = new THREE.CylinderGeometry(1, 1.2, 1.2, 8);
        const hay = new THREE.Mesh(geo, this.factory._mat(0xC9A040));
        hay.position.set(x, groundY + 0.6, z);
        hay.castShadow = true;
        this.scene.add(hay);
    }

    _buildCattle(x, z) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const group = new THREE.Group();
        // 身体
        const bodyGeo = new THREE.BoxGeometry(1.4, 0.8, 0.7);
        const body = new THREE.Mesh(bodyGeo, this.factory._mat(0x6B4A2A));
        body.position.y = 0.7;
        body.castShadow = true;
        group.add(body);
        // 头
        const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.4);
        const head = new THREE.Mesh(headGeo, this.factory._mat(0x5C3A21));
        head.position.set(0.8, 0.9, 0);
        group.add(head);
        // 角
        for (const sz of [-0.15, 0.15]) {
            const hornGeo = new THREE.ConeGeometry(0.06, 0.25, 4);
            const horn = new THREE.Mesh(hornGeo, this.factory._mat(0xE8D8B0));
            horn.position.set(0.9, 1.2, sz);
            horn.rotation.z = -0.3;
            group.add(horn);
        }
        // 腿
        for (const [lx, lz] of [[0.5, 0.25], [0.5, -0.25], [-0.5, 0.25], [-0.5, -0.25]]) {
            const legGeo = new THREE.BoxGeometry(0.15, 0.5, 0.15);
            const leg = new THREE.Mesh(legGeo, this.factory._mat(0x4A3522));
            leg.position.set(lx, 0.25, lz);
            group.add(leg);
        }
        group.position.set(x, groundY, z);
        group.rotation.y = Math.random() * Math.PI * 2;
        this.scene.add(group);
    }

    update(dt) {
        // 风车旋转
        if (this._windmill && this._windmill.userData.blades) {
            this._windmill.userData.blades.rotation.z += dt * 0.8;
        }
    }

    getEnemyPositions() {
        return this.enemyPositions;
    }
}

export default RedstoneRanch;
