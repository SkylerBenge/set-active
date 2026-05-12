import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const globalScript = fs.readFileSync('src/scripts/core/global.ts', 'utf8');

test('main product section initialization skips fetch work when no product handle exists', () => {
    assert.match(
        globalScript,
        /if \(!document\.body\.dataset\.firstProductHandle\) \{\s*return\s*\}/,
        'Expected main product initialization to bail out quietly when no first product handle is present'
    );

    assert.doesNotMatch(
        globalScript,
        /No first product handle found in dataset/,
        'Expected missing product-handle state to avoid throwing a console error on non-product landing pages'
    );
});

test('header group height logic tolerates pages without grouped header markup', () => {
    assert.match(
        globalScript,
        /const headerSections = q\.ol\('.shopify-section-group-header-group'\)/,
        'Expected header height measurement to use an optional DOM query for pages without header group wrappers'
    );

    assert.match(
        globalScript,
        /if \(!headerSections\) return height/,
        'Expected header height measurement to return zero when no grouped header sections are rendered'
    );
});
