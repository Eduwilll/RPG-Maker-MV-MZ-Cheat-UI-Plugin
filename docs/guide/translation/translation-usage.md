# Translation Guide

The Cheat UI can translate game data (Items, Variables, Switches, Maps) in real-time. This guide explains how to use these features properly.

![Translate panel with provider status, setup controls and tabs](../../public/images/translate-panel-content.png)

## Before you begin

1.  Pick an engine in the **Settings** or **Translate** tab (see the [Engines Guide](/guide/translation/translation-engines) for more details).
2.  If using a local engine (LibreTranslate Docker, Ollama, ezTrans), ensure the background server is running.
3.  For LibreTranslate, choose the **Output language** under Setup (default is **English**). Local nodes list only the languages installed with `LT_LOAD_ONLY`.

---

## Batch Translation

The Batch Translation feature is the fastest way to translate entire sections of the game.

1.  Open the cheat window (**Ctrl + C**).
2.  Go to the **Translate** tab.
3.  Select a category (e.g., **Variables**).
4.  Click **Batch Translate**.
5.  Wait for the process to complete — you will see a **Metrics Report** in the JS console with throughput and latency data.

> [!TIP]
> Use the **LibreTranslate Docker Cluster** for the best balance of speed and reliability during batch operations.

---

## Real-time / On-demand Translation

You don't always need to translate everything at once.

- **Variables & Switches**: Hover over or edit a variable/switch in their respective tabs to trigger a translation for just that name.
- **Maps**: When you enter a new map, its name can be translated automatically or manually in the Teleport tab.

---

## The Translation Bank (Cache)

To save performance and avoid repeat API calls, the plugin uses a **Translation Bank**.

- All successful translations are saved to `www/cheat-settings/translation-bank.json` (MV) or `cheat-settings/translation-bank.json` (MZ).
- If the plugin sees the same Japanese text again, it will pull the translation instantly from the bank instead of making a new request.
- LibreTranslate entries are stored per output language, so switching from English to Spanish does not reuse the English text. Switching back restores the earlier language's cached entries.
- You can share your `translation-bank.json` with other players to help them skip the translation wait!

---

## Performance Tips

### Use Batches
The engine combines multiple strings into one HTTP request. Local LibreTranslate nodes batch up to 60 strings per request, which greatly reduces overhead on large databases.

### Use Local Nodes
If you are translating a large game (10,000+ strings), a local **LibreTranslate Docker Cluster** is highly recommended. It avoids public rate limits and performs the task in minutes instead of hours.

### Check the Console
Press **F12** to see the **TRANSLATION METRICS REPORT**. This shows:
- Wall-clock time elapsed.
- Strings per second (Throughput).
- Error rates (429 Rate Limits, timeouts).
- Average latency per batch.
