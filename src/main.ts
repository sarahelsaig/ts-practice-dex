import { Pokedex } from "./pokedex.js";
import { map } from "./commands/map.js";
import { explore } from "./commands/explore.js";
import { catchCommand } from "./commands/catch.js";

function main() {
    const dex = new Pokedex();
    dex.addCommand(map, ['mapb']);
    dex.addCommand(explore);
    dex.addCommand(catchCommand);
    dex.run();
}

main();
