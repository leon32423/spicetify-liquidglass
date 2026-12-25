# LiquidGlass

A glass-inspired Spotify theme by **z7leon**. LiquidGlass brings a sliding library, a clean fullscreen player, smooth lyrics, and a music AI to Spicetify.

## Features

- **Glass desktop** with subtle cover-inspired colors and a sliding library at the left edge.
- **Fullscreen player** with artwork, playback controls, and a smooth white lyric highlight.
- **Video lyrics** displayed over supported fullscreen videos when timed lyrics are available.
- **Music AI** for questions and Spotify song searches. The interface and Gemini replies follow the Spotify language.
- **Background mode** reduces visual work when Spotify is hidden and attempts audio-only playback where Spotify exposes the playback control.

Open the AI with the ✦ button. For Gemini questions, enter your own API key in the AI settings. Song search uses Spotify's catalog and does not require a Gemini key. Lyrics availability and timing depend on the source.

## Preview gallery

### 01 · LiquidGlass Desktop
![LiquidGlass Desktop](previews/preview-01.png)

### 02 · Now Playing
![Now Playing](previews/preview-02.png)

### 03 · Glass Playback Bar
![Glass Playback Bar](previews/preview-03.png)

### 04 · Fullscreen Clean Lyrics
![Fullscreen Clean Lyrics](previews/preview-04.png)

### 05 · Lyric Glow
![Lyric Glow](previews/preview-05.png)

### 06 · Fullscreen Cover View
![Fullscreen Cover View](previews/preview-06.png)

### 07 · Video Lyrics
![Video Lyrics](previews/preview-07.png)

### 08 · AI Assistant
![AI Assistant](previews/preview-08.png)

### 09 · AI Controls
![AI Controls](previews/preview-09.png)

## Verwendung

Im Spicetify Marketplace unter **Themes** nach **LiquidGlass** suchen und auswählen. Die Bibliothek öffnet sich am linken Rand. Mit **F11** öffnet sich der Vollbildplayer. Über ✦ lässt sich die KI öffnen. Für Gemini-Fragen wird ein eigener API-Schlüssel benötigt. Die Spotify-Suche funktioniert ohne Gemini-Schlüssel.

## Notes

Lyrics are requested from Spotify and, when needed, LRCLIB. Spotify controls and available lyrics can vary with client version and track. AI questions are sent to Gemini using the key entered in the AI settings.

## Development

Run the tests with Node.js.

```text
node --test
```

The preview images are generated from the supplied screenshots using `tools/build-previews.ps1` on Windows.
