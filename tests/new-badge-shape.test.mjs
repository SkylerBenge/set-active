import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const settingsSchema = JSON.parse(fs.readFileSync('config/settings_schema.json', 'utf8'));
const badgeSnippet = fs.readFileSync('snippets/heart-badge.liquid', 'utf8');
const badgeStyles = fs.readFileSync('src/styles/base-prio/component-card.scss', 'utf8');

test('badge settings expose a tennis ball shape option', () => {
    const badgeSection = settingsSchema.find((section) => section.name === 't:settings_schema.badges.name');

    assert.ok(badgeSection, 'Expected badges settings section to exist');

    const shapeSetting = badgeSection.settings.find((setting) => setting.id === 'heart_badge_shape');

    assert.ok(shapeSetting, 'Expected a shape selector for the shaped new badge');
    assert.equal(shapeSetting.type, 'select');
    assert.ok(
        shapeSetting.options.some((option) => option.value === 'tennis-ball'),
        'Expected tennis-ball to be an available shape'
    );
});

test('shaped badge snippet contains tennis ball svg support', () => {
    assert.match(
        badgeSnippet,
        /tennis-ball/,
        'Expected the shaped badge snippet to support a tennis-ball variant'
    );
});

test('tennis ball badge uses sentence-case body styling', () => {
    assert.doesNotMatch(
        badgeSnippet,
        /<strong>/,
        'Expected the badge label markup to avoid strong text so the tennis-ball weight can stay regular'
    );

    assert.match(
        badgeStyles,
        /\.heart-badge--tennis-ball\s*\{[\s\S]*min-width:\s*\$ax50;[\s\S]*min-height:\s*\$ax50;/,
        'Expected the tennis-ball badge to use a 50ax square'
    );

    assert.match(
        badgeStyles,
        /\.heart-badge--tennis-ball[\s\S]*\.heart-badge__text\s*\{[\s\S]*bottom:\s*var\(--ax5\);[\s\S]*align-items:\s*center;[\s\S]*top:\s*0;[\s\S]*display:\s*flex;[\s\S]*font-size:\s*\$ax12;[\s\S]*font-style:\s*normal;[\s\S]*font-weight:\s*400;[\s\S]*justify-content:\s*center;[\s\S]*left:\s*0;[\s\S]*line-height:\s*\$ax18;[\s\S]*max-width:\s*none;[\s\S]*padding:\s*0;[\s\S]*position:\s*absolute;[\s\S]*right:\s*0;[\s\S]*text-align:\s*center;[\s\S]*text-transform:\s*none;[\s\S]*white-space:\s*nowrap;/,
        'Expected the tennis-ball badge text to keep the centered flex layout with the requested top and bottom offsets'
    );
});
