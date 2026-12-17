function isStale(date : Date | undefined, lifetime : number) {
    const time = date?.getTime();
    return time === undefined || (new Date().getTime() - time) / 1000 > lifetime;
}

export class PokeCache {
    #cache = new Map<string, { createdAt: Date, value: unknown }>();
    #interval : number;
    #intervalId : NodeJS.Timeout | undefined;
    readonly #lifetime : number;

    get interval() { return this.#interval; }
    set interval(value: number | undefined) {
        this.stopReapLoop();
        this.#interval = value ?? -1;
        this.#intervalId = this.#startReapLoop();
    }

    constructor(interval : number = 1000, lifetime : number = 5000) {
        this.#interval = interval;
        this.#lifetime = lifetime;
        this.#intervalId = this.#startReapLoop();
    }

    add<T>(key : string, val : T) {
        this.#cache.set(key, { createdAt: new Date(), value: val });
    }

    get<T>(key : string) : T | undefined {
        const entry = this.#cache.get(key);
        if (entry === undefined || isStale(entry.createdAt, this.#lifetime)) return undefined;
        return entry.value as T;
    }

    stopReapLoop() {
        if (this.#intervalId === undefined) return;

        this.#intervalId = undefined;
        clearInterval(this.#intervalId);
    }

    #reap() {
        this.#cache
            .keys()
            .filter(key => this.#cache.get(key)?.createdAt)
            .forEach(key => this.#cache.delete(key));
    }

    #startReapLoop() : NodeJS.Timeout | undefined {
        return this.#interval > 0
            ? setInterval(() => this.#reap(), this.#interval)
            : undefined;
    }
}