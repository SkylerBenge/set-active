import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const passwordSection = fs.readFileSync('sections/section-password.liquid', 'utf8');
const passwordLoaderBlock = fs.readFileSync('blocks/_password-loader.liquid', 'utf8');
const passwordProgressScript = fs.readFileSync('src/scripts/theme/password-progress.ts', 'utf8');
const passwordProgressStyles = fs.readFileSync('src/styles/section-password/section-password.scss', 'utf8');

test('password section exposes a dedicated loader block without removing the countdown path', () => {
    assert.match(
        passwordSection,
        /"type": "_password-loader"/,
        'Expected the password section schema to expose the password loader theme block'
    );
    assert.match(
        passwordSection,
        /{% render block %}/,
        'Expected the password section to render theme blocks directly'
    );
    assert.ok(
        fs.existsSync('src/scripts/theme/password-progress.ts'),
        'Expected a dedicated password progress script to exist'
    );
    assert.ok(
        fs.existsSync('snippets/password-loader-knob-svg.liquid'),
        'Expected the password loader fish knob snippet file to exist'
    );
    assert.ok(
        fs.existsSync('blocks/_password-loader.liquid'),
        'Expected the password loader theme block file to exist'
    );
});

test('password loader computes an explicit colored fill behind the moving knob', () => {
    assert.match(
        passwordProgressScript,
        /--password-progress-percent/,
        'Expected the loader controller to drive a single progress percentage custom property'
    );
    assert.doesNotMatch(
        passwordProgressScript,
        /ResizeObserver|clientWidth|getBoundingClientRect|offsetWidth|--password-progress-fill-width|--password-progress-knob-offset/,
        'Expected the loader controller to avoid DOM geometry patches and rely on CSS layout'
    );
    assert.match(
        passwordProgressStyles,
        /--password-progress-fill-head-width/,
        'Expected the loader styles to define a dedicated fill-head width for the fish lead'
    );
    assert.match(
        passwordProgressStyles,
        /--password-progress-fill-head-width: var\(--password-progress-thumb-width\);/,
        'Expected the blue fill to extend through the full fish head width'
    );
    assert.match(
        passwordProgressStyles,
        /width: calc\(/,
        'Expected the loader fill width to be derived declaratively in CSS'
    );
    assert.match(
        passwordProgressStyles,
        /left: calc\(/,
        'Expected the fish position to be derived declaratively in CSS'
    );
});

test('password loader keeps the percentage centered across the full bar while the fish stays decorative', () => {
    assert.match(
        passwordLoaderBlock,
        /password-progress__value/,
        'Expected the loader block to render a dedicated centered percentage label'
    );
    assert.match(
        passwordProgressScript,
        /password-progress__value/,
        'Expected the loader controller to update the centered percentage label'
    );
    assert.match(
        passwordProgressStyles,
        /\.password-progress__value/,
        'Expected the loader styles to target the centered percentage label'
    );
    assert.match(
        passwordProgressStyles,
        /inset: 0;[\s\S]*justify-content: center;/m,
        'Expected the centered percentage label to span the full track'
    );
    assert.doesNotMatch(
        passwordLoaderBlock,
        /password-progress__knob-value/,
        'Expected the fish knob to stop carrying the percentage label'
    );
});

test('password loader owns its own heading and body copy inputs', () => {
    assert.match(
        passwordLoaderBlock,
        /"id": "heading"/,
        'Expected the loader block schema to expose a heading field'
    );
    assert.match(
        passwordLoaderBlock,
        /"id": "heading_size"/,
        'Expected the loader block schema to expose a heading size selector'
    );
    assert.match(
        passwordLoaderBlock,
        /"id": "body"/,
        'Expected the loader block schema to expose a body rich text field'
    );
    assert.match(
        passwordLoaderBlock,
        /password-progress__copy/,
        'Expected the loader block markup to render a dedicated copy wrapper'
    );
    assert.match(
        passwordLoaderBlock,
        /password-progress__heading/,
        'Expected the loader block markup to render a dedicated loader heading'
    );
    assert.match(
        passwordLoaderBlock,
        /password-progress__body/,
        'Expected the loader block markup to render dedicated loader body copy'
    );
    assert.match(
        passwordProgressStyles,
        /\.password-progress__copy/,
        'Expected the loader styles to include spacing for the copy wrapper'
    );
});

test('password loader captures a stable start date instead of resetting to now every tick', () => {
    assert.match(
        passwordProgressScript,
        /if \(!this\.startDate && this\.endDate\) {\s*this\.startDate = new Date\(\)\s*}/m,
        'Expected the loader to capture a single fallback start date when none is provided'
    );
    assert.doesNotMatch(
        passwordProgressScript,
        /this\.startDate\?\.getTime\(\) \?\? now/,
        'Expected the loader to stop resetting the start time to now on each update'
    );
});

test('password loader preserves explicit timezone offsets from merchant input', () => {
    assert.match(
        passwordLoaderBlock,
        /assign loader_start_attr = loader_start_date/,
        'Expected the loader start date attribute to preserve the original merchant input'
    );
    assert.match(
        passwordLoaderBlock,
        /assign loader_end_attr = loader_end_date/,
        'Expected the loader end date attribute to preserve the original merchant input'
    );
    assert.doesNotMatch(
        passwordLoaderBlock,
        /assign loader_start_attr = loader_start_date \| date:/,
        'Expected the loader start date to avoid Liquid date reformatting that can rewrite timezone offsets'
    );
    assert.doesNotMatch(
        passwordLoaderBlock,
        /assign loader_end_attr = loader_end_date \| date:/,
        'Expected the loader end date to avoid Liquid date reformatting that can rewrite timezone offsets'
    );
});

test('password loader animates from zero to the computed percent on first paint', () => {
    assert.match(
        passwordProgressScript,
        /requestAnimationFrame\(\(\) => {\s*this\.updateProgress\(\)\s*}\)/m,
        'Expected the loader to defer the first computed progress write until the next animation frame'
    );
    assert.match(
        passwordProgressStyles,
        /transition: width [^;]+;/,
        'Expected the fill width to animate when the CSS percentage variable changes'
    );
    assert.match(
        passwordProgressStyles,
        /transition: left [^;]+;/,
        'Expected the fish position to animate when the CSS percentage variable changes'
    );
});
