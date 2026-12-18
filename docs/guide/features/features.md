# Features

This page is the quick reference for the main panels and tools exposed by the cheat UI.

## Open the cheat UI

Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to toggle the main overlay. By default it appears in the upper-right corner of the game window and stays semi-transparent until you hover over it.

You can rebind that shortcut from the [Shortcuts](/guide/features/shortcuts) page.

## Find a feature

Press **Ctrl+P**, or choose **Find a Feature** in the sidebar. Search panels,
settings, and your configured shortcuts. Use Up/Down and Enter to navigate, or
click a result. Setting results scroll to and highlight the relevant control.

![Find a feature dialog with search results](../../public/images/find-a-feature.png)

## Enemy, skill, and class editors

The **Enemies**, **Skills**, and **Classes** panels expose structured editors for
enemy parameters/actions/rewards, skill costs/success/damage/effects, and class
parameter curves/EXP/level-up skills/traits. Edit a draft, choose **Apply**, then
save the game to keep the changes. **Discard Draft** reloads current values;
**Reset to Original** removes that record's override, taking effect permanently
for the slot when you save again.

Changes are isolated to each save. Original `data/*.json` files are never written.
Older saves without overrides work normally. Uninstalling the cheat leaves saves
loadable, but overridden database behavior requires the cheat to be installed.
Class level-up rule edits do not retroactively learn or forget actor skills.

Search names or IDs in the left-hand list, then edit the selected record on the
right. Skills separate **Costs & targeting**, **Damage**, and **Effects**;
classes separate **Parameters**, **Progression**, and **Traits**. Enemy records
separate parameters, actions/traits, and battle tools. Switching sections keeps
your draft. The action bar shows **Unapplied changes** until you apply or discard
them; **Original values** contains the confirmed reset action.

Damage formulas are RPG Maker JavaScript. They are stored as text, not evaluated
as a preview; invalid formulas can fail when the game uses the skill.

![Skills panel with costs, damage and effects sections](../../public/images/skill-panel.png)

The enemy panel also starts existing troops or temporary custom rosters and can
summon reinforcements during safe battle phases. Starting an encounter is blocked
while another battle, map event, message, or transfer is active. Unsupported battle
renderers show a reason instead of forcing a mutation. Third-party battle systems
still require testing in the actual game. See
[Plugin Compatibility](/guide/plugins/compatibility) for tested plugin families
and known limits.

Enemy records also offer **Profile** in the inspector header. It opens the same
read-only sheet with the enemy battler artwork, description, base parameters,
EXP and gold rewards, drops, actions and traits. The sheet reads the applied
game record, not an unapplied editor draft, so apply changes before opening it
when you want to review them. Close it with **Escape**, the close control or the
footer button, then continue editing.

![Enemy profile sheet with battler artwork, parameters and rewards](../../public/images/enemies-profile-panel.png)

## Collectible database cards

Hover, focus, or click names for **items, weapons, armors, skills, and classes**
in the item tables, actor skill picker, and database editor. Each one opens a
trading-card style sheet instead of a plain popover:

- The **front** shows the icon or class emblem, name, type, a rarity ribbon when
  the record carries rarity metadata, the most useful stats, a short
  description, trait and effect chips with their state/skill icons, and a
  quick-facts grid (scope, occasion, hit type, speed, success, repeat, TP gain,
  sell value, animation, and class progression).
- The **back** holds the full description plus the applicable sections: use and
  restrictions, parameter curves, effects, traits, damage formula, price, and
  learnable skills for classes.
- **Click** the card, press **Enter**, or use the **Show details / Show front**
  button to flip it. **Escape** closes the card and returns focus to the name.
  Hovering keeps a card open; clicking or focusing pins it until you close it.

Cards stay inside the viewport at any window size, never cover the whole screen,
and respect reduced-motion preferences. Only documented RPG Maker fields are
shown; missing data is omitted rather than invented. Descriptions and formulas
are displayed as text, never executable HTML. Actor, enemy, and state tooltips
keep their compact popovers.

<div class="shot-grid">
  <figure class="shot-card">
    <img src="../../public/images/item-card-hover-panel.png" alt="Item collectible card opened over the Items table">
    <figcaption>Item card with stats, chips and quick facts</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/skill-card-hover-panel.png" alt="Skill collectible card opened over the Skills panel">
    <figcaption>Skill card with costs, damage and effects</figcaption>
  </figure>
</div>

## Utilities

**Utilities** collects cleanup actions that normally need an event or a save
reload:

- **Pictures**: every active map or battle picture with its authored id,
  position, origin and opacity. Erase one picture or all of them. A picture an
  event is currently showing does not return until that event runs again.
- **Screen effects**: clear fade, tone, flash, shake or weather individually or
  together. Screen zoom is left untouched.
- **Audio**: see the current BGM, BGS and ME, stop one channel, or silence
  everything including sound effects.
- **Game timer**: read the remaining time and set whole seconds, running or
  stopped. The old timer lock is gone; this sets the timer once.

![Utilities panel with pictures, screen effects, audio and game timer controls](../../public/images/utilities-panel.png)

Battle pictures are listed separately from map pictures and use the id the
event command shows (1-100 in each scene), even though the engine stores them in
one shared slot list.

## Locks and favorites

Use the star and lock buttons beside inventory quantities, gold, variables,
switches, and actor states. Favorites stay above normal rows while respecting
search/filter choices and the selected ordering within each group.

Locks/favorites are game-local, persist across save slots, and never enter portable
settings profiles. Missing targets are disabled with diagnostics and remain removable.
There is no separate review panel; manage locks and favorites from the star and
lock buttons on the value rows.

## Message log

![Message Log panel](../../public/images/message-log-panel.png)

Press **Ctrl+H** to read and search the latest 1,000 captured dialogue entries,
including speaker/map metadata where available. Refresh, Export and Clear sit in
the panel header; search, log font, text size and reset share one compact toolbar.
History fills the remaining panel height and scrolls on its own, so long sessions
stay readable at small overlay sizes. Export plain text or clear the history
without dismissing the game's current message. New game/load clears the history.
Text shown before the cheat initialized and arbitrary plugin-drawn text cannot be
recovered.

## Game options

**Settings > Game Options** includes Always Dash, Remember Commands, and the four
volume controls. Discoverable game-specific options appear first. Complex or
disabled plugin options remain read-only; if discovery fails, standard options
still work. Only values changed here are included in the options portion of a
[portable settings backup](/guide/features/sharing-settings).

## General panel

![General panel](../../public/images/overlay-general.png)

Utility controls that affect the running game immediately.

| Feature | What it does |
| --- | --- |
| Force Save | Bypasses game-level save restrictions so you can save where the game normally blocks it |
| Mouse Teleport | Lets you jump by clicking the map when the toggle is enabled |
| Debug Console | Opens NW.js developer tools for inspection and debugging |
| Debug Menu | Opens the built-in RPG Maker debug menu |
| Pop Out Window | Moves the cheat UI into a separate standalone window in NW.js |

![General panel in the separate cheat window](../../public/images/general-popout-panel.png)

## Stats panel

Change live party values without opening built-in game menus.

| Field | What it affects |
| --- | --- |
| HP / MP | Current and max values for party members |
| Gold | Party gold amount |
| Movement speed | Walk and run speed behavior |
| Level | Actor level adjustments |

## Items panel

![Items panel with search, filters, quantities and locks](../../public/images/item-panel.png)

- Search for items by name.
- Add or remove items, weapons, and armors.
- Set quantities directly instead of editing through event commands.

## Variables panel

Read and update game variables by name or ID. This is useful for event flags, progression values, and debugging route-specific behavior.

## Switches panel

Toggle boolean game switches in real time. Search helps when games have hundreds of named switches.

## Map and teleport tools

| Feature | What it does |
| --- | --- |
| Save location | Stores current map ID and coordinates |
| Recall location | Returns you to a saved point |
| Manual teleport | Moves you to entered map and coordinate values |
| No Clip | Lets the player move through blocked terrain |

### Map / Minimap

![Map and minimap panel](../../public/images/map-minimap-panel.png)

The **Map / Minimap** page and floating minimap use the same interactive map.
Controls sit on the artwork: drag to pan, scroll or use **+ / -** to zoom,
**Follow player** to track your character, and **Fit whole map** for an overview.
The canvas also accepts arrow keys for panning, **F** to follow and **0** to fit.
Search locates NPCs, enemies, treasure and events by name or ID.

The full map defaults to **Realistic (live tiles)**, sharing the minimap's rendered
tile artwork. It preserves ground layers, autotile shapes, shadows and table edges,
with live player/event markers and character sprites. Choose **Radar (passability)** for the original
walkable/blocked grid. The display choice persists when reopening the panel.

Clicking inspects a location or marker; the selected card's explicit **Teleport**
button moves you there. Dragging never teleports. The player uses an animated
directional arrow (reduced-motion preferences disable its pulse). NPCs, enemies,
treasure and events have distinct labeled pins when game sprites are unavailable
or turned off. Live positions update with animation frames rather than a slow
polling interval, with settings, classification and artwork cached separately.
These interactions also work in the separate cheat window.

The selection card also offers **Analyze** for map events, **Open actor** for
the player and visible party followers, and **Save point** for any selected tile.
Actor links use the game's party identity, not guesses from an NPC name or sprite.
The controlled character keeps its directional arrow without an extra actor badge.
NPC and enemy event selections also offer **Actors...**, a searchable list of all
actor records, including non-party characters. Explicit actor IDs supplied by the
game open that actor directly; otherwise you choose the matching record. Selecting
one opens its editor without changing the event or recruiting the character.
An analyzed event and a visible party member can also link back to the map.

![Map event selection with Teleport, Actors, Analyze and Save point actions](../../public/images/map-minimap-event-panel.png)

Saved points have tag-specific pins for shops, bosses, checkpoints, NPCs, farming
and danger, with a generic marker for custom tags. **Layers & markers > Saved
points** hides or shows them on the full map and floating minimap.

<div class="shot-grid">
  <figure class="shot-card">
    <img src="../../public/images/map-minimap-popout.png" alt="Map and minimap panel in the separate cheat window">
    <figcaption>Map / Minimap in the separate cheat window</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/map-minimap-popout-panel.png" alt="Separate cheat window showing the map and Watch overlay beside the game">
    <figcaption>Map and Watch overlays beside the game</figcaption>
  </figure>
</div>

### Event Analyzer and Watch

**Event Analyzer** separates finding an event from inspecting it. Use **Facing**
for the object in front of you, **Nearby** for events ordered by distance, or
**Browse** for map, common and battle events. A facing event opens automatically
when available. Select another event in the left list to inspect it on the right;
other maps load on demand without entering them.

![Event Analyzer showing nearby events and the selected event details](../../public/images/event-analyser-panel.png)

The inspector has **Details**, **Switches & variables** and **Commands** views.
Details explains the trigger, page and conditions. Switches & variables exposes
editable live values, including map self switches; map-event references cover
all pages, not only the active page. Commands is a read-only execution tree by
default. To run commands, expand **Advanced: run game commands**, enable its Run
actions and confirm the action. Commands from another map cannot run until the
player travels there. Bulk map preloading is under **Browse > Data tools**.
**Watch** now contains only the saved watch list and its overlay/live controls;
add watched values from Variables and Switches as before.

**Map settings** includes display options and **Floating minimap settings** for
size, opacity, placement and mode. Search for Floating Minimap to jump there.
The older `minimap-panel` route still works for existing links.
**Refresh artwork** rebuilds the cached
map if a game plugin changes tiles in place. Missing/loading tileset images fall
back to radar with a status message. Plugin-specific lighting, weather, pictures
and screen effects are not reproduced in the full-map artwork.

### Map Layers

Use the on-map **Map layers** button to customize both views. These
preferences are saved for the game and shared with the separate cheat window.

- **Tile shadows / dimming** removes engine tile shadows from the cheat artwork.
- **Roofs / upper tiles** hides tiles marked as upper layers, independently of shadows.
- **NPCs**, **Enemies**, **Items / treasure**, **Other events** and **Player marker**
  control marker visibility. **Event names / IDs** enables labels.
- **Show actual NPC / event sprites** uses the game's loaded character images and
  current frame, facing and opacity. It is enabled by default. Turning it off
  restores lightweight category pins. Missing images fall back to pins.
- **Map background**, **Grid** and **Marker size** customize readability.
- **Reset map layers** restores the defaults without resetting other cheat settings.

For the floating minimap, **Show characters and event markers** must also be enabled.
It defaults on for new settings; a previously saved off preference is respected. Marker
categories use active event pages and bounded common-event references. Walking
NPCs are not assumed to be enemies. Rewards behind conditions are only hints;
custom script-only battles/pickups may remain unclassified. Changing pages or
erasing events updates the markers. No event commands are executed to classify them.

These controls change only cheat rendering. Shadows already painted into image
files, unmarked roof tiles, and custom plugin lighting/fog cannot be selectively
removed. The game's actual map, passability, lighting and events are untouched.
Custom child-sprite plugin effects and exact roof occlusion are not reproduced.
Loaded engine bitmaps, including composite/encrypted character art, stay in the
game realm; fallback sheets load privately and never paint into old map canvases.

### Dialogue Names And Portraits

Message Log (`Ctrl+H`) resolves actor/party names, variables, currency and common
MV/MZ/YEP presentation codes into readable text. Speaker labels and portraits are
snapshotted when the message enters the queue, so later changes do not rewrite
history. The normal message renderer can update a captured batch with localized
text without running plugin escape evaluators a second time. It recognizes explicit speaker names/name boxes and unambiguous actor
portraits; a character mentioned in narration is not automatically its speaker.

Termina's icon-letter headings resolve unique actor names such as Marina; unknown
speakers retain their original icon and name suffix. Dialogue uses the game's font
by default, even when the rest of the cheat uses its default font.

Only confirmed player responses enter the log, labeled **Chosen response** with
the current party leader's name and portrait. Unchosen options and cancelled
prompts are not recorded. Without a known leader, the label is **Player**, not the
previous NPC. Choice menus can also represent actions rather than spoken lines.

Decorative name initials retain the game's original icon artwork while full names
remain searchable and available to assistive technology. When the normal message
window renders, the log snapshots its base font family, size, weight, italics,
text color and outline. The log displays dialogue at **Default (16 px)** rather
than copying the larger game-window size. Select **Custom** text size for a
12-40px value. **Log font** switches between the default **Game font** and
**Plugin font (fallback)** if a game's font does not render correctly. This fallback
also overrides the overlay's global game-font preference within the log.

Preferences apply to existing and new displayed entries, persist per game, and
are shared with the separate window. **Reset text display** restores game font and
16px text without clearing dialogue or changing the game. Captured metadata is not
rewritten. Arbitrary inline plugin layout/effects are not replayed.

Portraits support encrypted assets and KC composite face sheets. For NPCs without
an actor face, an unambiguous visible picture with an authored portrait path
matching the speaker (such as Elderfield's `Portraits/Sam`) can be used. An unavailable
portrait displays a placeholder. Unknown custom escape codes remain visible rather
than executing plugin scripts. This affects captured history, not the game's
original dialogue windows, and applies to newly captured messages in the session.

## Battle tools

### Enemy Browser And Fight Actions

![Enemies panel with troop artwork](../../public/images/enemies-panel.png)

Enemies opens with **Troops** and **Enemy records** views. **Troops** groups heads,
limbs and other members under their authored database troop, including initially
hidden members. Troop variants stay separate. The representative artwork prefers
the enemy's head over torso and limbs, so cards stay recognizable; the name is a
display aid, not an invented parent pointer. **Start Troop** launches the original
troop with its placements and battle-event pages; confirm the story-side-effect
warning first. **Enemy records** retains the per-record editor. Within a troop,
**Members** shows its composition and **Map events** contains matching original
event actions, separate from the standalone **Start Troop** action.

The Enemies editor uses game battler artwork and available descriptions. Hover or
focus an enemy label to see parameters, actions, traits, base EXP/gold and base drop
chances. Difficulty settings, party bonuses and game plugins can change actual
rewards. Descriptions are not invented when the game does not provide one.

- **Start Battle Here** creates a standalone encounter at your current location.
  It does not run the original map event or move the player. Normal combat rewards
  and defeat still apply.
- **Run Map Event** starts a confirmed matching event on the current map through
  the normal event interpreter. It preserves its dialogue, branches and battle
  callbacks, but may also change story flags, consume items or transfer the player.
  Save first. Conditional branches may not actually enter combat.

Matching uses active pages, resolvable troop commands and common-event references,
not names or sprite guesses. Script-only battles may not be identifiable. Both
actions require an idle, stable map session and recheck availability on confirmation.

![Battle Panel](../../public/images/hp-mp-battle-panel.png)

| Feature | What it does |
| --- | --- |
| Force victory | Ends the battle as a win |
| Force defeat | Triggers defeat immediately |
| Force escape | Leaves the battle as an escape |
| Force abort | Ends the battle without normal completion flow |
| Fill party TP | Sets party TP to max |
| Fill enemy TP | Sets enemy TP to max |
| Set party HP | Pushes party HP to low or full values |
| Set enemy HP | Pushes enemy HP to low or full values |

## Game Artwork And Actor Management

![Actors panel with party roster and detailed actor editor](../../public/images/actors-panel.png)

Game icons appear beside items, weapons, armor, skills and status effects. Actor
portraits/sprites appear in actor lists, Stats/Level and health tables. Click a
known actor portrait to open that actor's detailed editor. Unknown NPC portraits
remain display-only. Missing artwork uses a neutral placeholder.

The Actors editor includes confirmed **Add to Party** / **Remove from Party**
actions alongside stats, skills and status effects. Recruitment can bypass story
progression; it does not override custom battle-party limits. Removing the last
party member is blocked. Stats/Level also offers a **+ Add party member** menu
beside its actor tabs, listing each recruitable actor with a portrait and a
confirmation prompt; the recruited actor is selected when they are in the visible
battle roster. **Party / Skills / Status** opens the same actor's detailed editor.

In **Actors**, search by name or ID and choose **All** or **Party** to filter the
roster. **Overview** contains identity, progression, and vitals; **Parameters**,
**Skills**, and **Status** keep their editing tools in focused sections. Actor
edits apply immediately, unlike database drafts. Save the game to keep them.

Choose **Profile** above the actor inspector to open a read-only **character
sheet**. The header shows the face portrait beside the map character sprite and
the side-view battler artwork when the game provides them. Biography comes
first, followed by compact vitals and EXP progress, attributes (including
plugin-extended parameters), equipment, learned skills, active states and
traits gathered from the actor, class, equipment and states. The sheet is a
snapshot for reference; it does not add editing controls. Close it with
**Escape**, the close control or the footer button, then use the editor sections
for changes.

![Actor profile sheet with face portrait, sprites, battler and progression](../../public/images/actors-profile-panel.png)

In **Skills**, type a name or ID to see matching rows immediately. **All**,
**Available**, and **Learned** filter the list. Use each row's **Learn** or
**Forget** action directly; no separate dropdown is required.

![Actor Skills editor with Learn and Forget actions and switch review](../../public/images/actors-skills-panel.png)

**Review switches** looks for native event links and skill-name matches. It
shows current ON/OFF values, evidence, and whether a match is verified only by
name or linked by event commands. This is not a guaranteed activation recipe:
events may check for OFF, change a flag temporarily, or use plugin scripts that
cannot be traced statically. **Scan all maps** extends the current-map/common-
event scan without entering maps or running commands. It can be stopped, and
unreadable maps or safety limits are reported.
Closest name matches appear first; **Show other event conditions** reveals
additional learning-path flags, which may control actor selection or story logic
rather than the skill itself.

Learning a skill never automatically enables switches. Individual switch changes
require confirmation because they are global and may affect story progress or
other actors. If the value or loaded session changes before confirmation, review
it again. Save a backup first.

## Appearance, themes and transparency

![Appearance panel with interface language, window size, opacity, accent colors and theme controls](../../public/images/appearance-en.png)

Under Appearance, **Use game font in cheat UI** optionally uses the game's fonts
without changing the game itself. It is off by default and retains a readable
fallback. The same panel holds the window opacity slider (90% by default, fully
opaque while hovered), the dark/light switch and the accent color swatches used
for selections and primary actions. **Color theme** offers **Current** (the slate
design) and **Legacy** (the older charcoal-gray Material colors), keeping the
compact layout in both. Dark/light mode and accent color remain independent; the
labeled **Default** swatch restores the released blue. Saved colors are honored.
Panel actions, status text, chips, snackbars and focus rings follow the active
theme, and focus rings brighten or darken the chosen accent so they stay visible
on both palettes. The color-theme choice persists, is included in settings
export/import, and synchronizes with the separate cheat window.

<div class="shot-grid">
  <figure class="shot-card">
    <img src="../../public/images/theme-light.png" alt="Cheat UI with the light color theme">
    <figcaption>Light mode keeps the same compact layout</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/theme-legacy-dark.png" alt="Cheat UI with the legacy charcoal theme">
    <figcaption>Legacy charcoal palette</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/overlay-opacity-25.png" alt="Cheat overlay at 25 percent opacity">
    <figcaption>25% opacity — the game stays readable underneath</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/overlay-opacity-75.png" alt="Cheat overlay at 75 percent opacity">
    <figcaption>75% opacity — a middle ground for busy maps</figcaption>
  </figure>
</div>

## Interface language

The cheat UI is available in English, Brazilian Portuguese, Spanish, French,
German, Russian, Polish, Turkish, Simplified Chinese, Japanese and Korean. The
Windows installer preselects the starting language and defaults it to the
installer language. Without that choice, the first launch follows the game's
language when it is one of these, otherwise it uses English.
Change it at any time under **Appearance > Language**; the choice is saved with
the plugin settings and applies to both the overlay and the separate window. The
interface language is independent of the translation feature's output language,
so the UI can stay in your language while the game text is translated into
another one.

The Appearance panel updates immediately in each bundled language:

<div class="shot-grid">
  <figure class="shot-card">
    <img src="../../public/images/appearance-en.png" alt="Appearance panel in English">
    <figcaption>English</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-pt.png" alt="Appearance panel in Brazilian Portuguese">
    <figcaption>Português (Brasil)</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-es.png" alt="Appearance panel in Spanish">
    <figcaption>Español</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-de.png" alt="Appearance panel in German">
    <figcaption>Deutsch</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-jp.png" alt="Appearance panel in Japanese">
    <figcaption>日本語</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-kr.png" alt="Appearance panel in Korean">
    <figcaption>한국어</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-pl.png" alt="Appearance panel in Polish">
    <figcaption>Polski</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-ru.png" alt="Appearance panel in Russian">
    <figcaption>Русский</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-tr.png" alt="Appearance panel in Turkish">
    <figcaption>Türkçe</figcaption>
  </figure>
  <figure class="shot-card">
    <img src="../../public/images/appearance-zh.png" alt="Appearance panel in Simplified Chinese">
    <figcaption>简体中文</figcaption>
  </figure>
</div>

## About and diagnostics

![About panel with runtime and game diagnostics](../../public/images/about-panel.png)

**Settings > About** summarizes the cheat version, view mode, runtime, game title,
engine, current scene and map, playtest state, language, NW.js and Chromium
versions. **Copy Summary** and **Copy Diagnostics** put the same details on the
clipboard for a bug report. The About panel is also the quickest way to confirm
that a FOSSIL game loaded the MZ build.

## Destination Previews And Layout

Select a map from Teleport's searchable list, choose a tile in the preview, then
press **Teleport here**. Drag to pan, scroll or use the zoom buttons, **Fit** to
see the whole map, and **Focus destination** to find the selected tile again.
Arrow keys fine-tune X/Y. **Map center** only selects the center; it does not move
the player until you press Teleport. **Save point** opens a separate naming/tag
form without crowding the preview. On smaller windows the map stacks below a
shorter list. Destination artwork retains native tile detail where memory allows,
without increasing the live minimap's normal rendering cost.

**Save Locations** previews the selected saved point on its map, including its
stored coordinates and other saved pins on that map. You can save your current
position or choose another tile in the preview. Choosing another tile creates
an unsaved draft, leaving the original saved place unchanged. Saved places can
be copied or deleted with confirmation. Existing locations remain available.
Previewing never enters the map or executes events; only explicit
teleport actions transfer the player. Missing files show an error, and
plugin-specific dynamic visuals may not appear in static destination artwork.

Resize the embedded cheat with its bottom-right handle, or focus the handle and
use arrow keys. Appearance also provides numeric overlay size fields and a reset
button. Size is saved and clamped to the available viewport. The separate native
window remains resizable and remembers its size. Both modes default to
**880 x 660** unless a custom size was previously saved; smaller screens clamp
the overlay to the available space. Appearance's reset restores the new default.

In Minimap, enable **Move minimap**, close the cheat overlay and drag its handle.
Arrow keys also move it; Escape on the handle ends Move mode. Position is saved
when dragging finishes. Existing custom X/Y fields and **Reset position** provide
non-drag alternatives. The minimap's cursor button enables panning and selection;
turn it off to keep gameplay click-through. Its tool buttons remain usable, and
opening settings temporarily enlarges the map without changing its saved size.

## Speed and encounter controls

- Speed multiplier ranges from `x0.1` to `x10`.
- Speed changes can apply globally or only in battle, depending on the selected setting.
- **Hold left Ctrl** for a moment to play at `x2` (or your current faster rate)
  while the key stays down. Release it to restore the previous speed and scene
  scope. You can keep walking and using other keys while boosted; a quick Ctrl
  shortcut that ends before the delay does not trigger it. Turn the gesture off
  under **General > Game Speed**.
- Encounter controls let you disable random encounters or force one immediately.

## Shortcuts panel

Bind custom key combinations for common actions such as:

- Quick save and quick load
- Save and load windows
- Toggle no-clip
- Edit party HP
- Edit enemy HP
- Return to title

See [Shortcuts](/guide/features/shortcuts) for the full shortcut workflow.

## Translate panel

![Translate panel with provider status, setup controls and tabs](../../public/images/translate-panel-content.png)

The translation system can batch-translate and cache multiple categories of game text.

| Capability | Details |
| --- | --- |
| Supported targets | Items, weapons, armors, actors, maps, system terms, variables, switches, and dialogue-related text |
| Backends | LibreTranslate, local LibreTranslate nodes, Ollama, OpenAI-compatible APIs, and Gemini-style endpoints |
| Cache behavior | Translations are stored locally so repeated strings do not need to be fetched again |
| Runtime application | Cached results are applied to game data and text rendering hooks during gameplay |

For setup instructions, continue to [Translation Usage](/guide/translation/translation-usage).
