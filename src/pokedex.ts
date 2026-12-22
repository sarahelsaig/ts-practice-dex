import { createInterface, type Interface } from "node:readline";
import { stdin, stdout } from "node:process";
import { cleanInput } from "./repl.js";
import { PokeAPI } from "./pokeapi.js";

export type CLICommandResult = boolean | undefined | Promise<void>
export type CLICommandCallback = (self: Pokedex, args: string[], rawLine: string) => CLICommandResult;

export type CLICommand = {
    name: string;
    description: string;
    callback: CLICommandCallback;
};

export type CLICommandOrFactory = CLICommand | (() => CLICommand);

export class Pokedex {
    readonly #commands : Record<string, CLICommand>;
    readonly #readline : Interface;
    readonly #api = new PokeAPI();
    readonly #caught : Set<string> = new Set<string>();

    get readline() : Interface { return this.#readline; }
    get api() : PokeAPI { return this.#api; }

    constructor(commands: CLICommandOrFactory[] = []) {
        this.#commands = {};

        this.#readline = createInterface({
            input: stdin,
            output: stdout,
            prompt: 'Pokedex > ',
        });

        this.addCommand({ name: 'exit', description: 'Exits the application', callback: () => { this.exit(); } }, ['quit', 'q']);
        this.addCommand({ name: 'show', description: 'Lists your caught Pokémon', callback: () => { this.show(); } }, ['pokedex']);
        this.addCommand({ name: 'help', description: 'Prints this message.', callback: () => { this.help(); } }, ['h']);
        commands.forEach(command => this.addCommand(command));

        this.#readline.on('line', (line) => {
            const words = cleanInput(line);
            const command = words.length > 0 ? words[0] : undefined;
            const args = words.slice(1);
            let doPrompt = true;

            if (command === undefined) {
                // Do nothing.
            }
            else if (command in this.#commands) {
                const result = this.#commands[command].callback(this, args, line);

                // Automatically show prompt if the result is undefined or true. If it's a promise, the command is
                // responsible for showing the prompt.
                doPrompt = result === undefined || (typeof result === 'boolean' && result);
            }
            else {
                console.error('Unknown command');
            }

            if (doPrompt) this.#readline.prompt();
        });
    }

    addCommand(commandFactory: CLICommandOrFactory, aliases: string[] = []): Pokedex {
        const command = typeof commandFactory === 'function'
            ? commandFactory()
            : commandFactory;

        aliases.splice(0, 0, command.name);
        for (let i = 0; i < aliases.length; i++) {
            this.#commands[aliases[i].toLocaleLowerCase()] = command;
        }

        return this;
    }

    addPokemon(name : string) : void {
        this.#caught.add(name.toLowerCase());
    }

    getCaughtPokemon() : string[] {
        return Array.from(this.#caught)
    }

    isCaught(name : string) : boolean {
        return this.#caught.has(name.toLowerCase());
    }

    run(): void {
        this.#readline.prompt();
    }

    help(): void {
        console.log('Welcome to the Pokedex!\nUsage:\n');
        Object.keys(this.#commands).forEach(key => console.log(`- ${key}\t${this.#commands[key].description}`));
    }

    show(): void {
        if (this.#caught.size === 0) {
            console.log('Your Pokédex is empty!');
        }
        else {
            console.log('Your Pokédex');
            this.#caught.forEach(x => console.log(`  - ${x}`));
        }
    }

    exit(): void {
        console.log('Closing the Pokedex... Goodbye!');
        this.#api.closeCache();
        process.exit(0);
    }
}