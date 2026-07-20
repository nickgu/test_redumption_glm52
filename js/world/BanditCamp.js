/**
 * BanditCamp.js —— 匪徒营地（废弃矿井）
 * 镇子北方的匪徒据点。包含矿井入口、帐篷、木箱、篝火。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';

class BanditCamp {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.factory = AssetFactory;
        this.center = { x: 35, z: -40 };  // 镇子北方
        this.objects = [];
        this.enemyPositions = [];

        this._build();
    }

    _build() {
        const cx = this.center.x;
        const cz = this.center.z;

        // 1. 矿井入口（黑色洞口 + 木支架）
        this._buildMineEntrance(cx, cz - 8);

        // 2. 帐篷（3个）
        this._buildTent(cx - 6, cz + 2);
        this._buildTent(cx + 5, cz + 3);
        this._buildTent(cx - 3, cz - 2);

        // 3. 篝火
        this._buildCampfire(cx, cz);

        // 4. 木箱和桶
        for (const [x, z] of [[cx - 4, cz + 5], [cx + 4, cz - 3], [cx + 6, cz + 6], [cx - 7, cz - 4]]) {
            const crate = this.factory.createCrate(0.7);
            crate.position.set(x, this.terrain.getGroundHeight(x, z), z);
            crate.rotation.y = Math.random();
            this.scene.add(crate);
        }
        for (const [x, z] of [[cx + 4, cz + 5], [cx - 6, cz + 6]]) {
            const barrel = this.factory.createBarrel();
            barrel.position.set(x, this.terrain.getGroundHeight(x, z), z);
            this.scene.add(barrel);
        }

        // 5. 敌人位置（5个匪徒）
        this.enemyPositions = [
            { x: cx - 8, z: cz + 2, health: 80, patrolRadius: 5 },
            { x: cx + 7, z: cz + 4, health: 80, patrolRadius: 6 },
            { x: cx - 2, z: cz - 5, health: 100, patrolRadius: 4 },  // 头目
            { x: cx + 8, z: cz - 6, health: 70, patrolRadius: 7 },
            { x: cx - 9, z: cz - 3, health: 70, patrolRadius: 5 },
        ];

        // 6. 废弃矿车
        this._buildMinecart(cx + 3, cz - 7);

        // 7. 警示牌
        this._buildSignPost(cx - 2, cz + 8, '危险！');

        // 8. 散落的岩石掩体
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const r = 8 + Math.random() * 3;
            const x = cx + Math.cos(angle) * r;
            const z = cz + Math.sin(angle) * r;
            const rock = this.factory.createRock(0.8 + Math.random() * 0.5);
            rock.position.set(x, this.terrain.getGroundHeight(x, z) + 0.3, z);
            this.scene.add(rock);
        }
    }

    _buildMineEntrance(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);

        // 黑色洞口
        const caveGeo = new THREE.CylinderGeometry(1.8, 1.8, 2.5, 8, 1, true);
        const caveMat = new THREE.MeshLambertMaterial({
            color: 0x0a0a0a, side: THREE.BackSide, flatShading: true,
        });
        const cave = new THREE.Mesh(caveGeo, caveMat);
        cave.position.set(x, groundY + 1.25, z);
        cave.rotation.x = Math.PI / 2;
        group.add(cave);

        // 木支架
        const woodMat = this.factory._mat(this.factory.palette.woodDark);
        for (const sx of [-2, 2]) {
            const postGeo = new THREE.BoxGeometry(0.25, 4, 0.25);
            const post = new THREE.Mesh(postGeo, woodMat);
            post.position.set(x + sx, groundY + 2, z);
            post.castShadow = true;
            group.add(post);
        }
        const beamGeo = new THREE.BoxGeometry(4.5, 0.3, 0.3);
        const beam = new THREE.Mesh(beamGeo, woodMat);
        beam.position.set(x, groundY + 4, z);
        beam.castShadow = true;
        group.add(beam);

        this.scene.add(group);
    }

    _buildTent(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);

        // 帐篷（三角棱柱）
        const tentGeo = new THREE.CylinderGeometry(1.5, 1.5, 3, 3);
        const tentMat = this.factory._mat(0x8B6440);
        const tent = new THREE.Mesh(tentGeo, tentMat);
        tent.position.set(x, groundY + 1.2, z);
        tent.rotation.y = Math.PI / 6;
        tent.scale.set(1, 0.7, 1);
        tent.castShadow = true;
        group.add(tent);

        this.scene.add(group);
    }

    _buildCampfire(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);

        // 石圈
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const stoneGeo = new THREE.DodecahedronGeometry(0.2, 0);
            const stone = new THREE.Mesh(stoneGeo, this.factory._mat(this.factory.palette.rock));
            stone.position.set(x + Math.cos(angle) * 0.8, groundY + 0.1, z + Math.sin(angle) * 0.8);
            group.add(stone);
        }

        // 木柴
        const logMat = this.factory._mat(this.factory.palette.woodDark);
        for (let i = 0; i < 3; i++) {
            const logGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 4);
            const log = new THREE.Mesh(logGeo, logMat);
            log.position.set(x, groundY + 0.1, z);
            log.rotation.z = Math.PI / 2;
            log.rotation.y = (i / 3) * Math.PI;
            group.add(log);
        }

        // 火焰（发光球体）
        const fireGeo = new THREE.ConeGeometry(0.3, 0.7, 5);
        const fireMat = new THREE.MeshBasicMaterial({ color: 0xFF7020 });
        const fire = new THREE.Mesh(fireGeo, fireMat);
        fire.position.set(x, groundY + 0.4, z);
        group.add(fire);

        // 点光源
        const light = new THREE.PointLight(0xFF8030, 2, 8);
        light.position.set(x, groundY + 0.8, z);
        group.add(light);

        // 火焰动画数据
        group.userData.fire = fire;
        group.userData.light = light;

        this.scene.add(group);
        this.objects.push(group);
    }

    _buildMinecart(x, z) {
        const group = new THREE.Group();
        const groundY = this.terrain.getGroundHeight(x, z);
        const bodyGeo = new THREE.BoxGeometry(1.2, 0.7, 0.8);
        const body = new THREE.Mesh(bodyGeo, this.factory._mat(this.factory.palette.woodDark));
        body.position.y = 0.5;
        body.castShadow = true;
        group.add(body);
        // 轮子
        for (const [wx, wz] of [[-0.4, 0.4], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4]]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.2, 0.08, 6),
                this.factory._mat(this.factory.palette.metalDark)
            );
            wheel.position.set(wx, 0.2, wz);
            wheel.rotation.x = Math.PI / 2;
            group.add(wheel);
        }
        group.position.set(x, groundY, z);
        group.rotation.y = 0.5;
        this.scene.add(group);
    }

    _buildSignPost(x, z, text) {
        const groundY = this.terrain.getGroundHeight(x, z);
        const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 1.5, 0.1),
            this.factory._mat(this.factory.palette.woodDark)
        );
        post.position.set(x, groundY + 0.75, z);
        post.castShadow = true;
        this.scene.add(post);

        const board = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.4, 0.05),
            this.factory._mat(this.factory.palette.wood)
        );
        board.position.set(x, groundY + 1.2, z);
        board.castShadow = true;
        this.scene.add(board);
    }

    /** 更新营地的动态元素（篝火摇曳） */
    update(dt) {
        for (const obj of this.objects) {
            if (obj.userData.fire) {
                const scale = 0.9 + Math.sin(performance.now() * 0.01) * 0.15 + Math.random() * 0.1;
                obj.userData.fire.scale.set(scale, 0.8 + Math.random() * 0.3, scale);
                obj.userData.light.intensity = 1.8 + Math.sin(performance.now() * 0.008) * 0.4;
            }
        }
    }

    /** 获取敌人生成位置 */
    getEnemyPositions() {
        return this.enemyPositions;
    }
}

export default BanditCamp;
