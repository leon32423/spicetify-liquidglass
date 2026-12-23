# LiquidGlass

A glass-inspired theme for [Spicetify](https://spicetify.app/) with a sliding library, fullscreen playback and synchronized lyrics.

![LiquidGlass library preview](preview.png)

![LiquidGlass fullscreen preview](preview-fullscreen.png)

By **z7leon**.

## Features

- Slide the library in by hovering over the left edge, or use its edge button.
- Open the fullscreen player with **F11**. When a supported video is fullscreen, available lyrics appear near the bottom.
- Lyrics sweep from gray to glowing white as playback advances. Timing depends on the available lyrics.
- When Spotify is hidden, visual effects and timers are suspended. Audio-only switching is attempted when Spotify exposes the corresponding playback signal.

## Install with Marketplace

1. Install [Spicetify](https://spicetify.app/docs/getting-started) and [Spicetify Marketplace](https://github.com/spicetify/marketplace).
2. Open **Marketplace → Themes**, search for **LiquidGlass**, and install it.
3. If prompted, reload Spotify. The theme includes its companion script.

Marketplace discovers public repositories through GitHub topics. Its index may take time to refresh after publication.

## Manual installation

Copy `user.css` and `color.ini` into a `LiquidGlass` directory inside your Spicetify `Themes` directory. Copy `liquidFullscreen.js` into the Spicetify `Extensions` directory. Then run

```text
spicetify config current_theme LiquidGlass color_scheme dark
spicetify config extensions liquidFullscreen.js
spicetify apply
```

Avoid installing the companion script separately when using the Marketplace theme.

## Lyrics and connectivity

The companion requests lyrics from Spotify. If synchronized lyrics are unavailable, it may search [LRCLIB](https://lrclib.net/) using the track title and artist name. Lyrics availability and timing vary. Playback switching depends on Spotify's available controls.

## Development

The project has no build step. With Node.js installed, run the unit tests from the repository root

```text
node --test
```


## Deutsch

Im Spicetify Marketplace unter **Themes** nach **LiquidGlass** suchen und installieren. Die Bibliothek öffnet sich am linken Fensterrand. Mit **F11** öffnet sich der Vollbildplayer. Verfügbare Lyrics werden während der Wiedergabe weiß hervorgehoben.
