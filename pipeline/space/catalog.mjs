// Lists the places Ryan's Universe can fly to, for the Ask server. Run it after the game's data.js changes:
//   node pipeline/space/catalog.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
const at = (p) => new URL(p, import.meta.url);
const js = ["data.js", "stage.js"].map((f) => readFileSync(at(`../../universe/${f}`), "utf8"));
const all = readFileSync(at("../../universe/game.js"), "utf8").match(/^const ALL = .*$/m)[0];
const looks = js[1].match(/^const PLANETS = .*$/m)[0] + js[1].match(/^const LOOKS = .*$/m)[0];
const { places, look } = vm.runInNewContext(`${js[0].replace(/^"use strict";/m, "")}\n${all}\n${looks}\n;({ places: Object.fromEntries(ALL.map(a => [a[1].id, a[1].name])), look: LOOKS })`, { Math });
writeFileSync(at("../../worker/src/space.json"), JSON.stringify({ places, looks: look }, null, 1) + "\n");
console.log(Object.keys(places).length, "places,", look.length, "looks");
