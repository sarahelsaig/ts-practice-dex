import { Pokedex } from "./pokedex.js";
import { map } from "./commands/map.js";

function main() {
    const dex = new Pokedex();
    dex.addCommand(map, ['mapb']);
    dex.run();
}

main();
