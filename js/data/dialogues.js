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
    // 第二章 —— 杰克·哈丁（红石牧场主）
    // ============================================================
    hardin_intro: {
        id: 'hardin_intro',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '站住！你是谁？这片牧场是我的地盘。科尔的人最近常来骚扰，我见谁都提防。',
                choices: [
                    { text: '警长威廉斯让我来找你。', next: 'sheriff_sent', require: { flag: 'know_redstone' } },
                    { text: '我在找科尔·麦卡利斯特的东西。', next: 'direct_ask' },
                    { text: '玛丽安让我来的。', next: 'marian_sent', require: { flag: 'know_list' } },
                ]
            },
            sheriff_sent: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '威廉斯？……行，警长派来的人我信得过。说吧，你想要什么？',
                choices: [
                    { text: '科尔在你这藏了东西，是什么？', next: 'reveal_list' },
                    { text: '你知道科尔在哪吗？', next: 'knows_location' },
                ]
            },
            direct_ask: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '科尔的东西？你是什么人？凭什么告诉你？',
                choices: [
                    { text: '他杀了我父亲。我有权知道。', next: 'sympathy', honor: 5, flag: 'revealed_motive' },
                    { text: '不给我就抢。', next: 'threaten', honor: -15 },
                ]
            },
            marian_sent: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '玛丽安？！她还活着？我以为她早死了。她让你来拿名单？',
                choices: [
                    { text: '是的。把名单给我。', next: 'reveal_list', flag: 'revealed_motive' },
                ]
            },
            threaten: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '……哈。我在这片荒野活了五十年，吓不倒我。但你要是帮我对付科尔，名单给你。',
                choices: [
                    { text: '怎么帮？', next: 'reveal_list' },
                ]
            },
            sympathy: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '你父亲……上帝。听着，科尔确实在我这藏了一份名单——上面是他所有的帮凶。我留着它保命。你要拿走它，得先帮我一件事。',
                choices: [
                    { text: '什么事？', next: 'reveal_list' },
                ]
            },
            knows_location: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '科尔的据点在东北方的峡谷要塞，铜墙铁壁。先帮我解决眼前的麻烦，我给你名单和科尔的弱点。',
                choices: [
                    { text: '什么麻烦？', next: 'reveal_list' },
                ]
            },
            reveal_list: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '科尔的打手今晚要来灭我的口。你帮我守住牧场，名单就是你的。怎么样？',
                choices: [
                    { text: '我帮你守。', next: 'accept_defend', honor: 10, flag: 'agreed_defend', quest: 'ch2_defend_ranch' },
                    { text: '我只要名单，不趟这浑水。', next: 'refuse_defend', honor: -10 },
                    { text: '报酬呢？', next: 'ask_reward_hardin' },
                ]
            },
            ask_reward_hardin: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '名单、$60、还有科尔据点的密道地图。够不够？',
                choices: [
                    { text: '成交。', next: 'accept_defend', honor: 10, flag: 'agreed_defend', quest: 'ch2_defend_ranch' },
                    { text: '太危险，算了。', next: 'refuse_defend' },
                ]
            },
            accept_defend: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '好样的！他们会从北边来。先去准备——检查你的枪，装满弹。我会和你并肩作战。',
                choices: [
                    { text: '我会守住牧场。', next: 'END', action: 'end', flag: 'defend_ready' },
                ]
            },
            refuse_defend: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '……随你。但你拿不到名单，也找不到科尔。改了主意再来找我。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
            after_defend: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '我们做到了！这是答应你的——名单、赏金，还有科尔的密道地图。',
                choices: [
                    { text: '【查看名单】', next: 'read_list', action: 'reward', money: 60 },
                ]
            },
            read_list: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '名单上有十几个名字。有些早就死了。但有一个名字让你血液凝固——警长威廉斯。三年前，他是科尔的同谋。',
                choices: [
                    { text: '警长？！不可能！', next: 'shocked', flag: 'know_sheriff_traitor' },
                    { text: '……我早该猜到。', next: 'resigned', flag: 'know_sheriff_traitor' },
                ]
            },
            shocked: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '名单是科尔亲笔。威廉斯当年帮科尔策划了黑水镇劫案，后来分赃不均反目成仇。他现在当警长，不过是赎罪罢了。',
                choices: [
                    { text: '我要回去质问他。', next: 'END', action: 'end', quest: 'ch2_return_town', flag: 'chapter2_complete' },
                ]
            },
            resigned: {
                speaker: '杰克·哈丁',
                portrait: 'rancher',
                text: '是啊……这世上谁也不干净。但威廉斯现在确实在追科尔，也许是赎罪，也许是灭口。你自己判断吧。回镇上去找他。',
                choices: [
                    { text: '我会的。谢了，杰克。', next: 'END', action: 'end', quest: 'ch2_return_town', flag: 'chapter2_complete', honor: 5 },
                ]
            },
        }
    },

    // ============================================================
    // 第三章 —— 玛丽安揭露真相
    // ============================================================
    marian_reveal: {
        id: 'marian_reveal',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '你回来了。拿着名单？让我看看……上帝。威廉斯的名字在上面。现在你明白了吗？',
                choices: [
                    { text: '警长是科尔的同谋？', next: 'explain' },
                    { text: '你早就知道？', next: 'knew_all_along', honor: -5 },
                ]
            },
            explain: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '三年前，威廉斯、科尔、还有你父亲，本是同一伙人。你父亲想退出，科尔杀了他，威廉斯却假装追凶当了警长。他不是在赎罪，他是在保护自己。',
                choices: [
                    { text: '那我现在该怎么办？', next: 'what_now' },
                    { text: '我要去杀了他。', next: 'kill_sheriff', honor: -15 },
                ]
            },
            knew_all_along: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '是的，我早就知道。我曾是科尔的人，这些我都看在眼里。我没说，是怕你不信。但现在名单在手，你该信了。',
                choices: [
                    { text: '那现在怎么办？', next: 'what_now' },
                ]
            },
            what_now: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '你有两个选择。一，去质问威廉斯，逼他表态——他若真心悔改，会帮你打科尔。二，跟我走，我带你绕过警长，直取科尔。但科尔都必须死。',
                choices: [
                    { text: '我去质问警长。', next: 'END', action: 'end', quest: 'ch3_sheriff_confront', flag: 'chose_ask_sheriff' },
                    { text: '我跟你走。', next: 'follow_marian', honor: 5, flag: 'chose_follow_marian' },
                ]
            },
            kill_sheriff: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '冷静。杀威廉斯解决不了问题，只会让科尔渔利。先去质问他，看他怎么表态。他若仍与科尔勾结，再动手不迟。',
                choices: [
                    { text: '好吧，我去质问他。', next: 'END', action: 'end', quest: 'ch3_sheriff_confront', flag: 'chose_ask_sheriff' },
                ]
            },
            follow_marian: {
                speaker: '玛丽安',
                portrait: 'mystery',
                text: '好。我知道科尔据点的密道——杰克给你的地图应该也标了。先去整备装备，然后我们出发。这一去，就没有回头路了。',
                choices: [
                    { text: '我准备好了。', next: 'END', action: 'end', quest: 'ch3_sheriff_confront', flag: 'chose_side' },
                ]
            },
        }
    },

    // ============================================================
    // 第三章 —— 质问警长
    // ============================================================
    sheriff_confront: {
        id: 'sheriff_confront',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你回来了！红石牧场怎么样？杰克·哈丁还好吗？',
                choices: [
                    { text: '别装了，威廉斯。我看到了名单。', next: 'confront', require: { flag: 'know_sheriff_traitor' } },
                    { text: '名单上有你的名字。', next: 'confront', require: { flag: 'know_sheriff_traitor' } },
                ]
            },
            confront: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……名单。原来科尔真的留着那东西。好吧，孩子。你都知道了。想听我解释，还是直接开枪？',
                choices: [
                    { text: '解释。', next: 'explain', honor: 10 },
                    { text: '你害死了我父亲！', next: 'accuse', honor: -10 },
                ]
            },
            explain: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '三年前，我穷得走投无路，跟了科尔。黑水镇劫案，我望风。但当晚科尔杀红了眼，连你父亲都杀了——你父亲本是我最好的朋友。那一晚我叛变了，带着徽章追杀科尔，三年了。',
                choices: [
                    { text: '你为什么不自首？', next: 'why_no_surrender' },
                    { text: '我凭什么信你改了？', next: 'why_trust' },
                ]
            },
            accuse: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你父亲的死……是我这辈子最大的罪。我望风时不知道科尔要杀人。事后我拼了命追他，三年，就是为了赎这点罪。你要开枪，我绝不还手。但科尔才是真凶。',
                choices: [
                    { text: '我怎么知道你不是演双簧？', next: 'why_trust' },
                    { text: '……先解决科尔再说。', next: 'ally', honor: 15 },
                ]
            },
            why_no_surrender: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '自首？进了监狱，谁来追科尔？我用这身徽章赎罪，比蹲大牢有用。但你若要我自首，科尔死之后，我跟你去。',
                choices: [
                    { text: '好。先一起解决科尔。', next: 'ally', honor: 15 },
                    { text: '我不信你。我自己去。', next: 'go_solo', honor: -5 },
                ]
            },
            why_trust: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '你没法完全信我，我懂。但你看这镇子——三年我挡住了科尔多少次报复？我若是同谋，这镇早被屠了。让我用行动证明：和我一起打科尔。',
                choices: [
                    { text: '好，我信你一次。', next: 'ally', honor: 15, flag: 'chose_sheriff_side' },
                    { text: '不，我一个人去。', next: 'go_solo' },
                ]
            },
            ally: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '谢谢你给孩子一次机会。科尔的据点在东北峡谷，我召集了几个可信的帮手。你先去整备——弹药、武器、马匹，都要最好的。准备好了来找我。',
                choices: [
                    { text: '明白。', next: 'END', action: 'end', flag: 'chose_side', quest: 'ch4_prepare_assault' },
                ]
            },
            go_solo: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '……一个人去送死，那是你自己的选择。但镇上的门永远为你开着。准备好了再来。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end', flag: 'chose_side', quest: 'ch4_prepare_assault' },
                ]
            },
        }
    },

    // ============================================================
    // 第四章 —— 备战完成后，盟友发话
    // ============================================================
    assault_ready: {
        id: 'assault_ready',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '准备好了？科尔的据点防守森严，但杰克给的密道地图能让我们绕过正门。这一战，不是你死就是我亡。',
                choices: [
                    { text: '出发。', next: 'END', action: 'end', flag: 'ready_for_assault', quest: 'ch4_assault_stronghold' },
                    { text: '我还要再准备一下。', next: 'wait' },
                ]
            },
            wait: {
                speaker: '警长威廉斯',
                portrait: 'sheriff',
                text: '行。买好弹药，磨快刀。准备好了再来。',
                choices: [
                    { text: '（离开）', next: 'END', action: 'end' },
                ]
            },
        }
    },

    // ============================================================
    // 第五章 —— 击败科尔后的最终抉择
    // ============================================================
    cole_finale: {
        id: 'cole_finale',
        start: 'greet',
        nodes: {
            greet: {
                speaker: '旁白',
                portrait: 'default',
                text: '科尔·麦卡利斯特倒在了血泊中。他的帝国，他的罪恶，都随着这一枪终结。你站在他的尸体旁，手中握着决定一切的权力。',
                choices: [
                    { text: '【查看科尔尸体】', next: 'check_body' },
                ]
            },
            check_body: {
                speaker: '旁白',
                portrait: 'default',
                text: '科尔怀里有一封信，还有一袋金币。你环顾四周——你的盟友正看着你，等待你的决定。',
                choices: [
                    { text: '拿走金币，离开。', next: 'ending_greedy', honor: -20 },
                    { text: '烧掉名单，让过去过去。', next: 'ending_peace', honor: 20, flag: 'finale_choice' },
                    { text: '把名单交给警长，让法律审判。', next: 'ending_justice', honor: 10, flag: 'finale_choice', require: { flag: 'chose_sheriff_side' } },
                    { text: '当众处决所有帮凶，以儆效尤。', next: 'ending_ruthless', honor: -40, flag: 'finale_choice' },
                ]
            },
            ending_greedy: {
                speaker: '旁白',
                portrait: 'default',
                text: '你拿走了金币，消失在荒野中。复仇结束了，但你的心却空了。金币花光的那天，你成了另一个科尔。荒野记住了你的名字——却不是用敬意。',
                choices: [
                    { text: '【结局：贪婪之路】', next: 'END', action: 'end', flag: 'ending_greedy' },
                ]
            },
            ending_peace: {
                speaker: '旁白',
                portrait: 'default',
                text: '你点燃了名单。火焰吞噬了所有名字，也吞噬了仇恨的循环。黑水镇的人们在和平中生活。你骑马离去，成了无名的好人——这才是真正的救赎。',
                choices: [
                    { text: '【结局：救赎之路】', next: 'END', action: 'end', flag: 'ending_peace' },
                ]
            },
            ending_justice: {
                speaker: '旁白',
                portrait: 'default',
                text: '名单交给了警长。帮凶们一个个被绳之以法，包括威廉斯自己——他信守承诺，在审判时认罪。正义虽迟但到。你成了黑水镇的英雄。',
                choices: [
                    { text: '【结局：正义之路】', next: 'END', action: 'end', flag: 'ending_justice' },
                ]
            },
            ending_ruthless: {
                speaker: '旁白',
                portrait: 'default',
                text: '你成了荒野的新霸主。帮凶们倒在你的枪下，恐惧笼罩着每座小镇。你拥有了科尔的一切——包括他的孤独。复仇吞噬了你。',
                choices: [
                    { text: '【结局：暴君之路】', next: 'END', action: 'end', flag: 'ending_ruthless' },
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
