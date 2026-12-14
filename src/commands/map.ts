import { CLICommand, Pokedex } from "../pokedex.js";
import { PokeAPI } from "../pokeapi.js";

let page = 0;

export const map : CLICommand = {
    name: 'map',
    description:
        'Displays the names of 20 location areas in the Pokemon world. Each subsequent call to map displays the next ' +
        'batch. Use "map {pageNumber}" to go to a specific page, e.g. "map 1" to go back to the first page.',
    async callback(self: Pokedex, args: string[], rawLine: string): Promise<void> {
        if (Number.isSafeInteger(args[0])) {
            page = Math.max(0, Number.parseInt(args[0]));
        }
        else if (args[0]?.startsWith('prev') || rawLine.trimStart().toLowerCase().startsWith('mapb')) {
            page = Math.max(0, page - 2);
        }

        try {
            const response = await new PokeAPI().fetchLocations(page);
            response.results.forEach(result => {
                console.log(result.name);
            });
            page++
        }
        catch (e) {
            console.error(e);
        }

        self.readline.prompt();
    },
};