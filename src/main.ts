import { Pokedex } from "./pokedex.js";
import { map } from "./commands/map.js";
import { explore } from "./commands/explore.js";
import { catchCommand } from "./commands/catch.js";
import { inspect } from "./commands/inspect.js";

function main() {
    const dex = new Pokedex();
    dex.addCommand(map, ['mapb']);
    dex.addCommand(explore);
    dex.addCommand(catchCommand);
    dex.addCommand(inspect);
    dex.run();
}

main();
