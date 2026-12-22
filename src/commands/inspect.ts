import { CLICommand, CLICommandResult, Pokedex } from "../pokedex.js";

async function inspectAsync(self : Pokedex, name : string) : Promise<void> {
    // Name: pidgey
    // Height: 3
    // Weight: 18
    // Stats:
    //   -hp: 40
    //   -attack: 45
    //   -defense: 40
    //   -special-attack: 35
    //   -special-defense: 35
    //   -speed: 56
    // Types:
    //     - normal
    //     - flying

    const result = await self.api.fetchPokemon(name);

    const stats : Record<string, number> = {};
    result.stats.forEach(x => stats[x.stat.name] = x.base_stat);

    console.log('Name: ' + name);
    console.log('Height: ' + result.height);
    console.log('Weight: ' + result.weight);
    console.log('Stats:');
    console.log('  -hp: ' + stats.hp);
    console.log('  -attack: ' + stats.attack);
    console.log('  -defense: ' + stats.defense);
    console.log('  -special-attack: ' + stats['special-attack']);
    console.log('  -special-defense: ' + stats['special-attack']);
    console.log('  -speed: ' + stats.speed);
    console.log('Types:');
    result.types.forEach(x => console.log('  -' + x.type.name));

    self.readline.prompt();
}

export const inspect : CLICommand = {
    name: 'inspect',
    description: "",
    callback(self: Pokedex, args: string[], rawLine: string): CLICommandResult {
        if (args.length < 1)
        {
            console.log(`USAGE: inspect pokemon-name`);
            console.log(`e.g.: inspect sylveon`);
            return true;
        }

        const name = args[0];
        if (!self.isCaught(name)) {
            console.log('You have not caught that Pokémon.')
            return true;
        }

        return inspectAsync(self, name);
    },
};