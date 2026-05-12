import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const headerStyles = fs.readFileSync('src/styles/base-prio/base.scss', 'utf8');
const headerAccountSnippet = fs.readFileSync('snippets/header-account.liquid', 'utf8');

test('desktop header account keeps Shopify avatar styling aligned to the header icons', () => {
    assert.match(
        headerStyles,
        /\.header__icon--account\s*\{[\s\S]*--shopify-account-signed-in-avatar-size:\s*#\{\$ax28\};/,
        'Expected the signed-in account avatar to keep the reduced 28ax sizing in the desktop header'
    );

    assert.match(
        headerStyles,
        /\.header__icon--account\s*\{[\s\S]*--shopify-account-color-accent:\s*rgb\(#\{\$schemaColorForeground\}\);[\s\S]*--shopify-account-color-accent-hover:\s*rgb\(#\{\$schemaColorForeground\}\);[\s\S]*--shopify-account-color-border:\s*rgb\(#\{\$schemaColorForeground\}\);/,
        'Expected the Shopify account avatar and sheet border colors to follow the brand foreground instead of the default accent'
    );

    assert.match(
        headerStyles,
        /\.header__icon--account\s*\{[\s\S]*--shopify-account-dialog-position-top:\s*calc\(var\(--header-group-height,\s*var\(--header-height\)\) \+ #\{\$ax12\}\);/,
        'Expected the Shopify account sheet to open below the combined announcement and header height'
    );

    assert.match(
        headerStyles,
        /\.header__icon--account\s*\{[\s\S]*flex:\s*0 0 #\{\$ax32\};[\s\S]*max-width:\s*#\{\$ax32\};[\s\S]*min-width:\s*#\{\$ax32\};/,
        'Expected the account trigger host to be constrained to the same desktop icon width as the other header icons'
    );

    assert.doesNotMatch(
        headerStyles,
        /\.header__icon--account\s+\.header-account__/,
        'Expected the desktop account styles to avoid the custom overlay wrapper classes'
    );

    assert.doesNotMatch(
        headerStyles,
        /\.header__icon--account::before|\.header__icon--account::after/,
        'Expected the desktop account styles to avoid pseudo-element avatar overrides'
    );
});

test('header group height variable is derived from the full header group stack', () => {
    const globalScript = fs.readFileSync('src/scripts/core/global.ts', 'utf8');

    assert.match(
        globalScript,
        /export const setHeaderGroupHeight = \(\) => \{[\s\S]*const headerGroupHeight = getCurrentHeaderHeight\(\)[\s\S]*--header-group-height/,
        'Expected the global script to expose a header-group height sync helper'
    );

    assert.match(
        globalScript,
        /globalSetup\(\) \{[\s\S]*setHeaderGroupHeight\(\)/,
        'Expected global setup to initialize the combined header-group height variable'
    );
});

test('header account snippet renders the native shopify-account component for both states', () => {
    assert.match(
        headerAccountSnippet,
        /<shopify-account[\s\S]*class="{{ class }}"[\s\S]*slot="signed-out-avatar"[\s\S]*header-account__trigger\{% if show_label %\} header-account__trigger--with-label\{% endif %\}/,
        'Expected the header account snippet to render the native shopify-account component with the signed-out slot'
    );

    assert.doesNotMatch(
        headerAccountSnippet,
        /header-account__component|header-account__icon|unless show_label/,
        'Expected the header account snippet to avoid the custom overlay wrapper markup'
    );
});
