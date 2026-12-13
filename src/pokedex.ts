import { createInterface, type Interface } from "node:readline";
import { stdin, stdout } from "node:process";
import { cleanInput } from "./repl.js";

export type CLICommand = {
    name: string;
    description: string;
    callback: (self: Pokedex, args: string[], rawLine: string) => void;
};

export type CLICommandOrFactory = CLICommand | (() => CLICommand);

export class Pokedex {
    private readonly _commands: Record<string, CLICommand>;
    private readonly _readline: Interface;

    get readline() : Interface {
        return this._readline;
    }

    constructor(commands: CLICommandOrFactory[] = []) {
        this._commands = {};

        const rl = this._readline = createInterface({
            input: stdin,
            output: stdout,
            prompt: 'Pokedex > ',
        });

        this.addCommand({ name: 'exit', description: 'Exits the application', callback: () => this.exit() }, ['quit', 'q']);
        this.addCommand({ name: 'help', description: 'Prints this message.', callback: () => this.help() }, ['h']);
        commands.forEach(command => this.addCommand(command));

        rl.on('line', (line) => {
            const words = cleanInput(line);
            const command = words.length > 0 ? words[0] : undefined;
            const args = words.slice(1);

            if (command === undefined) {
                // Do nothing.
            } else if (this._commands[command]) {
                this._commands[command].callback(this, args, line);
            } else {
                console.error('Unknown command');
            }

            rl.prompt();
        });
    }

    addCommand(commandFactory: CLICommandOrFactory, aliases: string[] = []): Pokedex {
        const command = typeof commandFactory === 'function'
            ? commandFactory()
            : commandFactory;

        aliases.splice(0, 0, command.name);
        for (let i = 0; i < aliases.length; i++) {
            this._commands[aliases[i].toLocaleLowerCase()] = command;
        }

        return this;
    }

    run(): void {
        this._readline.prompt();
    }

    help(): void {
        console.log('Welcome to the Pokedex!\nUsage:\n');
        Object.keys(this._commands).forEach(key => console.log(`- ${key}\t${this._commands[key].description}`));
    }

    exit(): void {
        console.log('Closing the Pokedex... Goodbye!');
        process.exit(0);
    }
}