import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const parseThemeJson = (path) => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, ''));

const settingsSchema = JSON.parse(fs.readFileSync('config/settings_schema.json', 'utf8'));
const headerSection = fs.readFileSync('sections/header.liquid', 'utf8');
const passwordSection = fs.readFileSync('sections/section-password.liquid', 'utf8');
const defaultLocale = parseThemeJson('locales/en.default.json');

test('customer account menu setting is still available for the header account component', () => {
    const customerAccountSection = settingsSchema.find((section) => section.name === 'Customer account');

    assert.ok(customerAccountSection, 'Expected customer account settings to still exist');

    const menuSetting = customerAccountSection.settings.find((setting) => setting.id === 'customer_account_menu');

    assert.ok(menuSetting, 'Expected a customer account menu selector');
    assert.equal(menuSetting.type, 'link_list');
});

test('header still renders the reusable account component in desktop and drawer navigation', () => {
    const renderMatches = headerSection.match(/render 'header-account'/g) ?? [];

    assert.equal(
        renderMatches.length,
        2,
        'Expected the reusable header account snippet to be rendered in both header contexts'
    );
});

test('password page still exposes the tennis ball feature wiring', () => {
    assert.match(
        passwordSection,
        /js-optional-password-tennis-ball\.ts/,
        'Expected the optional password tennis ball entrypoint to still be rendered'
    );
    assert.match(
        passwordSection,
        /password-tennis-ball-svg/,
        'Expected the password tennis ball SVG snippet to still be rendered'
    );
    assert.match(
        passwordSection,
        /"id": "tennis_ball"/,
        'Expected the password section schema to keep the tennis ball toggle'
    );
    assert.equal(
        defaultLocale.general.password_page.tennis_ball_hint,
        'Grab me',
        'Expected the tennis ball hint copy to remain available'
    );
    assert.ok(
        fs.existsSync('snippets/password-tennis-ball-svg.liquid'),
        'Expected the password tennis ball SVG snippet file to still exist'
    );
});

test('password page can opt into image-only ripple media enhancement', () => {
    assert.match(
        passwordSection,
        /"id": "ripple_background"/,
        'Expected the password section schema to expose a ripple background toggle'
    );
    assert.match(
        passwordSection,
        /<ripple-hero[\s\S]*section\.settings\.ripple_background[\s\S]*data-uc-fallback-image/,
        'Expected the password section to reuse the ripple host markup when image ripple is enabled'
    );
    assert.match(
        passwordSection,
        /section\.settings\.video == blank[\s\S]*section\.settings\.mobile_video == blank/,
        'Expected password ripple enhancement to stay disabled when password videos are configured'
    );
    assert.match(
        passwordSection,
        /<ripple-hero[\s\S]*section-password__media[\s\S]*section-password__header[\s\S]*section-password__content[\s\S]*<\/ripple-hero>/,
        'Expected the password header and content layers to live inside the ripple host so hover and touch events reach the controller'
    );
});
