/** Development-only engine contracts for preview and isolated UI smoke tests. */
export function installBrowserFixture(game) {
  const actorPrototype = game.Game_Actor.prototype;
  actorPrototype.setName = function (value) {
    this._name = String(value);
  };
  actorPrototype.faceName = () => "Actor1";
  actorPrototype.faceIndex = function () {
    return this._actorId - 1;
  };
  actorPrototype.characterName = () => "$Hero";
  actorPrototype.characterIndex = () => 0;
  actorPrototype.battlerName = () => "Actor1_1";
  game.$dataActors[3] = Object.assign({}, game.$dataActors[1], {
    id: 3,
    name: "Recruit",
  });
  [1, 2, 3].forEach((id) => {
    if (game.$dataActors[id])
      Object.assign(game.$dataActors[id], {
        battlerName: "Actor1_1",
        traits: [
          { code: 22, dataId: 0, value: 0.05 },
          { code: 51, dataId: 1, value: 1 },
        ],
      });
  });
  game.$gameActors._data[3] = new game.Game_Actor(3, "Recruit", 1);
  game.$gameParty._actors = [1, 2];
  game.$gameParty.members = game.$gameParty.allMembers = () =>
    game.$gameParty._actors.map((id) => game.$gameActors.actor(id));
  game.$gameParty.addActor = (id) => {
    if (game.$gameParty._actors.indexOf(id) < 0)
      game.$gameParty._actors.push(id);
  };
  game.$gameParty.removeActor = (id) => {
    const i = game.$gameParty._actors.indexOf(id);
    if (i >= 0) game.$gameParty._actors.splice(i, 1);
  };
  actorPrototype.actorId = function () {
    return this._actorId;
  };
  actorPrototype.currentClass = function () {
    return game.$dataClasses[this._classId];
  };
  actorPrototype.nickname = function () {
    return this._nickname || "";
  };
  actorPrototype.profile = function () {
    return this._profile || "";
  };
  actorPrototype.equipSlots = () => [1, 4];
  actorPrototype.equips = function () {
    return this._actorId === 1
      ? [game.$dataWeapons[1] || null, game.$dataArmors[1] || null]
      : [null, game.$dataArmors[1] || null];
  };
  actorPrototype.maxTp = () => 100;
  actorPrototype.currentLevelExp = () => 0;
  actorPrototype.nextLevelExp = () => 100;
  actorPrototype.nextRequiredExp = function () {
    return this.nextLevelExp() - this.currentLevelExp();
  };
  actorPrototype.isMaxLevel = () => false;
  actorPrototype.skills = function () {
    return (this._skills || [1])
      .map((id) => game.$dataSkills[id])
      .filter(Boolean);
  };
  actorPrototype.learnSkill = function (id) {
    if (!this._skills) this._skills = [1];
    if (this._skills.indexOf(id) < 0) this._skills.push(id);
  };
  actorPrototype.forgetSkill = function (id) {
    this._skills = (this._skills || [1]).filter((value) => value !== id);
  };
  actorPrototype.states = function () {
    return (this._states || [])
      .map((id) => game.$dataStates[id])
      .filter(Boolean);
  };
  actorPrototype.isStateAffected = function (id) {
    return (this._states || []).includes(id);
  };
  actorPrototype.addState = function (id) {
    if (!this.isStateAffected(id))
      this._states = (this._states || []).concat([id]);
  };
  actorPrototype.removeState = function (id) {
    this._states = (this._states || []).filter((value) => value !== id);
  };
  actorPrototype.clearStates = function () {
    this._states = [];
  };
  actorPrototype.allTraits = function () {
    const data = game.$dataActors[this._actorId] || {};
    const klass = game.$dataClasses[this._classId] || {};
    let rows = (data.traits || []).concat(klass.traits || []);
    (this.equips() || []).forEach((item) => {
      if (item && Array.isArray(item.traits)) rows = rows.concat(item.traits);
    });
    (this.states() || []).forEach((state) => {
      if (state && Array.isArray(state.traits))
        rows = rows.concat(state.traits);
    });
    return rows;
  };
  actorPrototype.refresh = function () {};
  Object.defineProperty(actorPrototype, "level", {
    configurable: true,
    get() {
      return this._level;
    },
  });
  game.$dataStates = [
    null,
    { id: 1, name: "Death", traits: [] },
    { id: 2, name: "Poison", traits: [] },
  ];
  game.$gameActors.actor(1)._states = [2];
  game.$gameParty.leader = () => game.$gameActors.actor(1);
  game.$dataItems[0] = null;
  game.$dataWeapons[0] = null;
  game.$dataArmors[0] = null;
  if (game.$dataWeapons[1] && !game.$dataWeapons[1].wtypeId)
    game.$dataWeapons[1].wtypeId = 1;
  if (game.$dataArmors[1] && !game.$dataArmors[1].atypeId)
    game.$dataArmors[1].atypeId = 1;
  [game.$dataItems, game.$dataWeapons, game.$dataArmors].forEach((table) =>
    table.filter(Boolean).forEach((row) =>
      Object.assign(row, {
        description: "A long test description for bounded cards.",
        price: 100,
        effects: [],
        traits: [],
        params: [0, 0, 3, 2, 0, 0, 0, 0],
      }),
    ),
  );
  game.$dataEnemies[1] = {
    id: 1,
    name: "Slime",
    description: "Forest guardian",
    battlerName: "Slime",
    dropItems: [{ kind: 1, dataId: 1, denominator: 4 }],
    params: [50, 10, 10, 10, 10, 10, 10, 10],
    gold: 5,
    exp: 10,
    actions: [
      {
        skillId: 1,
        rating: 5,
        conditionType: 0,
        conditionParam1: 0,
        conditionParam2: 0,
      },
      {
        skillId: 1,
        rating: 3,
        conditionType: 1,
        conditionParam1: 2,
        conditionParam2: 0,
      },
    ],
    traits: [
      { code: 11, dataId: 1, value: 0.5 },
      { code: 22, dataId: 0, value: 0.25 },
      { code: 63, dataId: 1, value: 1 },
    ],
  };
  game.$dataSkills[1] = {
    id: 1,
    name: "Fire",
    mpCost: 5,
    tpCost: 0,
    successRate: 100,
    repeats: 1,
    speed: 0,
    tpGain: 0,
    scope: 1,
    hitType: 1,
    damage: {
      type: 1,
      elementId: 1,
      formula: "a.mat * 2",
      variance: 20,
      critical: false,
    },
    effects: [],
  };
  game.$dataClasses[1] = {
    id: 1,
    name: "Mage",
    params: Array.from({ length: 8 }, () =>
      Array.from({ length: 100 }, (_, i) => 10 + i),
    ),
    expParams: [30, 20, 30, 30],
    learnings: [{ level: 2, skillId: 1, note: "" }],
    traits: [],
  };
  Object.assign(game.$dataSystem, {
    elements: ["", "Fire"],
    skillTypes: ["", "Magic"],
    weaponTypes: ["", "Sword"],
    armorTypes: ["", "Light"],
    equipTypes: ["", "Weapon", "Shield", "Head", "Body", "Accessory"],
  });
  const counts = new Map();
  game.$gameParty.numItems = (item) =>
    counts.has(item) ? counts.get(item) : 5;
  game.$gameParty.gainItem = function (item, amount) {
    counts.set(item, Math.max(0, Math.min(99, this.numItems(item) + amount)));
  };
  game.$gameParty.maxItems = () => 99;
  game.$gameParty.maxGold = () => 99999999;
  game.$gameParty.inBattle = () => false;
  game.$gameTimer = {
    _frames: 600,
    _working: true,
    start(frames) {
      this._frames = frames;
      this._working = true;
    },
    stop() {
      this._working = false;
    },
    isWorking() {
      return this._working;
    },
    update() {
      if (this._working) this._frames--;
    },
  };
  game.$gameScreen = {
    _pictures: [],
    maxPictures: () => 100,
    picture(id) {
      return this._pictures[id] || null;
    },
    erasePicture(id) {
      this._pictures[id] = null;
    },
    clearPictures() {
      this._pictures = [];
    },
    clearFade() {
      this.__clearedFade = (this.__clearedFade || 0) + 1;
    },
    clearTone() {
      this.__clearedTone = (this.__clearedTone || 0) + 1;
    },
    clearFlash() {
      this.__clearedFlash = (this.__clearedFlash || 0) + 1;
    },
    clearShake() {
      this.__clearedShake = (this.__clearedShake || 0) + 1;
    },
    clearWeather() {
      this.__clearedWeather = (this.__clearedWeather || 0) + 1;
    },
  };
  game.$gameScreen._pictures[1] = {
    _name: "Pictures/Guide",
    _origin: 1,
    _x: 320,
    _y: 240,
    _opacity: 255,
    _scaleX: 1,
    _scaleY: 1,
  };
  game.$gameScreen._pictures[101] = {
    _name: "Pictures/Battle Banner",
    _origin: 0,
    _x: 0,
    _y: 0,
    _opacity: 192,
    _scaleX: 1,
    _scaleY: 1,
  };
  game.AudioManager = {
    _currentBgm: { name: "Field Theme", volume: 90, pitch: 100, pan: 0 },
    _currentBgs: { name: "Rain", volume: 80, pitch: 100, pan: 0 },
    _currentMe: null,
    _seBuffers: [{}],
    stopBgm() {
      this._currentBgm = null;
    },
    stopBgs() {
      this._currentBgs = null;
    },
    stopMe() {
      this._currentMe = null;
    },
    stopSe() {
      this._seBuffers = [];
    },
    stopAll() {
      this.stopBgm();
      this.stopBgs();
      this.stopMe();
      this.stopSe();
    },
  };
  game.Game_Message = class {
    constructor() {
      this._texts = [];
      this._speakerName = "Guide";
    }
    add(text) {
      this._texts.push(text);
    }
    clear() {
      this._texts = [];
      this._choices = [];
      this._speakerName = "";
      this._faceName = "";
      this._choiceCallback = null;
    }
    setChoices(values) {
      this._choices = values;
    }
    choices() {
      return this._choices;
    }
    onChoice(index) {
      if (this._choiceCallback) this._choiceCallback(index);
    }
    newPage() {
      if (this._texts.length) this._texts[this._texts.length - 1] += "\f";
    }
    speakerName() {
      return this._speakerName;
    }
  };
  game.$gameMessage = new game.Game_Message();
  game.Window_Message = class {
    startMessage() {
      this.contents = {
        fontFace: "GameFont",
        fontSize: 28,
        fontBold: false,
        fontItalic: false,
        textColor: "#ffffff",
        outlineColor: "rgba(0,0,0,0.8)",
        outlineWidth: 4,
      };
      this._textState = {
        text: game.$gameMessage._texts.join("\n").replace(/\\/g, "\x1b"),
      };
    }
  };
  const tiles = game.document.createElement("canvas");
  tiles.width = 768;
  tiles.height = 768;
  const tileContext = tiles.getContext("2d");
  tileContext.fillStyle = "#229944";
  tileContext.fillRect(48, 0, 48, 48);
  const faces = game.document.createElement("canvas");
  faces.width = 576;
  faces.height = 288;
  const faceContext = faces.getContext("2d");
  faceContext.fillStyle = "#2244cc";
  faceContext.fillRect(0, 0, 576, 288);
  faceContext.fillStyle = "#cc4422";
  faceContext.fillRect(288, 0, 144, 144);
  game.ImageManager.loadFace = () => ({ isReady: () => true, canvas: faces });
  game.Bitmap = {
    load: (url) => ({
      isReady: () => true,
      canvas: url.indexOf("/faces/") >= 0 ? faces : tiles,
    }),
  };
  game.ImageManager.loadTileset = () => ({
    isReady: () => true,
    canvas: tiles,
  });
  game.Tilemap = function () {};
  game.Tilemap.prototype._addTile = function (layer, id, x, y) {
    if (id) layer.addRect(5, (id % 8) * 48, 0, x, y, 48, 48);
  };
  game.Tilemap.prototype._addShadow = function (layer, bits, x, y) {
    if (bits) layer.addRect(-1, 0, 0, x, y, 48, 48);
  };
  game.$dataTilesets = [
    null,
    { tilesetNames: ["", "", "", "", "", "Mock"], flags: [] },
  ];
  game.$dataMap = {
    width: 30,
    height: 10,
    data: new Array(300).fill(1),
    events: [null, { id: 1, name: "Door", x: 5, y: 4, pages: [] }],
  };
  Object.assign(game.$gameMap, {
    tilesetId: () => 1,
    tileWidth: () => 48,
    tileHeight: () => 48,
    isPassable: () => true,
    _events: [
      null,
      { _eventId: 1, x: 5, y: 4, _realX: 5, _realY: 4, _moveType: 0 },
    ],
    events() {
      return this._events.filter(Boolean);
    },
  });
  Object.assign(game.$gamePlayer, {
    x: 3,
    y: 3,
    setPosition(x, y) {
      this.x = x;
      this.y = y;
    },
    center() {},
    makeEncounterCount() {},
  });
  const battlePage = {
    list: [
      { code: 301, parameters: [0, 1, true, false] },
      { code: 0, parameters: [] },
    ],
  };
  Object.assign(game.$gameMap._events[1], {
    _pageIndex: 0,
    page: () => battlePage,
    event: () => ({ name: "Guard event" }),
    start() {
      game.__fixtureEventStarts = (game.__fixtureEventStarts || 0) + 1;
    },
  });
  game.$dataTroops = [
    null,
    { id: 1, name: "Guard troop", members: [{ enemyId: 1 }], pages: [] },
  ];
  game.$gameTroop.troop = function () {
    return game.$dataTroops[this._troopId];
  };
  game.BattleManager.setup = function (id) {
    game.$gameTroop._troopId = id;
    game.$gameTroop._enemies = [];
    game.__fixtureBattleStarts = (game.__fixtureBattleStarts || 0) + 1;
  };
  game.ConfigManager = {
    alwaysDash: false,
    commandRemember: false,
    bgmVolume: 80,
    bgsVolume: 80,
    meVolume: 80,
    seVolume: 80,
    customOption: false,
    save() {},
  };
  game.Rectangle = class {
    constructor(x, y, width, height) {
      Object.assign(this, { x, y, width, height });
    }
  };
  game.Window_Options = class {
    constructor() {
      this._list = [
        { name: "Custom Game Toggle", symbol: "customOption", enabled: true },
      ];
    }
    getConfigValue(symbol) {
      return game.ConfigManager[symbol];
    }
    changeValue(symbol, value) {
      game.ConfigManager[symbol] = value;
    }
    deactivate() {}
    destroy() {}
  };
  game.DataManager.makeSaveContents = () => ({ gold: game.$gameParty.gold() });
  game.DataManager.extractSaveContents = () => {};
  game.DataManager.setupNewGame = () => {};
}
