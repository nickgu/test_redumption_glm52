/**
 * Input.js —— 键鼠输入管理
 * 统一管理按键状态、鼠标输入，提供给各系统查询
 */
class Input {
    constructor() {
        this.keys = {};
        this.keysJustPressed = {};
        this.keysJustReleased = {};

        this.mouse = { x: 0, y: 0, dx: 0, dy: 0 };
        this.mouseButtons = { left: false, right: false, middle: false };
        this.mouseJustClicked = { left: false, right: false, middle: false };

        this.enabled = true;

        this._bindEvents();
    }

    _bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (!this.enabled) return;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
            if (!this.keys[e.code]) {
                this.keysJustPressed[e.code] = true;
            }
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            if (!this.enabled) return;
            this.keys[e.code] = false;
            this.keysJustReleased[e.code] = true;
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.dx = e.movementX || 0;
            this.mouse.dy = e.movementY || 0;
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mousedown', (e) => {
            if (!this.enabled) return;
            const btn = e.button === 0 ? 'left' : (e.button === 2 ? 'right' : 'middle');
            if (!this.mouseButtons[btn]) {
                this.mouseJustClicked[btn] = true;
            }
            this.mouseButtons[btn] = true;
        });

        window.addEventListener('mouseup', (e) => {
            const btn = e.button === 0 ? 'left' : (e.button === 2 ? 'right' : 'middle');
            this.mouseButtons[btn] = false;
        });

        window.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        window.addEventListener('blur', () => {
            this.keys = {};
            this.mouseButtons = { left: false, right: false, middle: false };
        });
    }

    isDown(code) { return !!this.keys[code]; }
    wasPressed(code) { return !!this.keysJustPressed[code]; }
    wasReleased(code) { return !!this.keysJustReleased[code]; }

    isMouseDown(btn) { return this.mouseButtons[btn]; }
    wasMouseClicked(btn) { return !!this.mouseJustClicked[btn]; }

    getMoveVector() {
        let x = 0, z = 0;
        if (this.isDown('KeyW') || this.isDown('ArrowUp')) z -= 1;
        if (this.isDown('KeyS') || this.isDown('ArrowDown')) z += 1;
        if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
        if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
        const len = Math.hypot(x, z);
        if (len > 0) { x /= len; z /= len; }
        return { x, z, magnitude: len };
    }

    endFrame() {
        this.keysJustPressed = {};
        this.keysJustReleased = {};
        this.mouseJustClicked = { left: false, right: false, middle: false };
        this.mouse.dx = 0;
        this.mouse.dy = 0;
    }
}

// 导出单例
export const GameInput = new Input();
export default GameInput;
