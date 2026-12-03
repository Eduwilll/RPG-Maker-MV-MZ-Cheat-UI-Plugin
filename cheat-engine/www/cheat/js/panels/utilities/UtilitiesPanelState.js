// @ts-check

/**
 * Read-only snapshot for the Utilities panel.
 *
 * The panel may run in the separate cheat window, so the caller passes the
 * game window that owns the RPG Maker globals. This module stays free of Vue
 * and of live-object caching: every call rebuilds plain rows.
 *
 * @param {any} game game window that owns `$gameScreen`, `$gameTimer` and `AudioManager`
 * @returns {{
 *   gameReady: boolean,
 *   pictures: Array<{
 *     realId: number,
 *     id: number,
 *     battle: boolean,
 *     name: string,
 *     origin: number,
 *     originLabel: string,
 *     x: number,
 *     y: number,
 *     opacity: number,
 *     opacityPercent: number,
 *     scaleX: number,
 *     scaleY: number
 *   }>,
 *   pictureSignature: string,
 *   timerSeconds: number,
 *   timerWorking: boolean,
 *   bgm: string,
 *   bgs: string,
 *   me: string,
 *   seCount: number
 * }}
 */
export function readUtilitiesState(game) {
  if (!game) {
    return emptyState();
  }

  const screen = game.$gameScreen;
  const pictures = readPictureRows(screen);
  const timer = game.$gameTimer;
  const frames = timer ? Number(timer._frames) || 0 : 0;
  const audio = game.AudioManager;

  return {
    gameReady: !!screen,
    pictures,
    pictureSignature: pictureSignature(pictures),
    timerSeconds: Math.ceil(frames / 60),
    timerWorking: !!(timer && timer._working),
    bgm: audioName(audio, "_currentBgm"),
    bgs: audioName(audio, "_currentBgs"),
    me: audioName(audio, "_currentMe"),
    seCount: readSeCount(audio),
  };
}

/**
 * List every active picture, including battle pictures.
 *
 * RPG Maker stores map pictures at 1..max and battle pictures at
 * max+1..max*2. The event-command ids shown to users restart at 1 for each
 * scene, so the row keeps both the real slot and the authored id.
 *
 * @param {any} screen
 * @returns {Array<any>}
 */
export function readPictureRows(screen) {
  if (!screen || !Array.isArray(screen._pictures)) {
    return [];
  }

  const max =
    typeof screen.maxPictures === "function"
      ? Number(screen.maxPictures()) || 100
      : 100;
  const rows = [];

  for (let realId = 1; realId <= max * 2; realId += 1) {
    const picture = screen._pictures[realId];
    if (!picture || !picture._name) {
      continue;
    }

    const battle = realId > max;
    const opacity = Number(picture._opacity);
    const scaleX = Number(picture._scaleX);
    const scaleY = Number(picture._scaleY);
    const origin = Number(picture._origin) || 0;

    rows.push({
      realId,
      id: battle ? realId - max : realId,
      battle,
      name: String(picture._name),
      origin,
      originLabel: origin === 1 ? "Center" : "Upper left",
      x: Number(picture._x) || 0,
      y: Number(picture._y) || 0,
      opacity: Number.isFinite(opacity) ? opacity : 255,
      opacityPercent: Math.round(
        (Number.isFinite(opacity) ? opacity : 255) / 2.55,
      ),
      scaleX: Number.isFinite(scaleX) ? scaleX : 1,
      scaleY: Number.isFinite(scaleY) ? scaleY : 1,
    });
  }

  return rows;
}

/**
 * @returns {any}
 */
function emptyState() {
  return {
    gameReady: false,
    pictures: [],
    pictureSignature: "",
    timerSeconds: 0,
    timerWorking: false,
    bgm: "",
    bgs: "",
    me: "",
    seCount: 0,
  };
}

/**
 * A stable, cheap comparison key so a one-second poll does not replace the
 * picture array when nothing changed.
 *
 * @param {Array<any>} rows
 * @returns {string}
 */
function pictureSignature(rows) {
  return rows
    .map((row) =>
      [
        row.realId,
        row.name,
        row.origin,
        row.x,
        row.y,
        row.opacity,
        row.scaleX,
        row.scaleY,
      ].join(":"),
    )
    .join("|");
}

/**
 * @param {any} audio
 * @param {string} key
 * @returns {string}
 */
function audioName(audio, key) {
  const value = audio && audio[key];
  return value && value.name ? String(value.name) : "";
}

/**
 * @param {any} audio
 * @returns {number}
 */
function readSeCount(audio) {
  if (!audio || !Array.isArray(audio._seBuffers)) {
    return 0;
  }
  return audio._seBuffers.length;
}
