/**
 * DialogueUI.js —— 对话界面
 * 渲染对话节点（头像、说话者、台词、选项），处理选项点击与键盘选择。
 */
class DialogueUI {
    constructor(game, dialogueSystem) {
        this.game = game;
        this.ds = dialogueSystem;

        this.el = document.getElementById('dialogue-ui');
        this.portraitEl = document.getElementById('dialogue-portrait');
        this.speakerEl = document.getElementById('dialogue-speaker');
        this.textEl = document.getElementById('dialogue-text');
        this.choicesEl = document.getElementById('dialogue-choices');

        // 头像 emoji 映射（极简风，用符号代替画像）
        this.portraits = {
            bartender: '🍺',
            sheriff: '⭐',
            merchant: '🛒',
            blacksmith: '🔨',
            mystery: '🕵',
            default: '👤',
        };

        this._typewriterTimer = null;
        this._fullText = '';
        this._displayedChars = 0;

        // 注册对话系统回调
        this.ds.onUpdate = (node, npc) => this.show(node, npc);
        this.ds.onEnd = () => this.hide();

        this._bindKeys();
    }

    show(node, npc) {
        this.el.classList.remove('hidden');

        // 头像
        const portraitKey = (npc && npc.portrait) || node.portrait || 'default';
        this.portraitEl.textContent = this.portraits[portraitKey] || this.portraits.default;
        this.speakerEl.textContent = node.speaker || (npc ? npc.name : '???');

        // 台词（打字机效果）
        this._fullText = node.text || '';
        this._displayedChars = 0;
        this.textEl.textContent = '';
        this._startTypewriter();

        // 选项
        this.choicesEl.innerHTML = '';
        if (node.choices) {
            node.choices.forEach((choice, i) => {
                const btn = document.createElement('button');
                btn.className = 'dialogue-choice';
                btn.innerHTML = `<span class="choice-key">${i + 1}</span>${choice.text}`;
                btn.addEventListener('click', () => {
                    this.ds.choose(i);
                });

                // 检查前置条件
                if (choice.require && !this.ds._checkRequirement(choice.require)) {
                    btn.disabled = true;
                }
                this.choicesEl.appendChild(btn);
            });
        }
    }

    _startTypewriter() {
        if (this._typewriterTimer) clearInterval(this._typewriterTimer);
        const speed = 25;  // 每字毫秒
        this._typewriterTimer = setInterval(() => {
            if (this._displayedChars < this._fullText.length) {
                this._displayedChars++;
                this.textEl.textContent = this._fullText.substring(0, this._displayedChars);
            } else {
                clearInterval(this._typewriterTimer);
                this._typewriterTimer = null;
            }
        }, speed);
    }

    /** 跳过打字机，直接显示全文 */
    _skipTypewriter() {
        if (this._typewriterTimer) {
            clearInterval(this._typewriterTimer);
            this._typewriterTimer = null;
            this._displayedChars = this._fullText.length;
            this.textEl.textContent = this._fullText;
            return true;
        }
        return false;
    }

    hide() {
        this.el.classList.add('hidden');
        if (this._typewriterTimer) {
            clearInterval(this._typewriterTimer);
            this._typewriterTimer = null;
        }
    }

    _bindKeys() {
        // 键盘选择：1-4 选选项，空格跳过打字机
        document.addEventListener('keydown', (e) => {
            if (!this.ds.active) return;
            // 数字键选择
            if (e.code.startsWith('Digit')) {
                const num = parseInt(e.code.replace('Digit', ''));
                if (num >= 1 && num <= 9) {
                    e.preventDefault();
                    // 先跳过打字机
                    if (this._skipTypewriter()) return;
                    this.ds.choose(num - 1);
                }
            }
            // 空格/回车：跳过打字机或选第一个
            if (e.code === 'Space' || e.code === 'Enter') {
                e.preventDefault();
                if (this._skipTypewriter()) return;
            }
            // Esc 结束对话
            if (e.code === 'Escape') {
                e.preventDefault();
                this.ds.end();
            }
        });
    }
}

export default DialogueUI;
