# Dice So Nice! – Christmas Collection 🎄

Six original Christmas-themed 3D dice appearances for Foundry VTT, using Dice So Nice!'s standard geometry and physics. Includes 12 local 256 × 256 PNG textures (six color maps and six relief maps). No external runtime assets, no altered rolls, no forced player settings.

**Target:** Foundry VTT 14.371 and Dice So Nice! 6.4.6. Live Foundry/WebGL testing is pending. This is a standalone community add-on, not an official Dice So Nice! product.

## Installation / Installation (DE)

1. Install Dice So Nice! 6.4.6 or newer.
2. In Foundry Setup → Add-on Modules → Install Module, paste:
   `https://raw.githubusercontent.com/striker-sys/Christmasdice-for-Dice-so-Nice/main/module.json`
3. Enable both modules in your world.
4. Open Dice So Nice! settings → Appearance / Aussehen. Select standard dice presets and a theme from Christmas Collection / Weihnachtskollektion. Set texture to None / Auto (Theme) and material to Auto (Theme); reset individual die overrides if needed.
5. Save and roll `/r 1d4+1d6+1d8+1d10+1d12+1d20+1d100`.

Manual installation: download [the module ZIP](https://raw.githubusercontent.com/striker-sys/Christmasdice-for-Dice-so-Nice/main/dist/christmas-dice-1.0.0.zip) and extract its contents to `Data/modules/christmas-dice/`.

## Themes

| English | Deutsch | Material | Texture |
|---|---|---|---|
| Classic Christmas | Klassische Weihnacht | metal | ![Classic Christmas](textures/classic.png) |
| Ice Winter | Eiswinter | frosted | ![Ice Winter](textures/ice.png) |
| Candy Cane | Zuckerstange | pristine | ![Candy Cane](textures/candy.png) |
| Gingerbread | Lebkuchen | stone | ![Gingerbread](textures/ginger.png) |
| Northern Lights | Nordlicht | iridescent | ![Northern Lights](textures/aurora.png) |
| Gift Wrap | Geschenkpaket | pristine | ![Gift Wrap](textures/gift.png) |

These are textured 3D dice, not custom GLB meshes. Standard face numbering including percentile and d4 is preserved by Dice So Nice!. The designs are selectable under Theme, not Dice Preset. Actual shading depends on the Foundry client and Dice So Nice! settings.

## Development

Run `node --test tests/module.test.mjs` (Node 22+). Regenerate PNGs and installable ZIP with `node tools/build.mjs`. The checked-in versioned ZIP allows installation without a GitHub Release.

API: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/customization/

## Deutsch

Sechs Weihnachtsdesigns mit eigenen Oberflächen und Reliefs. Unter Würfelkonfiguration → Aussehen → Thema die Weihnachtskollektion auswählen. Standard-Würfelmodell und automatische Material-/Texturauswahl verwenden. Keine Änderungen an Würfelergebnissen. Ein echter Test in Foundry steht noch aus.
