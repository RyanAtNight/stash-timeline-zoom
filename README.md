# Timeline Zoom for Stash

Find a moment in a long scene without dragging through the entire filmstrip.
Hover over the previews below the player and use the mouse wheel.

- **Scroll down** to roughly double the visible time span per step, up to the whole scene.
- **Scroll up** to return to Stash’s original level of detail.
- **Click a thumbnail** to jump to its timestamp. **Drag and release** to seek between samples.
- To swap directions, enable **Reverse scroll direction** in Settings → Plugins → Timeline Zoom and refresh the player page.

Zoom follows playback and resets when you leave the player. It uses the existing
sprite sheet, so zooming does not generate images or change your media.

[Watch the 21-second demo](https://github.com/RyanAtNight/stash-timeline-zoom/releases/download/v0.1.0/timeline-zoom.mp4)

## Install

Tested on Stash v0.31.1 in desktop Chrome. No extra runtime dependencies.
The scene needs generated sprites and the player scrubber must be enabled.

In **Settings → Plugins**, add the following source URL, then install **Timeline Zoom** from the available plugins.

```text
https://github.com/RyanAtNight/stash-timeline-zoom/releases/latest/download/index.yml
```

### Manual installation

1. Download [timelineZoom.zip](https://github.com/RyanAtNight/stash-timeline-zoom/releases/latest/download/timelineZoom.zip) and extract it into a new folder named
   **timelineZoom** inside your Stash plugins directory.
2. Check that the manifest is directly at **plugins/timelineZoom/timelineZoom.yml**.
3. In Settings → Plugins, reload plugins. Refresh the browser and open a scene.

To uninstall, move the folder outside the plugins directory, reload plugins
and refresh. You can also disable Timeline Zoom in Settings → Plugins.

## Troubleshooting

If there is no filmstrip, enable the scrubber and generate sprites for the scene
in Stash. If the strip is visible but zoom does nothing, confirm Timeline Zoom
is enabled, refresh the tab, and use an unmodified vertical wheel gesture.
Check Settings → Logs for plugin loading errors and the browser console for
script errors. Other plugins that replace the scene scrubber may conflict.
On a slow reload, check the plugin list before retrying.

## Development

Run `npm ci` and `npm run check` to test and build. The installable files
are in `dist/`. For local development, `npm run deploy` copies them to
the plugins folder under STASH_CONFIG_DIR (defaults to ~/stash-config),
checks hashes and requests a reload on 127.0.0.1 port 9999.

## Credits

MIT license. Built with OpenAI Codex (GPT-6.3 Astra), reviewed with GPT-6.1 Sol.
Thanks to [Stash](https://github.com/stashapp/stash) for the player and sprite
scrubber and [Video.js](https://videojs.com/) for the playback API.
The separate demo uses muted excerpts from [Tears of Steel](https://studio.blender.org/films/tears-of-steel/)
by Blender Studio, © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
The film is not included in the plugin.
