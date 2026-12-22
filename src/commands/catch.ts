import { CLICommand, CLICommandResult, Pokedex } from "../pokedex.js";

type BallTypes = 'normal' | 'great' | 'ultra' | 'master'

const odds = {
    normal: 30,
    great: 50,
    ultra: 100,
    master: 9999999,
};

function getBallType(value : string | undefined) : BallTypes {
    switch (value) {
        case 'normal': return 'normal';
        case 'great': return 'great';
        case 'ultra': return 'ultra';
        case 'master': return 'master';
        default: return 'normal';
    }
}

async function catchAsync(self : Pokedex, name : string, ball : BallTypes = 'normal') : Promise<void> {
    console.log(ball === 'normal'
        ? `Throwing a Pokéball at ${name}...`
        : `Throwing a ${ball} ball at ${name}...`)

    try{
        const mon = await self.api.fetchPokemon(name);
        const catchRate = mon?.base_experience ?? -1;

        if (catchRate < 0) {
            console.log(`${name} is not found!`);
            self.readline.prompt();
            return;
        }

        const target = odds[ball];
        const roll = Math.floor(Math.random() * catchRate);
        const isCaught = roll < target;
        console.log(name + ' ' + (isCaught ? 'was caught!' : 'escaped!'));

        if (isCaught) {
            self.addPokemon(name);
        }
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
        console.log(`Valid ball types: normal, great, ultra, master. By default normal ball is used.`);
        return true;
    },
}