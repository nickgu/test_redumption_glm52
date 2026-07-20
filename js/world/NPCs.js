/**
 * NPCs.js —— NPC 管理系统
 * 根据 npcs.js 配置生成 NPC 模型，管理互动（接近时显示提示，按F对话）。
 */
import * as THREE from 'three';
import AssetFactory from '../core/AssetFactory.js';
import npcConfigs from '../data/npcs.js';

class NPCManager {
    constructor(scene, terrain, game) {
        this.scene = scene;
        this.terrain = terrain;
        this.game = game;
        this.factory = AssetFactory;

        this.npcs = [];         // { id, name, config, mesh, marker }
        this.nearbyNPC = null;  // 当前可互动的 NPC

        this._build();
    }

    _build() {
        for (const id in npcConfigs) {
            const config = npcConfigs[id];
            this._createNPC(config);
        }
    }

    _createNPC(config) {
        // 模型配置
        const charConfig = {
            shirt: config.color.shirt,
            pants: config.color.pants,
            skin: config.color.skin,
            hat: config.color.hat,
            hatType: config.color.hat === null ? 'none' : 'cowboy',
            badge: config.color.badge || false,
            apron: config.color.apron || false,
            veil: config.color.veil || false,
        };
        const mesh = this.factory.createCharacter(charConfig);
        const groundY = this.terrain.getGroundHeight(config.position.x, config.position.z);
        mesh.position.set(config.position.x, groundY, config.position.z);
        // 朝向中心
        mesh.rotation.y = Math.atan2(-config.position.x, -config.position.z);
        this.scene.add(mesh);

        // 互动标记（头顶光柱）
        const marker = this.factory.createInteractionMarker();
        marker.position.copy(mesh.position);
        this.scene.add(marker);

        const npc = {
            id: config.id,
            name: config.name,
            role: config.role,
            config,
            mesh,
            marker,
            portrait: config.portrait,
            dialogue: config.dialogue,
            interactText: config.interactText,
            interactRadius: 2.5,
        };
        this.npcs.push(npc);
        return npc;
    }

    /** 每帧更新：检测附近 NPC、标记动画 */
    update(dt, playerPos) {
        let closest = null;
        let closestDist = Infinity;

        for (const npc of this.npcs) {
            // 时间条件检查（如玛丽安只在黄昏出现）
            if (npc.config.condition && npc.config.condition.time === 'evening') {
                const t = this.game.weather.getTime();
                const isEvening = (t >= 0.68 && t <= 0.88);  // 黄昏到日落
                npc.mesh.visible = isEvening;
                if (npc.marker) npc.marker.visible = isEvening;
                if (!isEvening) continue;  // 不可见时跳过互动检测
            }

            // 标记浮动动画
            if (npc.marker && npc.marker.userData.marker) {
                npc.marker.userData.marker.position.y = 1.5 + Math.sin(performance.now() * 0.003) * 0.15;
                npc.marker.rotation.y += dt * 1.5;
            }

            // 距离玩家
            const dx = playerPos.x - npc.mesh.position.x;
            const dz = playerPos.z - npc.mesh.position.z;
            const d = Math.hypot(dx, dz);

            if (d < npc.interactRadius && d < closestDist) {
                closest = npc;
                closestDist = d;
            }
        }

        // 更新提示
        if (closest !== this.nearbyNPC) {
            this.nearbyNPC = closest;
            if (closest) {
                this.game.hud.showInteractPrompt(closest.interactText);
            } else {
                this.game.hud.hideInteractPrompt();
            }
        }

        // 更新标记可见性（只有接近的 NPC 显示明亮标记）
        for (const npc of this.npcs) {
            if (npc.marker && npc.marker.userData.marker) {
                const isNearby = npc === this.nearbyNPC;
                npc.marker.userData.marker.material.opacity = isNearby ? 0.9 : 0.4;
            }
        }
    }

    /** 尝试与附近 NPC 互动，返回是否成功 */
    tryInteract() {
        if (!this.nearbyNPC) return false;
        const npc = this.nearbyNPC;
        // 解析对话ID（根据剧情进度）
        const dialogueId = this.game.dialogueSystem.resolveDialogue(npc.config);
        this.game.dialogueSystem.start(dialogueId, npc.config);
        return true;
    }

    /** 让 NPC 朝向玩家（对话时） */
    facePlayer(npc, playerPos) {
        if (!npc) return;
        const dx = playerPos.x - npc.mesh.position.x;
        const dz = playerPos.z - npc.mesh.position.z;
        npc.mesh.rotation.y = Math.atan2(dx, dz);
    }
}

export default NPCManager;
