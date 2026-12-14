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

async function get<T>(route: string, setURL: (url : URL) => void) {
    const url = new URL(baseURL + route);
    setURL(url);

    const response = await fetch(url, { method: 'GET' });
    return await response.json() as T;
}

export class PokeAPI {
    constructor() {}

    fetchLocations(pageIndex : number = 0, limit : number = 20): Promise<ShallowLocations> {
        const offset = pageIndex * limit;
        return get<ShallowLocations>(routeLocationArea, url => {
            url.searchParams.set('limit', limit.toString());
            url.searchParams.set('offset', offset.toString());
        });
    }

    fetchLocation(idOrUrl: string | number): Promise<Location> {
        const id = typeof idOrUrl === 'number'
            ? idOrUrl.toString()
            : (idOrUrl.includes(routeLocationArea) ? idOrUrl.split(routeLocationArea)[1].split('/')[0] : idOrUrl);
        return get<Location>(`${routeLocationArea}/${id}/`, _ => {});
    }
}