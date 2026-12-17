# Timeline Zoom

Scroll down over the preview strip under a Stash scene to see roughly twice
as much time per step. At the limit the strip covers the entire scene.
Scroll up to return to Stash’s original scrubber. Zoom resets on leaving
the player. Enable **Reverse scroll direction** in Settings → Plugins →
Timeline Zoom and refresh the player to swap directions.

Click a preview to seek to its timestamp or drag and release to seek between
samples. Zoom uses existing sprites and needs Stash’s scrubber enabled.
No media is generated or modified.

Built for Stash v0.31.1. Run npm ci and npm run check, then copy dist into
your plugins/timelineZoom folder and reload plugins. npm run deploy automates
this for local Stash on port 9999 using STASH_CONFIG_DIR (default ~/stash-config).
To roll back, move that folder outside plugins, reload plugins and refresh.
