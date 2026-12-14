// Original artwork; public Dice So Nice API.
export const THEMES = [
  {
    "key": "classic",
    "foreground": "#ffe9ae",
    "background": "#7a1428",
    "outline": "#320c18",
    "edge": "#cba04b",
    "material": "metal"
  },
  {
    "key": "ice",
    "foreground": "#f4fcff",
    "background": "#184d79",
    "outline": "#08273d",
    "edge": "#a4dbea",
    "material": "frosted"
  },
  {
    "key": "candy",
    "foreground": "#650b20",
    "background": "#fff1d9",
    "outline": "#fff5de",
    "edge": "#bf1e35",
    "material": "pristine"
  },
  {
    "key": "ginger",
    "foreground": "#fff5da",
    "background": "#8b431e",
    "outline": "#4d220e",
    "edge": "#d99a59",
    "material": "stone"
  },
  {
    "key": "aurora",
    "foreground": "#e9fff7",
    "background": "#102e42",
    "outline": "#091321",
    "edge": "#41bfa2",
    "material": "iridescent"
  },
  {
    "key": "gift",
    "foreground": "#6b1023",
    "background": "#f6e1bb",
    "outline": "#fff4d6",
    "edge": "#c59b51",
    "material": "pristine"
  }
];
const ID = "christmas-dice";
export async function registerChristmasThemes(dice3d, localize = key => game.i18n.localize(key)) {
  const results = await Promise.allSettled(THEMES.map(async theme => {
    const name = ID + "-" + theme.key;
    const label = localize("CHRISTMASDICE." + theme.key);
    await dice3d.addTexture(name, {
      name: label, composite: "source-over",
      source: "modules/" + ID + "/textures/" + theme.key + ".png",
      bump: "modules/" + ID + "/textures/" + theme.key + "-bump.png"
    });
    dice3d.addColorset({
      name, description: label, category: localize("CHRISTMASDICE.category"),
      foreground: theme.foreground, background: theme.background,
      outline: theme.outline, edge: theme.edge, texture: name,
      material: theme.material, font: "Georgia"
    });
    return name;
  }));
  for (const [i, result] of results.entries()) {
    if (result.status === "rejected") console.error(ID + " | Failed to register " + THEMES[i].key, result.reason);
  }
  return results;
}
if (typeof Hooks !== "undefined") Hooks.once("diceSoNiceReady", async dice3d => {
  const results = await registerChristmasThemes(dice3d);
  console.info(ID + " | " + results.filter(r => r.status === "fulfilled").length + "/6 themes registered");
});
