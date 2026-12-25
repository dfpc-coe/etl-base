import test from 'node:test';
import assert from 'node:assert';
import Geocoder, { within } from '../src/sdk/geocode.js';
import type { BBox } from '../src/sdk/geocode.js';

const BOX: BBox = [-106, 38, -104, 40];

function fetcher(requests: Array<URL>, location: { x: number; y: number } | null) {
    return async (url: URL): Promise<unknown> => {
        requests.push(url);

        if (!location) return { items: [] };
        if (url.pathname.endsWith('/suggest')) return { items: [{ text: 'matched', magicKey: 'key' }] };
        return { items: [{ address: 'matched', location, score: 100 }] };
    };
}

test('within: an unset box accepts every point', () => {
    assert.equal(within(null, [0, 0]), true);
    assert.equal(within(BOX, [-105, 39]), true);
    assert.equal(within(BOX, [-103, 39]), false);
});

test('Geocoder: suggest then forward, biased to the centre of the box and resolved once per address', async () => {
    const requests: Array<URL> = [];
    const geocoder = new Geocoder({ api: 'http://localhost:5001', fetch: fetcher(requests, { x: -105.2, y: 38.7 }), bbox: BOX });

    assert.deepEqual(await geocoder.locate('1 Main St'), [-105.2, 38.7]);
    assert.deepEqual(await geocoder.locate('1 Main St'), [-105.2, 38.7]);

    assert.deepEqual(requests.map((url) => url.pathname), ['/api/search/suggest', '/api/search/forward']);
    assert.equal(requests[0].searchParams.get('longitude'), '-105');
    assert.equal(requests[0].searchParams.get('latitude'), '39');
    assert.equal(requests[1].searchParams.get('magicKey'), 'key');
});

test('Geocoder: results outside of the box and addresses without a suggestion are null', async () => {
    const outside = new Geocoder({ api: 'http://localhost:5001', fetch: fetcher([], { x: -100, y: 38.7 }), bbox: BOX });
    assert.equal(await outside.locate('1 Main St'), null);

    const requests: Array<URL> = [];
    const empty = new Geocoder({ api: 'http://localhost:5001', fetch: fetcher(requests, null), bbox: null });
    assert.equal(await empty.locate('nowhere'), null);
    assert.equal(requests.length, 1);
});
