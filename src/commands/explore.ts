import { CLICommand, CLICommandResult, Pokedex } from "../pokedex.js";

async function exploreAsync(self: Pokedex, location: string) : Promise<void> {
    console.log(`Exploring ${location}...`);
    const result = await self.api.fetchLocation(location);

    console.log(`Found Pokemon:`);
    result.pokemon_encounters.forEach(encounter => {
        console.log(` - ${encounter.pokemon.name}`);
    });

    self.readline.prompt();
}

export const explore : CLICommand = {
    name: 'explore',
    description: `Lists the Pokémon in a given area.`,
    callback(self: Pokedex, args: string[], rawLine: string): CLICommandResult {
        if (args.length === 1) return exploreAsync(self, args[0]);

        console.log(`USAGE: explore location-name`);
        console.log(`e.g.: explore pastoria-city-area`);
        return true;
    },
};