import os
import shutil
import argparse
import json
import subprocess
import sys
from main import (
    GameTypes,
    CheatPaths,
    merge_directory,
    validate_required_paths,
    validate_source_layout,
)

sys.path.insert(
    0,
    os.path.abspath(
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "installer")
    ),
)
from core import GameTarget, GameType, ensure_mz_html_bootstraps

EPHEMERAL_RUNTIME_DIRS = ['cheat-settings']

# Bundle-only mode ships the generated bundles plus everything they need at
# runtime that is not a source module: the bootstrap (import.js), the RPG Maker
# customization hook (customize_functions.js), the pop-out page (window.html +
# js/window-init.bundle.js), and the vendored libs, CSS and fonts. Every other
# .js under cheat/ is a source module that the bundles inline, so it must not be
# copied into a bundle-only target.
BUNDLE_ONLY_KEEP_TOPLEVEL = {'window.html'}
BUNDLE_ONLY_KEEP_INIT = {'import.js', 'customize_functions.js', 'setup.bundle.js'}
BUNDLE_ONLY_KEEP_DIRS = {'libs', 'css'}
BUNDLE_ONLY_KEEP_JS_FILES = {'window-init.bundle.js'}

SOURCE_OVERLAY_ENTRY = '__addScript("module", "cheat/init/setup.js");'
BUNDLE_OVERLAY_ENTRY = '__addScript("module", "cheat/init/setup.bundle.js");'
SOURCE_WINDOW_TAG = '<script type="module" src="./js/window-init.js"></script>'
BUNDLE_WINDOW_TAG = '<script type="module" src="./js/window-init.bundle.js"></script>'
SOURCE_WINDOW_ERROR = 'Failed to load js/window-init.js. Reinstall the cheat files.'
BUNDLE_WINDOW_ERROR = 'Failed to load js/window-init.bundle.js. Reinstall the cheat files.'


def replace_required(path, replacements):
    with open(path, 'r', encoding='utf-8') as rf:
        text = rf.read()
    for old, new in replacements:
        if old not in text:
            raise RuntimeError(f'Expected loader content not found in {path}: {old}')
        text = text.replace(old, new)
    with open(path, 'w', encoding='utf-8') as wf:
        wf.write(text)


def point_copied_loaders_at_bundles(dest):
    """Rewrite copied source loaders in a bundle-only target to load bundles.

    The source tree defaults to editable source entries; only the bundle-only
    copy switches to the generated setup.bundle.js and window-init.bundle.js.
    """
    replace_required(
        os.path.join(dest, 'init', 'import.js'),
        [(SOURCE_OVERLAY_ENTRY, BUNDLE_OVERLAY_ENTRY)],
    )
    replace_required(
        os.path.join(dest, 'window.html'),
        [
            (SOURCE_WINDOW_TAG, BUNDLE_WINDOW_TAG),
            (SOURCE_WINDOW_ERROR, BUNDLE_WINDOW_ERROR),
        ],
    )


def quote_cmd_arg(value):
    return '"' + value.replace('"', '\\"') + '"'


def copy_bundle_only_tree(src, dest):
    """Copy cheat/ into a bundle-only target.

    Keeps the bootstrap (init/import.js), the customization hook
    (init/customize_functions.js), the generated overlay bundle
    (init/setup.bundle.js), the pop-out page with its generated bundle
    (window.html + js/window-init.bundle.js), and the vendored libs/css/fonts.
    The copied import.js and window.html loaders are rewritten to load those
    bundles. Every other .js is a source module inlined into a bundle, so it is
    excluded; the game can only execute the generated bundles for plugin code.
    """
    copied = 0
    for root, dirs, files in os.walk(src):
        rel_root = os.path.relpath(root, src)
        rel_root = "" if rel_root == "." else rel_root
        parts = [] if rel_root == "" else rel_root.split(os.sep)

        # Prune directories that are pure source modules or not needed at runtime.
        if parts == []:
            dirs[:] = [
                d for d in dirs
                if d in BUNDLE_ONLY_KEEP_DIRS or d in ("init", "js")
            ]
        elif parts == ["js"]:
            dirs[:] = []  # only window-init.bundle.js is kept, directly under js/
        else:
            dirs[:] = [
                d for d in dirs
                if parts[0] in BUNDLE_ONLY_KEEP_DIRS
            ]

        for name in files:
            if parts == ["init"]:
                keep = name in BUNDLE_ONLY_KEEP_INIT
            elif parts == ["js"]:
                keep = name in BUNDLE_ONLY_KEEP_JS_FILES
            elif parts == []:
                keep = name in BUNDLE_ONLY_KEEP_TOPLEVEL
            elif parts[0] in BUNDLE_ONLY_KEEP_DIRS:
                keep = True
            else:
                keep = False
            if not keep:
                continue
            dest_dir = os.path.join(dest, rel_root) if rel_root else dest
            os.makedirs(dest_dir, exist_ok=True)
            shutil.copy2(os.path.join(root, name), os.path.join(dest_dir, name))
            copied += 1
    point_copied_loaders_at_bundles(dest)
    print(f"  Copied {copied} bundle-only files to {dest}")


class DevPaths:
    def __init__(self, game_path):
        self.game_path = os.path.abspath(game_path)
        
        # Detect MV vs MZ based on core files
        # MZ: root/js/rmmz_core.js
        # MV: root/www/js/rpg_core.js  OR  root/js/rpg_core.js
        
        if os.path.exists(os.path.join(self.game_path, 'js', 'rmmz_core.js')):
            self.game_type = GameTypes.MZ
            self.root = self.game_path
        elif os.path.exists(os.path.join(self.game_path, 'www', 'js', 'rmmz_core.js')):
            self.game_type = GameTypes.MZ
            self.root = os.path.join(self.game_path, 'www')
        elif os.path.exists(os.path.join(self.game_path, 'www', 'js', 'rpg_core.js')):
            self.game_type = GameTypes.MV
            self.root = os.path.join(self.game_path, 'www')
        elif os.path.exists(os.path.join(self.game_path, 'js', 'rpg_core.js')):
            self.game_type = GameTypes.MV
            self.root = self.game_path
        elif os.path.exists(os.path.join(self.game_path, 'game', 'js', 'rmmz_core.js')):
            self.game_type = GameTypes.MZ
            self.root = os.path.join(self.game_path, 'game')
        elif os.path.exists(os.path.join(self.game_path, 'game', 'js', 'rpg_core.js')):
            self.game_type = GameTypes.MV
            self.root = os.path.join(self.game_path, 'game')
        else:
            raise Exception(f"Could not detect RPG Maker MV or MZ at {game_path}. \nEnsure the path contains 'js/rmmz_core.js' (MZ) or 'js/rpg_core.js' (MV).")
            
        script_dir = os.path.dirname(os.path.abspath(__file__))
        self.source_root = os.path.abspath(os.path.join(script_dir, '..', 'cheat-engine', 'www'))
        self.source = CheatPaths(self.source_root)
        self.target = CheatPaths(self.root)


def validate_dev_sync_install(paths, require_source_entry=True):
    required = [
        os.path.join('cheat', 'init', 'import.js'),
        os.path.join('cheat', 'init', 'setup.bundle.js'),
        os.path.join('cheat', 'js', 'window-init.bundle.js'),
        os.path.join('cheat', 'window.html'),
        os.path.join('js', 'main.js'),
        'cheat-version-description.json',
    ]
    if require_source_entry:
        # Default (junctioned) sync also exposes the source modules; bundle-only
        # sync deliberately ships only the bundle, so these are optional there.
        required.insert(1, os.path.join('cheat', 'init', 'setup.js'))
        required.append(os.path.join('cheat', 'CheatModal.js'))
        required.append(os.path.join('cheat', 'MainComponent.js'))
    validate_required_paths(
        paths.target.root_dir,
        required,
        'Dev-sync target',
    )

    cheat_dir = paths.target.get_cheat_source_path()
    with open(os.path.join(cheat_dir, 'init', 'import.js'), 'r', encoding='utf-8') as rf:
        import_js = rf.read()
    with open(os.path.join(cheat_dir, 'window.html'), 'r', encoding='utf-8') as rf:
        window_html = rf.read()
    if require_source_entry:
        if SOURCE_OVERLAY_ENTRY not in import_js or BUNDLE_OVERLAY_ENTRY in import_js:
            raise RuntimeError(
                'Dev-sync target import.js does not load the overlay source entry (setup.js).'
            )
        if SOURCE_WINDOW_TAG not in window_html or BUNDLE_WINDOW_TAG in window_html:
            raise RuntimeError(
                'Dev-sync target window.html does not load the pop-out source entry (window-init.js).'
            )
    else:
        if BUNDLE_OVERLAY_ENTRY not in import_js or SOURCE_OVERLAY_ENTRY in import_js:
            raise RuntimeError(
                'Bundle-only dev-sync target import.js does not load setup.bundle.js.'
            )
        if BUNDLE_WINDOW_TAG not in window_html or SOURCE_WINDOW_TAG in window_html:
            raise RuntimeError(
                'Bundle-only dev-sync target window.html does not load window-init.bundle.js.'
            )

    main_js_path = os.path.join(paths.target.get_js_source_path(), 'main.js')
    with open(main_js_path, 'r', encoding='utf-8') as rf:
        main_js = rf.read()

    if 'cheat/init/import.js' not in main_js:
        raise RuntimeError(
            'Dev-sync target main.js is missing the cheat bootstrap import path.'
        )

    if paths.game_type == GameTypes.MZ:
        for html_name in ('index.html', 'FOSSILindex.html'):
            html_path = os.path.join(paths.root, html_name)
            if not os.path.exists(html_path):
                continue
            with open(html_path, 'r', encoding='utf-8') as rf:
                if 'cheat/init/import.js' not in rf.read():
                    raise RuntimeError(
                        f'Dev-sync target {html_name} is missing the cheat bootstrap import. '
                        'FOSSIL-based games boot from FOSSILindex.html instead of js/main.js.'
                    )

def find_test_games(game_type):
    """
    Find potential RPG Maker games in test directories.
    Returns a list of absolute paths.
    """
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(script_dir, '..'))
    
    type_name = "MZ" if game_type == GameTypes.MZ else "MV"
    
    search_paths = [
        # Priority 1: Specific 'game' subfolder in initialization folder
        os.path.join(project_root, 'cheat-engine', 'www', '_cheat_initialize', type_name.lower(), 'game'),
        # Priority 2: Subfolders in tests/MZ or tests/MV
        os.path.join(project_root, 'tests', type_name),
    ]
    
    found_games = []
    
    for base in search_paths:
        if not os.path.exists(base):
            continue
            
        # If the base itself is a game root (Priority 1)
        try:
            DevPaths(base)
            found_games.append(base)
            # If we found a game at Priority 1, we stop searching further for this type
            return found_games 
        except:
            pass
            
        # Otherwise, scan subdirectories (Priority 2)
        if os.path.isdir(base):
            for item in os.listdir(base):
                full_path = os.path.join(base, item)
                if os.path.isdir(full_path):
                    try:
                        # Check if it's a valid RPG Maker game
                        # We don't need to assign it, just see if it raises an error
                        DevPaths(full_path)
                        found_games.append(full_path)
                    except:
                        # Might be a nested folder (like MV Dusk/www)
                        # We check one level deeper for rmmz_core.js or rpg_core.js
                        pass

    return found_games

def select_game_interactively(game_paths, type_name):
    """
    Prompts the user to select a game from a list.
    """
    if not game_paths:
        print(f"❌ No {type_name} games found in the expected test directories.")
        return None
        
    if len(game_paths) == 1:
        print(f"✅ Automatically selected only found {type_name} game: {os.path.basename(game_paths[0])}")
        return game_paths[0]
        
    print(f"\nMultiple {type_name} games detected:")
    for idx, path in enumerate(game_paths, 1):
        print(f"{idx}. {os.path.basename(path)} ({path})")
        
    while True:
        try:
            choice = input(f"\nSelect game for dev-sync (1-{len(game_paths)}): ")
            choice_idx = int(choice) - 1
            if 0 <= choice_idx < len(game_paths):
                return game_paths[choice_idx]
            print(f"Invalid selection. Please enter a number between 1 and {len(game_paths)}.")
        except ValueError:
            print("Please enter a valid number.")
        except KeyboardInterrupt:
            print("\nSync cancelled.")
            return None

def write_ui_locale(paths, locale):
    """Seed the persisted UI language for the synced test game.

    KeyValueStorage reads ``cheat-settings/kv-storage.json`` from the engine
    root, so the overlay starts in a deterministic language instead of
    auto-detecting the host. Existing unrelated settings are preserved.
    """
    settings_dir = os.path.join(paths.root, 'cheat-settings')
    settings_path = os.path.join(settings_dir, 'kv-storage.json')
    data = {}
    if os.path.isfile(settings_path):
        try:
            with open(settings_path, 'r', encoding='utf-8') as rf:
                loaded = json.load(rf)
            if isinstance(loaded, dict):
                data = loaded
        except (OSError, ValueError):
            data = {}
    data['ui.locale'] = locale
    os.makedirs(settings_dir, exist_ok=True)
    with open(settings_path, 'w', encoding='utf-8') as wf:
        json.dump(data, wf, ensure_ascii=False, indent=2)


def setup_dev_sync(game_path, version='vDEV-SYNC', bundle_only=False, locale='en'):
    try:
        paths = DevPaths(game_path)
    except Exception as e:
        print(f"Error: {e}")
        return

    validate_source_layout(paths.source)
    print(f"Detected {paths.game_type.name} game at {paths.game_path}")
    if bundle_only:
        print("Bundle-only mode: overlay and pop-out load the generated bundles, not source modules")

    for runtime_dir in EPHEMERAL_RUNTIME_DIRS:
        target_runtime_path = os.path.join(paths.root, runtime_dir)
        if os.path.exists(target_runtime_path):
            print(f"Removing persisted runtime directory: {target_runtime_path}")
            shutil.rmtree(target_runtime_path, ignore_errors=True)
    
    # 1. Inject Core JS (main.js)
    # This is the entry point that bootstraps the cheat
    init_js_path = os.path.join(paths.source.get_initialize_path(paths.game_type), 'js', 'main.js')
    target_js_path = os.path.join(paths.target.get_js_source_path(), 'main.js')
    
    print(f"Injecting {init_js_path} -> {target_js_path}")
    os.makedirs(os.path.dirname(target_js_path), exist_ok=True)
    shutil.copy2(init_js_path, target_js_path)

    # 1b. Patch HTML entry points (MZ only, FOSSIL-safe).
    # FOSSIL games boot from FOSSILindex.html (which FOSSIL regenerates from
    # index.html), bypassing js/main.js, so the bootstrap tag must live in the
    # HTML files. import.js guards against double injection in one document.
    if paths.game_type == GameTypes.MZ:
        installer_target = GameTarget(paths.game_path, paths.root, GameType.MZ)
        ensure_mz_html_bootstraps(installer_target, logger=print)
    
    # 2. Sync secondary files (libs, components, etc.)
    # We copy everything EXCEPT 'cheat' and 'js' which we handle specially
    for item in os.listdir(paths.source_root):
        if item in ['cheat', 'js', '_cheat_initialize', *EPHEMERAL_RUNTIME_DIRS]:
            continue
        
        src_item = os.path.join(paths.source_root, item)
        dst_item = os.path.join(paths.root, item)
        
        if os.path.isdir(src_item):
            merge_directory(src_item, dst_item)
        else:
            shutil.copy2(src_item, dst_item)

    # 3. Handle 'js' folder merges (bootstrap libraries like CheatModal.js)
    # Note: We don't symlink 'js' because it contains game-critical files 
    # but we sync our cheat-specific js files.
    merge_directory(paths.source.get_js_source_path(), paths.target.get_js_source_path())

    # 4. Publish the 'cheat' folder
    # Default is a junction so the source tree stays linked and the game runs
    # the source entries (setup.js and window-init.js) directly. Bundle-only
    # mode copies a filtered tree and rewrites its loaders to the generated
    # setup.bundle.js and window-init.bundle.js.
    cheat_src = paths.source.get_cheat_source_path()
    cheat_dst = paths.target.get_cheat_source_path()
    
    if os.path.exists(cheat_dst):
        print(f"Cleaning up existing cheat destination: {cheat_dst}")
        # On Windows, junctions are detected as directories but fail rmtree
        if os.path.islink(cheat_dst) or os.path.isdir(cheat_dst):
            try:
                # Try unlinking first (works for symlinks and some junctions)
                if os.path.islink(cheat_dst):
                    os.unlink(cheat_dst)
                else:
                    # For Windows Junctions, rmdir is often needed instead of rmtree
                    os.rmdir(cheat_dst)
            except OSError:
                # If it's a real directory with files, use rmtree
                shutil.rmtree(cheat_dst, ignore_errors=True)

    if bundle_only:
        print(f"Copying (bundle-only): {cheat_src} -> {cheat_dst}")
        copy_bundle_only_tree(cheat_src, cheat_dst)
    else:
        print(f"Linking: {cheat_src} <===> {cheat_dst}")
        print("  Source is linked for editing; the game loads setup.js and window-init.js.")
        print("  Press [F5] to reload after edits; no bundle rebuild is required.")

        # Use Junctions on Windows (/J) as they don't require Admin privileges 
        # in most local developer environments.
        if os.name == 'nt':
            command = f'mklink /J {quote_cmd_arg(cheat_dst)} {quote_cmd_arg(cheat_src)}'
            subprocess.run(command, shell=True, check=True)
        else:
            os.symlink(cheat_src, cheat_dst, target_is_directory=True)

    # 5. Version file
    with open(os.path.join(paths.root, 'cheat-version-description.json'), 'w') as wf:
        json.dump({'version': version}, wf, indent=2)

    # 6. Deterministic UI language for development. English is the default so
    # test runs do not depend on the host language; -pt/-es/-fr/-de/-ru/-pl/-tr/-zh/-ja/-ko
    # opt into the translated catalogs.
    write_ui_locale(paths, locale)

    validate_dev_sync_install(paths, require_source_entry=not bundle_only)
        
    print("\n" + "="*40)
    print("[SUCCESS] Dev-Sync setup complete!")
    print("="*40)
    print(f"UI language: {locale} (English by default; use -pt, -es, -fr, -de, -ru, -pl, -tr, -zh, -ja or -ko for translations)")
    if bundle_only:
        print("1. Copies only the runtime bundles and their assets.")
        print("2. Source modules (panels, components, setup.js, window-init.js) are excluded.")
        print("3. The copied loaders run setup.bundle.js and window-init.bundle.js.")
        print("4. Run 'pnpm run build:cheat', re-run dev-sync, then press [F5].")
    else:
        print("1. The full cheat source tree is linked for editing.")
        print("2. The game runs the source modules setup.js and window-init.js, not the bundles.")
        print("3. Press [F5] after edits; run 'pnpm run build:cheat' only to refresh committed bundles.")
        print("4. For a target with only shipped bundle files, add --bundle-only.")
    print("="*40)


def build_parser():
    parser = argparse.ArgumentParser(description='RPG Maker Cheat Dev-Sync Tool')
    parser.add_argument('--game-path', type=str, help='Path to game root folder')
    parser.add_argument('--mv', action='store_true', help='Target local MV test game')
    parser.add_argument('--mz', action='store_true', help='Target local MZ test game')
    parser.add_argument('--version', type=str, default='vDEV-SYNC', help='Version string to write to cheat-version-description.json')
    parser.add_argument('--validate-only', action='store_true', help='Validate an existing dev-sync target without changing files')
    parser.add_argument('--bundle-only', action='store_true', help='Copy only the generated bundles and point the copied loaders at setup.bundle.js / window-init.bundle.js')
    language = parser.add_mutually_exclusive_group()
    language.add_argument('-en', '--en', dest='locale', action='store_const', const='en', help='Use English in the synced game (default)')
    language.add_argument('-pt', '--pt', dest='locale', action='store_const', const='pt-BR', help='Use Brazilian Portuguese in the synced game')
    language.add_argument('-es', '--es', dest='locale', action='store_const', const='es', help='Use Spanish in the synced game')
    language.add_argument('-fr', '--fr', dest='locale', action='store_const', const='fr', help='Use French in the synced game')
    language.add_argument('-de', '--de', dest='locale', action='store_const', const='de', help='Use German in the synced game')
    language.add_argument('-ru', '--ru', dest='locale', action='store_const', const='ru', help='Use Russian in the synced game')
    language.add_argument('-pl', '--pl', dest='locale', action='store_const', const='pl', help='Use Polish in the synced game')
    language.add_argument('-tr', '--tr', dest='locale', action='store_const', const='tr', help='Use Turkish in the synced game')
    language.add_argument('-zh', '--zh', dest='locale', action='store_const', const='zh-CN', help='Use Simplified Chinese in the synced game')
    language.add_argument('-ja', '--ja', dest='locale', action='store_const', const='ja', help='Use Japanese in the synced game')
    language.add_argument('-ko', '--ko', dest='locale', action='store_const', const='ko', help='Use Korean in the synced game')
    parser.set_defaults(locale='en')
    return parser


if __name__ == '__main__':
    parser = build_parser()
    args = parser.parse_args()
    
    # Auto-target common test paths if flags provided
    target = args.game_path
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(script_dir, '..'))
    
    if args.mv:
        games = find_test_games(GameTypes.MV)
        target = select_game_interactively(games, "MV")
    elif args.mz:
        games = find_test_games(GameTypes.MZ)
        target = select_game_interactively(games, "MZ")
        
    if not target:
        if not args.game_path:
            print("Error: Could not determine game target. Please provide --game-path or ensure test games are in the 'tests' folder.")
    else:
        if args.validate_only:
            try:
                paths = DevPaths(target)
                validate_source_layout(paths.source)
                validate_dev_sync_install(paths, require_source_entry=not args.bundle_only)
                print(f"Dev-sync validation passed for {paths.game_path}")
            except Exception as error:
                print(f"Dev-sync validation failed: {error}")
        else:
            setup_dev_sync(target, args.version, bundle_only=args.bundle_only, locale=args.locale)

