/**
 * AssetFactory.js —— 低多边形模型工厂
 * 程序化生成纪念碑谷风格的低多边形模型：角色、建筑、植被、岩石。
 */
import * as THREE from 'three';

class AssetFactory {
    constructor() {
        this.palette = {
            sand: 0xE8C89A,
            sandDark: 0xC9A876,
            dusk: 0xD9844F,
            night: 0x3B4A6B,
            cactus: 0x6B8E5A,
            cactusDark: 0x4F6E42,
            rust: 0xA14B3A,
            cream: 0xF4E8D0,
            leather: 0x5C3A21,
            leatherLight: 0x7A5030,
            wood: 0x8B6440,
            woodDark: 0x5C3A21,
            skin: 0xD4A574,
            shirt: 0x4A5D7A,
            shirtDark: 0x36465E,
            pants: 0x3D2E22,
            hat: 0x3D2E22,
            metal: 0x6B6B6B,
            metalDark: 0x3A3A3A,
            gold: 0xD4A04A,
            red: 0xA14B3A,
            green: 0x6B8E5A,
            rock: 0x9A8B7A,
            rockDark: 0x6B5E50,
            treeTrunk: 0x4A3522,
            treeTop: 0x5A7048,
            water: 0x4A6E8A,
        };
    }

    _mat(color, opts = {}) {
        return new THREE.MeshLambertMaterial({
            color: color,
            flatShading: true,
            ...opts,
        });
    }

    _mesh(geometry, material, castShadow = true, receiveShadow = true) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        return mesh;
    }

    // ============================================================
    // 主角牛仔
    // ============================================================
    createPlayer() {
        const group = new THREE.Group();
        group.name = 'player';

        const torsoGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.9, 6);
        const torso = this._mesh(torsoGeo, this._mat(this.palette.shirt), true, false);
        torso.position.y = 1.1;
        group.add(torso);

        const beltGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 6);
        const belt = this._mesh(beltGeo, this._mat(this.palette.leather), true, false);
        belt.position.y = 0.7;
        group.add(belt);

        const headGeo = new THREE.IcosahedronGeometry(0.28, 0);
        const head = this._mesh(headGeo, this._mat(this.palette.skin), true, false);
        head.position.y = 1.85;
        group.add(head);

        const hatBrimGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.05, 8);
        const hatBrim = this._mesh(hatBrimGeo, this._mat(this.palette.hat), true, false);
        hatBrim.position.y = 2.05;
        group.add(hatBrim);

        const hatTopGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.25, 6);
        const hatTop = this._mesh(hatTopGeo, this._mat(this.palette.hat), true, false);
        hatTop.position.y = 2.18;
        group.add(hatTop);

        const armGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.7, 5);
        const leftArm = this._mesh(armGeo, this._mat(this.palette.shirtDark), true, false);
        leftArm.position.set(-0.45, 1.15, 0);
        group.add(leftArm);
        const rightArm = this._mesh(armGeo, this._mat(this.palette.shirtDark), true, false);
        rightArm.position.set(0.45, 1.15, 0);
        group.add(rightArm);

        const legGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.6, 5);
        const leftLeg = this._mesh(legGeo, this._mat(this.palette.pants), true, false);
        leftLeg.position.set(-0.15, 0.3, 0);
        group.add(leftLeg);
        const rightLeg = this._mesh(legGeo, this._mat(this.palette.pants), true, false);
        rightLeg.position.set(0.15, 0.3, 0);
        group.add(rightLeg);

        const bootGeo = new THREE.BoxGeometry(0.22, 0.15, 0.32);
        const leftBoot = this._mesh(bootGeo, this._mat(this.palette.leather), true, false);
        leftBoot.position.set(-0.15, 0.07, 0.05);
        group.add(leftBoot);
        const rightBoot = this._mesh(bootGeo, this._mat(this.palette.leather), true, false);
        rightBoot.position.set(0.15, 0.07, 0.05);
        group.add(rightBoot);

        const holsterGeo = new THREE.BoxGeometry(0.12, 0.18, 0.08);
        const holster = this._mesh(holsterGeo, this._mat(this.palette.leatherLight), true, false);
        holster.position.set(0.42, 0.65, 0.1);
        group.add(holster);

        group.userData.parts = {
            torso, head, leftArm, rightArm, leftLeg, rightLeg,
            leftBoot, rightBoot, hatBrim, hatTop
        };

        return group;
    }

    // ============================================================
    // 通用人物模型（用于NPC）
    // ============================================================
    createCharacter(config = {}) {
        const c = {
            shirt: this.palette.shirt,
            pants: this.palette.pants,
            skin: this.palette.skin,
            hat: this.palette.hat,
            hatType: 'cowboy',  // cowboy | none | cap
            badge: false,
            apron: false,
            veil: false,
            ...config,
        };

        const group = new THREE.Group();
        const shirtMat = this._mat(c.shirt);
        const pantsMat = this._mat(c.pants);
        const skinMat = this._mat(c.skin);

        // 躯干
        const torsoGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.9, 6);
        const torso = this._mesh(torsoGeo, shirtMat, true, false);
        torso.position.y = 1.1;
        group.add(torso);

        // 腰带
        const beltGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 6);
        const belt = this._mesh(beltGeo, this._mat(this.palette.leather), true, false);
        belt.position.y = 0.7;
        group.add(belt);

        // 警徽
        if (c.badge) {
            const badgeGeo = new THREE.CircleGeometry(0.08, 5);
            const badgeMat = new THREE.MeshBasicMaterial({ color: this.palette.gold });
            const badge = new THREE.Mesh(badgeGeo, badgeMat);
            badge.position.set(0.25, 1.2, 0.41);
            group.add(badge);
        }

        // 围裙（铁匠）
        if (c.apron) {
            const apronGeo = new THREE.BoxGeometry(0.7, 0.85, 0.05);
            const apron = this._mesh(apronGeo, this._mat(this.palette.leatherLight), true, false);
            apron.position.set(0, 1.05, 0.4);
            group.add(apron);
        }

        // 头
        const headGeo = new THREE.IcosahedronGeometry(0.28, 0);
        const head = this._mesh(headGeo, skinMat, true, false);
        head.position.y = 1.85;
        group.add(head);

        // 帽子
        if (c.hat !== null && c.hatType === 'cowboy') {
            const hatBrimGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.05, 8);
            const hatMat = this._mat(c.hat);
            const hatBrim = this._mesh(hatBrimGeo, hatMat, true, false);
            hatBrim.position.y = 2.05;
            group.add(hatBrim);

            const hatTopGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.25, 6);
            const hatTop = this._mesh(hatTopGeo, hatMat, true, false);
            hatTop.position.y = 2.18;
            group.add(hatTop);
        }

        // 面纱（神秘女子）
        if (c.veil) {
            const veilGeo = new THREE.PlaneGeometry(0.5, 0.4);
            const veilMat = new THREE.MeshLambertMaterial({
                color: 0x2a2a3e, transparent: true, opacity: 0.6, flatShading: true, side: THREE.DoubleSide
            });
            const veil = new THREE.Mesh(veilGeo, veilMat);
            veil.position.set(0, 1.78, 0.25);
            group.add(veil);
        }

        // 手臂
        const armGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.7, 5);
        const leftArm = this._mesh(armGeo, shirtMat, true, false);
        leftArm.position.set(-0.45, 1.15, 0);
        group.add(leftArm);
        const rightArm = this._mesh(armGeo, shirtMat, true, false);
        rightArm.position.set(0.45, 1.15, 0);
        group.add(rightArm);

        // 腿
        const legGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.6, 5);
        const leftLeg = this._mesh(legGeo, pantsMat, true, false);
        leftLeg.position.set(-0.15, 0.3, 0);
        group.add(leftLeg);
        const rightLeg = this._mesh(legGeo, pantsMat, true, false);
        rightLeg.position.set(0.15, 0.3, 0);
        group.add(rightLeg);

        // 靴子
        const bootGeo = new THREE.BoxGeometry(0.22, 0.15, 0.32);
        const bootMat = this._mat(this.palette.leather);
        const leftBoot = this._mesh(bootGeo, bootMat, true, false);
        leftBoot.position.set(-0.15, 0.07, 0.05);
        group.add(leftBoot);
        const rightBoot = this._mesh(bootGeo, bootMat, true, false);
        rightBoot.position.set(0.15, 0.07, 0.05);
        group.add(rightBoot);

        group.userData.parts = { torso, head, leftArm, rightArm, leftLeg, rightLeg };
        group.userData.isNPC = true;
        return group;
    }

    // ============================================================
    // 仙人掌
    // ============================================================
    createCactus(height = 1.5) {
        const group = new THREE.Group();
        const mat = this._mat(this.palette.cactus);

        const trunkGeo = new THREE.CylinderGeometry(0.18, 0.22, height, 6);
        const trunk = this._mesh(trunkGeo, mat);
        trunk.position.y = height / 2;
        group.add(trunk);

        if (Math.random() > 0.3) {
            const armGeo = new THREE.CylinderGeometry(0.12, 0.14, height * 0.5, 5);
            const arm = this._mesh(armGeo, mat);
            arm.position.set(-0.3, height * 0.55, 0);
            arm.rotation.z = Math.PI / 2.5;
            group.add(arm);

            const armTopGeo = new THREE.CylinderGeometry(0.12, 0.12, height * 0.35, 5);
            const armTop = this._mesh(armTopGeo, mat);
            armTop.position.set(-0.5, height * 0.75, 0);
            group.add(armTop);
        }

        if (Math.random() > 0.5) {
            const armGeo = new THREE.CylinderGeometry(0.12, 0.14, height * 0.45, 5);
            const arm = this._mesh(armGeo, mat);
            arm.position.set(0.32, height * 0.65, 0);
            arm.rotation.z = -Math.PI / 2.5;
            group.add(arm);

            const armTopGeo = new THREE.CylinderGeometry(0.12, 0.12, height * 0.3, 5);
            const armTop = this._mesh(armTopGeo, mat);
            armTop.position.set(0.52, height * 0.8, 0);
            group.add(armTop);
        }

        const topGeo = new THREE.IcosahedronGeometry(0.18, 0);
        const top = this._mesh(topGeo, mat);
        top.position.y = height + 0.05;
        group.add(top);

        // 偶尔开小花（红色或黄色点缀，纪念碑谷式的色彩点缀）
        if (Math.random() > 0.6) {
            const flowerColor = Math.random() > 0.5 ? 0xE05A4A : 0xF0C850;
            const flowerMat = new THREE.MeshBasicMaterial({ color: flowerColor });
            const flowerGeo = new THREE.IcosahedronGeometry(0.08, 0);
            const flower = new THREE.Mesh(flowerGeo, flowerMat);
            const ang = Math.random() * Math.PI * 2;
            flower.position.set(Math.cos(ang) * 0.2, height * 0.7, Math.sin(ang) * 0.2);
            group.add(flower);
        }

        return group;
    }

    // ============================================================
    // 枯树
    // ============================================================
    createDeadTree(height = 2.2) {
        const group = new THREE.Group();
        const trunkMat = this._mat(this.palette.treeTrunk);

        const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, height, 5);
        const trunk = this._mesh(trunkGeo, trunkMat);
        trunk.position.y = height / 2;
        trunk.rotation.z = (Math.random() - 0.5) * 0.15;
        group.add(trunk);

        const branchCount = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < branchCount; i++) {
            const len = 0.4 + Math.random() * 0.5;
            const branchGeo = new THREE.CylinderGeometry(0.04, 0.08, len, 4);
            const branch = this._mesh(branchGeo, trunkMat);
            const angle = (i / branchCount) * Math.PI * 2 + Math.random();
            branch.position.set(
                Math.cos(angle) * 0.1,
                height * (0.6 + Math.random() * 0.35),
                Math.sin(angle) * 0.1
            );
            branch.rotation.z = Math.cos(angle) * (Math.PI / 3);
            branch.rotation.x = Math.sin(angle) * (Math.PI / 3);
            group.add(branch);
        }

        return group;
    }

    // ============================================================
    // 岩石
    // ============================================================
    createRock(size = 0.8) {
        const geo = new THREE.DodecahedronGeometry(size, 0);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const v = new THREE.Vector3().fromBufferAttribute(pos, i);
            v.multiplyScalar(0.8 + Math.random() * 0.4);
            pos.setXYZ(i, v.x, v.y, v.z);
        }
        geo.computeVertexNormals();
        const mat = this._mat(Math.random() > 0.5 ? this.palette.rock : this.palette.rockDark);
        const rock = this._mesh(geo, mat);
        rock.rotation.set(Math.random(), Math.random(), Math.random());
        return rock;
    }

    // ============================================================
    // 灌木丛
    // ============================================================
    createBush() {
        const group = new THREE.Group();
        const mat = this._mat(this.palette.cactusDark);
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
            const r = 0.25 + Math.random() * 0.2;
            const geo = new THREE.IcosahedronGeometry(r, 0);
            const bush = this._mesh(geo, mat);
            bush.position.set(
                (Math.random() - 0.5) * 0.4,
                r * 0.7,
                (Math.random() - 0.5) * 0.4
            );
            group.add(bush);
        }
        return group;
    }

    // ============================================================
    // 建筑 —— 西部小屋（带丰富几何细节）
    // ============================================================
    createBuilding(type = 'house', width = 4, depth = 5, height = 3) {
        const group = new THREE.Group();
        const wallMat = this._mat(this.palette.cream);
        const wallTrimMat = this._mat(0xE0C898);   // 墙裙略深
        const woodMat = this._mat(this.palette.wood);
        const woodDarkMat = this._mat(this.palette.woodDark);
        const roofMat = this._mat(this.palette.rust);
        const roofDarkMat = this._mat(0x8A3E30);

        // 墙裙（底部一圈深色，纪念碑谷式分层）
        const trimGeo = new THREE.BoxGeometry(width + 0.15, 0.35, depth + 0.15);
        const trim = this._mesh(trimGeo, wallTrimMat);
        trim.position.y = 0.18;
        group.add(trim);

        // 主墙体
        const wallGeo = new THREE.BoxGeometry(width, height, depth);
        const walls = this._mesh(wallGeo, wallMat);
        walls.position.y = height / 2 + 0.18;
        group.add(walls);

        // 屋顶（人字形，用4面锥）
        const roofH = height * 0.6;
        const roofGeo = new THREE.ConeGeometry(width * 0.88, roofH, 4);
        const roof = this._mesh(roofGeo, roofMat);
        roof.position.y = height + 0.18 + roofH / 2;
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        // 屋脊（顶部一条深色棱，增加几何感）
        const ridgeGeo = new THREE.BoxGeometry(width * 0.95, 0.08, 0.12);
        const ridge = this._mesh(ridgeGeo, roofDarkMat);
        ridge.position.y = height + 0.18 + roofH + 0.02;
        ridge.rotation.y = Math.PI / 4;
        group.add(ridge);

        // 烟囱
        const chimneyGeo = new THREE.BoxGeometry(0.4, 0.9, 0.4);
        const chimney = this._mesh(chimneyGeo, wallTrimMat);
        chimney.position.set(width * 0.3, height + 0.18 + roofH * 0.5, -depth * 0.2);
        group.add(chimney);
        const chimneyCapGeo = new THREE.BoxGeometry(0.5, 0.1, 0.5);
        const chimneyCap = this._mesh(chimneyCapGeo, woodDarkMat);
        chimneyCap.position.set(width * 0.3, height + 0.18 + roofH * 0.5 + 0.5, -depth * 0.2);
        group.add(chimneyCap);

        // 门框（深色边框）
        const doorFrameGeo = new THREE.BoxGeometry(1.1, 1.8, 0.08);
        const doorFrame = this._mesh(doorFrameGeo, woodDarkMat);
        doorFrame.position.set(0, 0.95, depth / 2 + 0.03);
        group.add(doorFrame);
        // 门
        const doorGeo = new THREE.BoxGeometry(0.9, 1.6, 0.1);
        const door = this._mesh(doorGeo, woodMat);
        door.position.set(0, 0.9, depth / 2 + 0.06);
        group.add(door);

        // 窗户（带框 + 微微发光，黄昏感）
        const winFrameGeo = new THREE.BoxGeometry(0.85, 0.85, 0.06);
        const winGlassMat = this._mat(this.palette.night, { emissive: 0x6A5A3A, emissiveIntensity: 0.4 });
        const winGeo = new THREE.BoxGeometry(0.7, 0.7, 0.08);
        for (const sx of [-1, 1]) {
            const frame = this._mesh(winFrameGeo, woodDarkMat);
            frame.position.set(sx * width * 0.3, height * 0.58 + 0.18, depth / 2 + 0.02);
            group.add(frame);
            const win = this._mesh(winGeo, winGlassMat);
            win.position.set(sx * width * 0.3, height * 0.58 + 0.18, depth / 2 + 0.05);
            group.add(win);
            // 窗格十字
            const crossH = this._mesh(new THREE.BoxGeometry(0.7, 0.05, 0.04), woodDarkMat);
            crossH.position.set(sx * width * 0.3, height * 0.58 + 0.18, depth / 2 + 0.07);
            group.add(crossH);
            const crossV = this._mesh(new THREE.BoxGeometry(0.05, 0.7, 0.04), woodDarkMat);
            crossV.position.set(sx * width * 0.3, height * 0.58 + 0.18, depth / 2 + 0.07);
            group.add(crossV);
        }

        // 门廊立柱
        for (const sx of [-1, 1]) {
            const postGeo = new THREE.BoxGeometry(0.14, height, 0.14);
            const post = this._mesh(postGeo, woodMat);
            post.position.set(sx * (width * 0.45), height / 2 + 0.18, depth / 2 + 0.35);
            group.add(post);
            // 柱础
            const baseGeo = new THREE.BoxGeometry(0.22, 0.12, 0.22);
            const base = this._mesh(baseGeo, woodDarkMat);
            base.position.set(sx * (width * 0.45), 0.06, depth / 2 + 0.35);
            group.add(base);
        }

        // 门廊顶
        const porchGeo = new THREE.BoxGeometry(width * 1.15, 0.1, 0.8);
        const porch = this._mesh(porchGeo, woodMat);
        porch.position.set(0, height + 0.18 + 0.05, depth / 2 + 0.4);
        group.add(porch);
        // 门廊顶上的小屋顶（斜面）
        const porchRoofGeo = new THREE.ConeGeometry(width * 0.6, 0.4, 4);
        const porchRoof = this._mesh(porchRoofGeo, roofMat);
        porchRoof.position.set(0, height + 0.18 + 0.3, depth / 2 + 0.4);
        porchRoof.rotation.y = Math.PI / 4;
        group.add(porchRoof);

        // 门前台阶
        for (let i = 0; i < 2; i++) {
            const stepGeo = new THREE.BoxGeometry(1.4 - i * 0.2, 0.12, 0.3);
            const step = this._mesh(stepGeo, wallTrimMat);
            step.position.set(0, 0.06 + i * 0.12, depth / 2 + 0.7 + i * 0.3);
            group.add(step);
        }

        return group;
    }

    // ============================================================
    // 围栏
    // ============================================================
    createFenceSegment(length = 3) {
        const group = new THREE.Group();
        const mat = this._mat(this.palette.woodDark);

        for (const sx of [-1, 1]) {
            const postGeo = new THREE.BoxGeometry(0.1, 0.9, 0.1);
            const post = this._mesh(postGeo, mat);
            post.position.set(sx * length / 2, 0.45, 0);
            group.add(post);
        }
        for (const sy of [0.3, 0.65]) {
            const railGeo = new THREE.BoxGeometry(length, 0.08, 0.06);
            const rail = this._mesh(railGeo, mat);
            rail.position.set(0, sy, 0);
            group.add(rail);
        }
        return group;
    }

    // ============================================================
    // 小道具
    // ============================================================
    createCrate(size = 0.6) {
        const geo = new THREE.BoxGeometry(size, size, size);
        return this._mesh(geo, this._mat(this.palette.wood));
    }

    createBarrel() {
        const group = new THREE.Group();
        const bodyGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 8);
        const body = this._mesh(bodyGeo, this._mat(this.palette.leatherLight));
        body.position.y = 0.45;
        group.add(body);
        for (const sy of [0.3, 0.7]) {
            const ringGeo = new THREE.TorusGeometry(0.36, 0.03, 4, 8);
            const ring = this._mesh(ringGeo, this._mat(this.palette.metalDark));
            ring.position.y = sy;
            ring.rotation.x = Math.PI / 2;
            group.add(ring);
        }
        return group;
    }

    // ============================================================
    // 马匹
    // ============================================================
    createHorse(color = 0x6B4A2A) {
        const group = new THREE.Group();
        const bodyMat = this._mat(color);
        const darkMat = this._mat(new THREE.Color(color).multiplyScalar(0.6).getHex());
        const maneMat = this._mat(new THREE.Color(color).multiplyScalar(0.4).getHex());

        // 躯干
        const bodyGeo = new THREE.BoxGeometry(1.6, 0.8, 0.7);
        const body = this._mesh(bodyGeo, bodyMat);
        body.position.y = 1.3;
        group.add(body);

        // 脖子
        const neckGeo = new THREE.BoxGeometry(0.5, 0.8, 0.5);
        const neck = this._mesh(neckGeo, bodyMat);
        neck.position.set(0.8, 1.7, 0);
        neck.rotation.z = -0.5;
        group.add(neck);

        // 头
        const headGeo = new THREE.BoxGeometry(0.7, 0.5, 0.45);
        const head = this._mesh(headGeo, bodyMat);
        head.position.set(1.15, 2.05, 0);
        head.rotation.z = -0.3;
        group.add(head);

        // 鬃毛
        const maneGeo = new THREE.BoxGeometry(0.9, 0.3, 0.15);
        const mane = this._mesh(maneGeo, maneMat);
        mane.position.set(0.45, 1.85, 0);
        mane.rotation.z = -0.5;
        group.add(mane);

        // 耳朵
        for (const sz of [-0.12, 0.12]) {
            const earGeo = new THREE.ConeGeometry(0.08, 0.2, 4);
            const ear = this._mesh(earGeo, darkMat);
            ear.position.set(1.1, 2.35, sz);
            group.add(ear);
        }

        // 腿（4条）
        const legGeo = new THREE.BoxGeometry(0.15, 1.0, 0.15);
        const legPositions = [
            [0.55, 0.5, 0.22], [0.55, 0.5, -0.22],
            [-0.55, 0.5, 0.22], [-0.55, 0.5, -0.22]
        ];
        const legs = [];
        for (const [lx, ly, lz] of legPositions) {
            const leg = this._mesh(legGeo, darkMat);
            leg.position.set(lx, ly, lz);
            group.add(leg);
            legs.push(leg);
        }

        // 尾巴
        const tailGeo = new THREE.BoxGeometry(0.6, 0.2, 0.15);
        const tail = this._mesh(tailGeo, maneMat);
        tail.position.set(-0.95, 1.4, 0);
        tail.rotation.z = 0.6;
        group.add(tail);

        group.userData.parts = { legs, body, neck, head, mane, tail };
        return group;
    }

    // ============================================================
    // 互动点光柱
    // ============================================================
    createInteractionMarker() {
        const group = new THREE.Group();
        const geo = new THREE.ConeGeometry(0.3, 0.8, 4);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xD9844F,
            transparent: true,
            opacity: 0.7
        });
        const cone = new THREE.Mesh(geo, mat);
        cone.rotation.x = Math.PI;
        cone.position.y = 1.5;
        group.add(cone);
        group.userData.marker = cone;
        return group;
    }
}

export default new AssetFactory();
