// RPG MV API : https://kinoar.github.io/rmmv-doc-web/index.html

// import 'https://cdn.jsdelivr.net/npm/vue@2.x/dist/vue.js'
// import 'https://cdn.jsdelivr.net/npm/vuetify@2.x/dist/vuetify.js'

import "../libs/vue.js";
import "../libs/vuetify.js";

import { initializeCheatDiagnostics } from "../js/runtime/CheatDiagnostics.js";
import { createCheatApp } from "../js/ui/CheatApp.js";
import { getFeatureRuntime } from "../js/runtime/FeatureRuntime.js";
import { waitForEngine } from "../js/runtime/GameStartup.js";
import { isMvProject } from "../js/runtime/RuntimeEnv.js";
import MainComponent from "../MainComponent.js";

function markCheatStarted() {
  try {
    if (typeof window !== "undefined") {
      window.__cheatStarted = true;
      if (window.__cheatBoot) {
        window.__cheatBoot.started = true;
        window.__cheatBoot.phase = "started";
      }
      var banner = document.getElementById("cheat-boot-warning");
      if (banner && banner.parentNode) {
        banner.parentNode.removeChild(banner);
      }
    }
  } catch (e) {
    // ignore - flagging start is best effort
  }

  try {
    if (typeof console !== "undefined" && console.log) {
      console.log("[Cheat] cheat UI started");
    }
  } catch (e) {
    // ignore
  }
}

function setBootPhase(phase) {
  try {
    if (typeof window !== "undefined" && window.__cheatBoot) {
      window.__cheatBoot.phase = phase;
    }
  } catch (e) {
    // ignore - boot status is best effort
  }
}

function reportCheatStartFailure(error) {
  var message = "cheat UI failed to mount";
  try {
    message = (error && (error.stack || error.message)) || String(error);
  } catch (e) {
    // ignore
  }

  try {
    if (typeof console !== "undefined" && console.error) {
      console.error("[Cheat] " + message);
    }
  } catch (e) {
    // ignore
  }

  try {
    if (typeof window !== "undefined" && window.__cheatBoot) {
      window.__cheatBoot.error = String(message);
    }
  } catch (e) {
    // ignore
  }
}

export function startOverlay() {
  initializeCheatDiagnostics("overlay");

  // MZ loads cheat/init/import.js from index.html before js/main.js has fetched
  // rmmz_core.js/rmmz_managers.js. Mounting right away makes MainComponent's
  // created() hook touch TouchInput (and the watcher read $dataSystem) before
  // those globals exist. MV loads the cheat from main.js after its core
  // scripts, so it never sees this. Wait for the engine globals; MZ also waits
  // for the deferred plugin scripts to finish. The overlay stays hidden until
  // the game is ready.
  setBootPhase("waiting-for-engine");

  var engineReady = isMvProject()
    ? waitForEngine(window, 60000, { requireDocumentComplete: false })
    : waitForEngine(window);

  return engineReady
    .then(function () {
      setBootPhase("mounting");
      // Match the old version's dark look by default (pop-out + preview use
      // dark:true). Saved Appearance settings win when present; fresh installs
      // fall back to dark.
      createCheatApp({
        Vue,
        Vuetify,
        components: { MainComponent },
        // MainComponent's created() hook builds the runtime, so resolve
        // lazily: the first panel that mounts reads the installed object.
        resolveRuntime: () => getFeatureRuntime(),
      }).$mount("#app");
      markCheatStarted();
    })
    .catch(function (error) {
      setBootPhase("failed");
      reportCheatStartFailure(error);
      throw error;
    });
}

if (!window.__cheatCompactMode) {
  // The watchdog surfaces the failure banner; avoid an unhandled rejection.
  startOverlay().catch(function () {});
}
