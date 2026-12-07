# Running Translation Servers

This guide teaches you how to set up and run the background servers required for the various translation engines in Cheat UI.

---

## 🏗️ Architecture Overview

The translation system works as follows:
1.  **Game (Cheat UI)**: Sends Japanese text to a local or remote server.
2.  **Background Server**: Receives the text, translates it using its engine, and returns it.
3.  **Cheat UI**: Updates the game data (Map names, Variables, etc.) with the translated text.

> [!IMPORTANT]
> You must have the background server running **BEFORE** you click "Start Translation" in-game.

---

## 🇰🇷 ezTrans Setup (JP → KR)

For high-quality Japanese to Korean translation, you need the original **ezTrans XP** software and a "wrapper" server.

### 1. Prerequisite: ezTrans XP
You must have **ezTrans XP** installed on your Windows machine. It is a commercial product and must be set up correctly in your system registry.

### 2. Choose a Wrapper Server

#### Option A: ezTransWeb (Python)
- **GitHub**: [HelloKS/ezTransWeb](https://github.com/HelloKS/ezTransWeb)
- **Setup**:
    1.  Install Python 3.
    2.  Install Flask: `pip install flask`
    3.  Download `ezTransWeb.py` from the repository.
    4.  **Run**: `python ezTransWeb.py`
- **Port**: 5000 (Default).

#### Option B: eztrans-server (Rust/High Performance)
- **GitHub**: [nanikit/eztrans-server](https://github.com/nanikit/eztrans-server)
- **Setup**:
    1.  Download the latest `.exe` from the [Releases](https://github.com/nanikit/eztrans-server/releases) page.
    2.  **Run**: Just double-click the `eztrans-server.exe`.
- **Port**: 8000 (Default).

---

## 🐳 LibreTranslate Setup (Any Output Language)

LibreTranslate is a self-hosted machine translation API. It supports the languages you install; choose one under **Output language** in the translation Setup tab. English is the default. For bulk translations, run it locally via Docker.

### Running a Cluster (Recommended)
This repository includes a `docker-compose.yml` that runs a 3-node balanced cluster on ports 5000, 5001 and 5002.

1.  Install [Docker Desktop](https://www.docker.com/).
2.  Open your terminal in the plugin root directory.
3.  **Run**: `docker compose up -d`
4.  Wait for the first model download. English and Japanese are installed by default.
5.  In Cheat UI, select **Local LibreTranslate Docker** and choose the output language.

### Adding Languages
All three nodes must load the same languages so the plugin can balance requests across ports. Set the list once in a `.env` file:

1.  Copy `.env.example` to `.env`.
2.  Set the codes you want, keeping `en` so non-English pairs can pivot through English:
    ```ini
    LT_LOAD_ONLY=en,ja,es,fr,de
    ```
3.  Recreate the cluster so the new models download:
    ```bash
    docker compose up -d
    ```

You can also edit the `LT_LOAD_ONLY` default directly in `docker-compose.yml`. Any code accepted by the server's `/languages` endpoint works, such as `ko`, `ru`, `it` or `pt`. The output-language list in Cheat UI reads the installed languages from the server, so only languages that are actually available appear.

Adding languages increases startup time, memory use on every node, and disk usage: each of the three nodes keeps its own copy of every model. Without a `.env` file, the cluster loads `en,ja`.

### Running a Single Instance
If you just want a simple local node:
```bash
docker run -d -p 5000:5000 -e LT_LOAD_ONLY=en,ja -e LT_UPDATE_MODELS=true libretranslate/libretranslate
```

### Public API
The public `libretranslate.com` service requires a free API key from [portal.libretranslate.com](https://portal.libretranslate.com). Select a **LibreTranslate Public API** preset and paste the key into the **API key** field.

---

## 🤖 AI/LLM Setup (Generic)

For the smartest translations, use an Artificial Intelligence model.

### Ollama (Local AI)
1.  Install [Ollama](https://ollama.com/).
2.  **Pull a model**: `ollama pull personal/llama3-8b-instruct` (or any other translation model).
3.  **Run**: The Ollama server runs automatically in the background.
4.  In Cheat UI, select the **Ollama (Local)** preset.

---

## 🧪 Testing with Dummy Server

If you want to test the UI and connectivity without setting up a real engine, you can use the included dummy server:

1.  Open terminal in `dummy-translator/`.
2.  Run: `python eztrans.py`
3.  In Cheat UI, select **ezTransWeb** as the endpoint.
4.  It will return "T: [Original Text]" to confirm the connection is working.
