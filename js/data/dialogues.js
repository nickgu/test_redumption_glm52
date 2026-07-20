/**
 * dialogues.js —— 对话树数据
 * 每个对话是一棵树，节点有：text(台词)、speaker(说话者)、choices(选项)
 * 选项可触发：honor(荣誉变化)、flag(剧情标记)、next(跳转节点)、action(动作)、quest(任务)
 * 数据驱动，便于扩展2-3小时剧情。
 */
export const dialogues = {
    // ============================================================
    // 酒保 汤姆 —— 第一章入口，引导玩家
    // ============================================================
    bartender_tom_intro: {
        id: 'bartender_tom_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '哟，生面孔。这镇上好久没来外乡人了。你找什么？酒，还是麻烦？',
                choices: [
                    { text: '给我来杯威士忌。', next: 'whiskey' },
                    { text: '我在找一个人。科尔·麦卡利斯特。', next: 'ask_cole', flag: 'asked_cole' },
                    { text: '只是路过。', next: 'passby' },
                ]
            },
            whiskey: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '两毛五。这年头好酒不便宜。',
                choices: [
                    { text: '【付钱】( -$1 )', next: 'whiskey_paid', require: { money: 1 }, action: 'pay', amount: 1 },
                    { text: '我身上没带钱。', next: 'no_money' },
                    { text: '其实我想打听个人。科尔·麦卡利斯特。', next: 'ask_cole', flag: 'asked_cole' },
                ]
            },
            whiskey_paid: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '爽快。这杯算我请你的——见你是条汉子。科尔·麦卡利斯特？那名字我听过。',
                choices: [
                    { text: '你认识他？', next: 'tom_knows_cole' },
                ]
            },
            no_money: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '没钱就别占我的吧台。走开，等挣了钱再来。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            passby: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '路过的人最后都留下了——要么埋了，要么喝了。你自己看着办。',
                choices: [
                    { text: '我在找科尔·麦卡利斯特。', next: 'ask_cole', flag: 'asked_cole' },
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            ask_cole: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '科尔……麦卡利斯特。那名字让我脊背发凉。三年前他带着一帮人洗劫了这镇子，杀了不少人。你找他干嘛？',
                choices: [
                    { text: '他杀了我父亲。我来讨债。', next: 'revenge', honor: -5, flag: 'revealed_motive' },
                    { text: '那不关你的事。告诉我他在哪。', next: 'cold_ask', honor: -10 },
                    { text: '我只是想和他谈谈。', next: 'diplomatic', honor: 5 },
                ]
            },
            tom_knows_cole: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '认识？全镇的人都认识他。三年前他血洗了黑水镇，我弟弟就死在那晚。你找他干啥？',
                choices: [
                    { text: '他杀了我父亲。我来讨债。', next: 'revenge', honor: -5, flag: 'revealed_motive' },
                    { text: '那不关你的事。他在哪？', next: 'cold_ask', honor: -10 },
                    { text: '我弟弟也死在那晚。', next: 'shared_grief', honor: 10, flag: 'bonded_tom' },
                ]
            },
            revenge: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '复仇……我懂那种滋味。但复仇会吞噬一个人。你要真想找科尔，去问警长威廉斯，他一直在追这条线索。',
                choices: [
                    { text: '谢谢。我去找警长。', next: 'direct_sheriff', flag: 'know_sheriff_lead' },
                    { text: '你不会拦我？', next: 'tom_warn' },
                ]
            },
            cold_ask: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '……行。你这种冷血的人我见多了。警长威廉斯在街对面，自己问去。别说我没提醒你——科尔的人遍布这片荒野。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end', flag: 'know_sheriff_lead' },
                ]
            },
            diplomatic: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '谈谈？和科尔·麦卡利斯特？哈，你这人要么天真，要么比看上去狠。去问警长威廉斯吧，他办公室在街对面。',
                choices: [
                    { text: '多谢。', next: 'direct_sheriff', flag: 'know_sheriff_lead', honor: 2 },
                ]
            },
            shared_grief: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '……你弟弟也……上帝啊。听着，朋友，这杯酒我请。警长威廉斯一直在查科尔的下落，去找他。我们一起把这条狗绳之以法。',
                choices: [
                    { text: '谢谢你，汤姆。', next: 'direct_sheriff', flag: 'know_sheriff_lead', honor: 5 },
                ]
            },
            tom_warn: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '拦你？我巴不得有人去收拾他。只是……别变成和他一样的人。去吧，警长在等你。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end', flag: 'know_sheriff_lead' },
                ]
            },
            direct_sheriff: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '警长威廉斯是个好人，但被科尔的人搞得焦头烂额。你去和他谈谈——提我的名字，他会见你。',
                choices: [
                    { text: '（结束对话）', next: 'END', action: 'end', quest: 'ch1_find_sheriff' },
                ]
            },
            // 后续再来找汤姆
            after_sheriff: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '又来了？警长跟你说了什么？',
                choices: [
                    { text: '让我去剿灭科尔的一伙人。', next: 'after_sheriff_bandit' },
                    { text: '没什么。来杯酒。', next: 'whiskey' },
                ]
            },
            after_sheriff_bandit: {
                speaker: '汤姆',
                portrait: 'bartender',
                text: '那帮人盘踞在峡谷北边的废弃矿井。小心点，他们可不是善茬。',
                choices: [
                    { text: '知道了。', next: 'END', action: 'end' },
                ]
            },
        }
    },

    // ============================================================
    // 警长 威廉斯 —— 主线推进
    // ============================================================
    sheriff_williams_intro: {
        id: 'sheriff_williams_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '站住。你是谁？我不认识你。这镇上不喜欢陌生人。',
                choices: [
                    { text: '汤姆让我来找你。', next: 'tom_sent', require: { flag: 'know_sheriff_lead' } },
                    { text: '我在找科尔·麦卡利斯特。', next: 'direct_cole' },
                    { text: '我只是个路人。', next: 'passerby' },
                ]
            },
            passerby: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '路人就别在我的地盘上晃悠。有事说事，没事滚蛋。',
                choices: [
                    { text: '我在找科尔·麦卡利斯特。', next: 'direct_cole' },
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            tom_sent: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '汤姆？那老家伙倒是可靠。说吧，你为什么找科尔？他可是这片荒野上最危险的通缉犯。',
                choices: [
                    { text: '他毁了我的家。我要让他付出代价。', next: 'reveal_motive', honor: -5 },
                    { text: '我想帮你抓住他。', next: 'offer_help', honor: 10 },
                    { text: '这是私事。', next: 'private_matter' },
                ]
            },
            direct_cole: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '科尔·麦卡利斯特？你找那个恶魔干什么？他手下至少有二十条枪。你一个人？',
                choices: [
                    { text: '他毁了我的家。我要他付出代价。', next: 'reveal_motive', honor: -5 },
                    { text: '我想帮你抓住他。', next: 'offer_help', honor: 10 },
                    { text: '这是私事。', next: 'private_matter' },
                ]
            },
            private_matter: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '私事？跟科尔扯上关系的没一个是私事。你要是不说清楚，我现在就让你滚出镇子。',
                choices: [
                    { text: '好。他杀了我父亲。', next: 'reveal_motive', honor: -5, flag: 'revealed_motive' },
                    { text: '我想帮你抓住他，警长。', next: 'offer_help', honor: 10 },
                ]
            },
            reveal_motive: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……又是复仇。听我说，孩子，我追了科尔三年。我知道那种恨。但我要是放你一个人去送死，我对不起这身徽章。',
                choices: [
                    { text: '那你能帮我什么？', next: 'offer_deal' },
                    { text: '我不需要你的帮助。', next: 'refuse_help', honor: -10 },
                ]
            },
            offer_help: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '帮我？哈。三年了，没人愿意帮我。镇上的人都怕科尔的报复。你为什么愿意？',
                choices: [
                    { text: '他杀了我父亲。这是我的事，也是你的事。', next: 'shared_cause', honor: 5, flag: 'revealed_motive' },
                    { text: '我只是想还这片土地一个公道。', next: 'justice', honor: 15 },
                ]
            },
            justice: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……公道。好久没人对我说这个词了。好，孩子。我信你一次。听着——',
                choices: [
                    { text: '我在听。', next: 'offer_deal' },
                ]
            },
            shared_cause: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你父亲……上帝。好，我们是一条战线的。听着——',
                choices: [
                    { text: '继续。', next: 'offer_deal' },
                ]
            },
            refuse_help: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……倔骨头。随你。但你要是死在荒野里，别怪我没拦你。门口有张悬赏海报，要是不想白白送死，先去练练手。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end', quest: 'check_bounty' },
                ]
            },
            offer_deal: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '科尔的人最近在峡谷北边的废弃矿井扎了营，抢劫过路的马车。我人手不够，没法强攻。你要是真有本事，先去端了那个据点。',
                choices: [
                    { text: '我接受。', next: 'accept_mission', flag: 'accepted_mission', quest: 'ch1_clear_camp' },
                    { text: '我只是来找科尔的，不想趟这浑水。', next: 'decline_mission', honor: -5 },
                    { text: '报酬呢？', next: 'ask_reward' },
                ]
            },
            ask_reward: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '科尔的人身上有赃款，归你。事成之后，镇上还会给你 $50 赏金，外加科尔的线索。怎么样？',
                choices: [
                    { text: '成交。', next: 'accept_mission', flag: 'accepted_mission', quest: 'ch1_clear_camp' },
                    { text: '太危险了。我得再想想。', next: 'decline_mission' },
                ]
            },
            accept_mission: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '好样的。矿井在镇子北边，沿着峡谷走就能看到。小心他们的伏击。活着回来见我。',
                choices: [
                    { text: '放心，我会回来的。', next: 'END', action: 'end', flag: 'mission_accepted' },
                ]
            },
            decline_mission: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '随你。但科尔不会自己送上门来。等你改了主意，再来找我。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            // 任务完成后
            mission_complete: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你回来了！而且活着。比我想象的强。怎么样，那帮匪徒？',
                choices: [
                    { text: '解决了。他们不会再抢劫了。', next: 'report_success', honor: 10 },
                    { text: '我饶了其中一个。他只是个孩子。', next: 'spared_enemy', honor: 15, flag: 'spared_young' },
                    { text: '全都杀了。一个不留。', next: 'killed_all', honor: -20 },
                ]
            },
            report_success: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '干得好。这是答应你的赏金。还有——我在他们头目身上搜到了这个。',
                choices: [
                    { text: '什么东西？', next: 'reveal_clue', action: 'reward', money: 50 },
                ]
            },
            spared_enemy: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你饶了他？……你心软了。不过，也许这正是你和科尔的区别。这是赏金，还有一样东西。',
                choices: [
                    { text: '什么东西？', next: 'reveal_clue', action: 'reward', money: 50 },
                ]
            },
            killed_all: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……一个不留。我明白那种恨。但孩子，别让血蒙了眼，否则你迟早变成另一个科尔。赏金给你，还有这个。',
                choices: [
                    { text: '什么东西？', next: 'reveal_clue', action: 'reward', money: 50 },
                ]
            },
            reveal_clue: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '一封信。科尔写的，让那帮人盯着一个叫"红石牧场"的地方。那牧场主好像知道科尔的一些秘密……',
                choices: [
                    { text: '红石牧场在哪？', next: 'redstone_location', flag: 'know_redstone' },
                ]
            },
            redstone_location: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '往西走半天，穿过那片枯树林就能看到。牧场主叫杰克·哈丁，是个硬骨头。提我的名字，他也许会见你。',
                choices: [
                    { text: '谢了，警长。', next: 'END', action: 'end', quest: 'ch1_go_redstone', flag: 'chapter1_complete' },
                ]
            },
        }
    },

    // ============================================================
    // 商人 萨拉 —— 商店 + 支线
    // ============================================================
    merchant_sarah_intro: {
        id: 'merchant_sarah_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '萨拉',
                portrait: 'merchant',
                text: '欢迎光临！我是萨拉。杂货、弹药、补给，应有尽有。需要点什么？',
                choices: [
                    { text: '【打开商店】', next: 'END', action: 'open_shop' },
                    { text: '听说科尔·麦卡利斯特洗劫过这镇子？', next: 'ask_cole' },
                    { text: '随便看看。', next: 'END', action: 'end' },
                ]
            },
            ask_cole: {
                speaker: '萨拉',
                portrait: 'merchant',
                text: '别提那个名字……三年前那晚，我丈夫就死在他的枪下。我现在的店面都是用他的抚恤金开的。',
                choices: [
                    { text: '抱歉。我在找他。', next: 'sarah_react', honor: 5 },
                    { text: '你知道他可能在哪吗？', next: 'sarah_info' },
                ]
            },
            sarah_react: {
                speaker: '萨拉',
                portrait: 'merchant',
                text: '找他？……愿上帝保佑你。我没什么线索，但警长威廉斯一直在追他。你要是缺装备，我这儿有把不错的左轮，便宜卖你。',
                choices: [
                    { text: '【打开商店】', next: 'END', action: 'open_shop' },
                    { text: '谢谢，我先走了。', next: 'END', action: 'end' },
                ]
            },
            sarah_info: {
                speaker: '萨拉',
                portrait: 'merchant',
                text: '我听说他的人在峡谷北边的矿井出没。但我不确定。你最好去问警长。',
                choices: [
                    { text: '【打开商店】', next: 'END', action: 'open_shop' },
                    { text: '多谢。', next: 'END', action: 'end' },
                ]
            },
        }
    },

    // ============================================================
    // 铁匠 老杰克 —— 武器升级 + 支线
    // ============================================================
    blacksmith_jack_intro: {
        id: 'blacksmith_jack_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '老杰克',
                portrait: 'blacksmith',
                text: '叮当——叮当——！哦，客人？要修什么？打铁我可是行家，枪械也懂一些。',
                choices: [
                    { text: '【升级武器】', next: 'END', action: 'open_upgrade' },
                    { text: '你是这镇子的老人了？', next: 'ask_history' },
                    { text: '改天再说。', next: 'END', action: 'end' },
                ]
            },
            ask_history: {
                speaker: '老杰克',
                portrait: 'blacksmith',
                text: '老人？哈，我在黑水镇打了四十年铁。看着这镇子从无到有，又被科尔那帮畜生毁了一半。',
                choices: [
                    { text: '你见过科尔？', next: 'saw_cole' },
                    { text: '这镇子现在怎么样？', next: 'town_status' },
                ]
            },
            saw_cole: {
                speaker: '老杰克',
                portrait: 'blacksmith',
                text: '见过？我亲手给他打过那把银柄匕首——那会儿他还只是个混混。谁知道他后来成了恶魔。你要是对付他，我这儿有好钢，能让你那把破枪多撑几发。',
                choices: [
                    { text: '【升级武器】', next: 'END', action: 'open_upgrade' },
                    { text: '谢了，老杰克。', next: 'END', action: 'end' },
                ]
            },
            town_status: {
                speaker: '老杰克',
                portrait: 'blacksmith',
                text: '苟延残喘呗。科尔的人时不时来勒索，警长顾不过来。商人萨拉、酒保汤姆都是好人，能帮就帮一把。',
                choices: [
                    { text: '【升级武器】', next: 'END', action: 'open_upgrade' },
                    { text: '我会尽力的。', next: 'END', action: 'end', honor: 5 },
                ]
            },
        }
    },

    // ============================================================
    // 神秘女子 玛丽安 —— 隐藏剧情线
    // ============================================================
    marian_intro: {
        id: 'marian_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '???',
                portrait: 'mystery',
                text: '……你在找我？还是只是巧合？很少有人在黄昏时来这角落。',
                choices: [
                    { text: '你是谁？', next: 'who_are_you' },
                    { text: '我在找科尔·麦卡利斯特。', next: 'ask_cole_marian' },
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            who_are_you: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '我叫玛丽安。曾经……我和科尔有些渊源。你为什么找他？',
                choices: [
                    { text: '他杀了我父亲。', next: 'marian_react', flag: 'revealed_motive' },
                    { text: '那不关你的事。', next: 'cold', honor: -5 },
                ]
            },
            ask_cole_marian: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '科尔……那个名字我三年没听人提起。你找他做什么？',
                choices: [
                    { text: '他杀了我父亲。', next: 'marian_react', flag: 'revealed_motive' },
                    { text: '我要让他付出代价。', next: 'marian_react', honor: -5 },
                ]
            },
            marian_react: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '你父亲……是谁？',
                choices: [
                    { text: '约翰·卡特。', next: 'knows_father', flag: 'father_named' },
                    { text: '这和你无关。', next: 'cold' },
                ]
            },
            knows_father: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '约翰·卡特……上帝。我认识他。他是科尔的人，直到他想退出——然后科尔杀了他。你是他的孩子。',
                choices: [
                    { text: '你知道这些，为什么还活着？', next: 'marian_secret', honor: -5 },
                    { text: '告诉我你知道的一切。', next: 'marian_info', honor: 5 },
                ]
            },
            marian_info: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '科尔在红石牧场藏了东西——一份名单，上面是当年帮他洗劫黑水镇的人。你父亲的名字也在上面，但旁边画了个叉。他想退出，所以被灭了口。',
                choices: [
                    { text: '名单在哪？', next: 'list_location', flag: 'know_list' },
                ]
            },
            marian_secret: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '……因为我曾是科尔的女人。直到那一晚，我亲眼看着他杀了你父亲。我逃了出来，躲在这镇子，等一个能终结他的人。也许……就是你。',
                choices: [
                    { text: '告诉我名单在哪。', next: 'list_location', flag: 'know_list' },
                    { text: '你也是共犯。', next: 'accuse_marian', honor: -10 },
                ]
            },
            list_location: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '红石牧场。牧场主杰克·哈丁是科尔的旧部，但他良心未泯，藏着那份名单当作保命符。去找他，但别提我——他以为我早死了。',
                choices: [
                    { text: '我记住了。', next: 'END', action: 'end', flag: 'know_redstone', honor: 5, quest: 'ch1_go_redstone' },
                ]
            },
            accuse_marian: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '……是。我是。所以我每天都在赎罪。你要是恨我，尽管。但科尔必须被阻止。去红石牧场，找杰克·哈丁。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end', flag: 'know_redstone', quest: 'ch1_go_redstone' },
                ]
            },
            cold: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '……好吧。当你愿意开口时，再来找我。我会在黄昏时在这酒馆角落等你。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
        }
    },

    // ============================================================
    // 通用：NPC闲聊（无剧情时）
    // ============================================================
    generic_idle: {
        id: 'generic_idle',
        start: 'idle',
        nodes: {
            idle: {
                speaker: '路人',
                portrait: 'default',
                text: '日子难过啊。科尔的人时不时来骚扰，我们都提心吊胆。',
                choices: [
                    { text: '保重。', next: 'END', action: 'end' },
                ]
            }
        }
    },
};

export default dialogues;
