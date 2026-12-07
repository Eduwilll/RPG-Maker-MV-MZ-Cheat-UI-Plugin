# Translation Engines

The Cheat UI supports multiple translation engines ranging from free public APIs to high-performance local clusters and legacy Korean translators.

For instructions on how to actually start these servers, see the **[Server Setup (Run) Guide](/guide/translation/translation-setup)**.

## Comparison of Engines

| Engine | Best For | Languages | Setup |
|--------|----------|-----------|-------|
| **LibreTranslate** | General Use | 50+ output languages (server-dependent) | Docker (Free) or API key |
| **ezTrans** | Japanese to Korean | JA → KR ONLY | Local App (Windows) |
| **LLMs** | Dialogue / Immersion | All | API Key or Ollama |

---

## ezTrans (Japanese → Korean)

Legacy support for the popular Korean translation tools. This remains the fastest and most accurate choice for Korean speakers.

### ezTransWeb
- **Repo**: [HelloKS/ezTransWeb](https://github.com/HelloKS/ezTransWeb)
- **Setup**:
    1. Install ezTrans XP on your Windows machine.
    2. Run the `ezTransWeb` python server.
    3. In Cheat UI, select the **ezTransWeb (JP → KR)** endpoint.
- **Default URL**: `http://localhost:5000/translate`

### eztrans-server
- **Repo**: [nanikit/eztrans-server](https://github.com/nanikit/eztrans-server)
- **Setup**:
    - High-performance Rust-based alternative to ezTransWeb.
- **Default URL**: `http://localhost:8000`

---

## LibreTranslate (Private & Free)

LibreTranslate is an open-source machine translation API. It runs entirely on your machine, does not use Google, and local nodes need no API key.

Choose the **Output language** in the translation Setup tab. English remains the default. The list is read from the selected server, so local Docker nodes only show the languages installed with `LT_LOAD_ONLY`.

### Public API
The plugin ships with `libretranslate.com` presets. The public service requires a free API key from [portal.libretranslate.com](https://portal.libretranslate.com); paste it into the **API key** field. Public requests are rate-limited.

### Local Docker Cluster (Recommended)
For unlimited, high-speed translation, we recommend running LibreTranslate locally:
1. Install [Docker](https://www.docker.com/).
2. Run our pre-configured suite: `docker compose up -d`.
3. Wait for the first model download (English and Japanese by default).
4. In Cheat UI, select **Local LibreTranslate Docker** and choose the output language.

The bundled cluster exposes ports 5000, 5001 and 5002. To install more languages, copy `.env.example` to `.env` and set `LT_LOAD_ONLY` (for example `en,ja,es,fr,de`), then run `docker compose up -d` again. Keep `en` in the list for pivot translations. Each node keeps its own model volume, so every language is downloaded three times.

> [!NOTE]
> Lingva presets were replaced by LibreTranslate. Existing Lingva endpoint selections and the chosen output language are migrated automatically the first time the plugin loads.

---

## LLM Engines (AI Translation)

For the highest quality translation that understands context and tone.

### Cloud Providers
- **OpenAI**: Supports GPT-4o-mini (very cheap and fast).
- **Google Gemini**: Supports Gemini 2.0 Flash (free tier available).

### Local LLM (Ollama)
Run your own AI locally with [Ollama](https://ollama.com/):
1. Install Ollama and pull a model (e.g., `ollama pull personal/llama3-8b-instruct`).
2. Point the Cheat UI to `http://localhost:11434/v1`.
3. Select the **Ollama (Local)** preset.
