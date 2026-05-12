import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const variantSelectsScript = fs.readFileSync('src/scripts/theme/variant-selects.ts', 'utf8');

test('variant selects keep wishlist button updates scoped to the active product form', () => {
    assert.doesNotMatch(
        variantSelectsScript,
        /this\.closest\('\.product'\)\?\.querySelectorAll\('wishlist-button-product'\)/,
        'Expected wishlist button updates to avoid targeting every PDP wishlist button through the shared .product wrapper'
    );

    assert.match(
        variantSelectsScript,
        /productForm\.querySelectorAll\('wishlist-button-product'\)/,
        'Expected wishlist button updates to be limited to the current product form so Pair With items keep independent wishlist state'
    );
});
