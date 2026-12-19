import { CLICommand, CLICommandResult, Pokedex } from "../pokedex.js";

type Pokeball = 'normal' | 'great' | 'ultra' | 'master'

const odds = {
    normal: 30,
    great: 50,
    ultra: 100,
    master: 9999999,
};

function getBallType(value : string | undefined) : Pokeball {
    switch (value) {
        case "normal": return 'normal';
        case "great": return 'great';
        case "ultra": return 'ultra';
        case "master": return 'master';
        default: return 'normal';
    }
}

async function catchAsync(self : Pokedex, name : string, ball : Pokeball = 'normal') : Promise<void> {
    console.log(ball === 'normal'
        ? `Throwing a Pokeball at ${name}...`
        : `Throwing a ${ball} ball at ${name}...`)

    try{
        const mon = await self.api.fetchPokemon(name);
        const catchRate = mon.base_experience ?? 1;
        const target = odds[ball];

        const roll = Math.floor(Math.random() * catchRate);
        // console.log(`-- catchRate: ${catchRate}\n-- target: ${target}\n-- roll: ${roll}`);
        console.log(name + ' ' + (roll < target ? 'was caught!' : 'escaped!'));
    }
    catch (e) {
        console.error(e);
    }

    self.readline.prompt();
}

export const catchCommand : CLICommand = {
    name: 'catch',
    description: 'Attempts to catch a Pokémon and adds it to your Pokédex.',
    callback(self: Pokedex, args: string[], rawLine: string): CLICommandResult {
        if (args.length >= 1) return catchAsync(self, args[0], getBallType(args[1]));

        console.log(`USAGE: catch pokemon-name [ball-type]`);
        console.log(`e.g.: catch pikachu`);
        console.log(`e.g.: catch blastoise ultra`);
        console.log(`Valid ball types: normal, great, ultra, master. By default normal ball is used.`)
        return true;
    },
}