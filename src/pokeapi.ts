import { PokeCache } from "./pokecache.js";

export type Resource = {
    name: string,
    url: string,
};

export type ShallowLocations = {
    count: number,
    next?: string,
    previous?: string,
    results: Resource[],
};

export type Location = {
    id: number,
    name: string,
    game_index: number,
    encounter_method_rates: { encounter_method: Resource, version_details: { rate: number, version: Resource } }[],
    location: Resource,
    names: { name: string, language: Resource }[],
    pokemon_encounters: {
        pokemon: Resource,
        version_details: {
            version: Resource,
            max_chance: number,
            encounter_details: {
                min_level: number,
                max_level: number,
                chance: number,
                method: Resource,
                condition_values: Resource,
                pokemon_details: {
                    min_perfect_ivs: number,
                    always_shiny: boolean,
                    never_shiny: boolean,
                    is_alpha: boolean,
                },
            },
        },
    }[],
};

const baseURL = 'https://pokeapi.co/api/v2';
const routeLocationArea = '/location-area/';

function getId(idOrUrl: string | number) : string {
    return typeof idOrUrl === 'number'
        ? idOrUrl.toString()
        : idOrUrl.split('/').filter(word => word?.trim()).reduce((_,x) => x, '');
}

export class PokeAPI {
    #cache : PokeCache;

    constructor(interval : number = 1000, lifetime : number = 300_000) {
        this.#cache = new PokeCache(interval, lifetime);
    }

    fetchLocations(pageIndex : number = 0, limit : number = 20): Promise<ShallowLocations> {
        const offset = pageIndex * limit;
        return this.#get<ShallowLocations>(routeLocationArea, url => {
            url.searchParams.set('limit', limit.toString());
            url.searchParams.set('offset', offset.toString());
        });
    }

    fetchLocation(idOrUrl : string | number) : Promise<Location> {
        const id = getId(idOrUrl);
        return this.#get<Location>(`${routeLocationArea}/${id}/`, _ => {});
    }

    closeCache() {
        this.#cache.close();
    }

    async #get<T>(route: string, setURL: (url : URL) => void) : Promise<T> {
        const url = new URL(baseURL + route);
        setURL(url);
        const absoluteURL = url.toString();

        const cached = this.#cache.get<T>(absoluteURL);
        if (cached !== undefined) {
            // console.log('PAGE IS CACHED!!');
            return cached;
        }

        // console.log('PAGE IS NOT CACHED!!');
        const response = await fetch(url, { method: 'GET' });
        return this.#cache.add<T>(absoluteURL, await response.json() as T);
    }
}