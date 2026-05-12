import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const themeEntry = fs.readFileSync('src/entry/js-dir-theme.ts', 'utf8');
const sectionPath = 'sections/hero-ripple.liquid';
const sectionExists = fs.existsSync(sectionPath);
const sectionMarkup = sectionExists ? fs.readFileSync(sectionPath, 'utf8') : '';
const rippleController = fs.readFileSync('src/scripts/theme/ripple-hero.ts', 'utf8');

test('theme entry registers the ripple hero custom element', () => {
	assert.match(
		themeEntry,
		/import\s+\{\s*RippleHero\s*\}\s+from\s+'@\/scripts\/theme\/ripple-hero'/,
		'Expected the main theme entry to import the ripple hero controller'
	);

	assert.match(
		themeEntry,
		/q\.safeDefineElement\(RippleHero\)/,
		'Expected the main theme entry to register the ripple hero custom element'
	);
});

test('ripple hero section renders a dedicated fallback-first media host', () => {
	assert.ok(sectionExists, 'Expected the ripple hero section file to exist');
	assert.match(
		sectionMarkup,
		/<ripple-hero[\s\S]*data-uc-fallback-image/,
		'Expected the ripple hero section to expose a fallback image layer before enhancing to canvas'
	);
	assert.match(
		sectionMarkup,
		/data-uc-ripple-strength="{{ section\.settings\.ripple_strength }}"/,
		'Expected the ripple hero section to pass ripple strength through data attributes'
	);
	assert.match(
		sectionMarkup,
		/render 'ucoast-style-tag', file: 'css-dir-section-hero-ripple'/,
		'Expected the ripple hero section to load an isolated stylesheet entry'
	);
});

test('ripple hero section schema stays intentionally simple', () => {
	assert.match(
		sectionMarkup,
		/"name": "Hero Ripple"/,
		'Expected a distinct merchant-facing section name'
	);
	assert.match(
		sectionMarkup,
		/"id": "desktop_image"/,
		'Expected a dedicated desktop image picker'
	);
	assert.match(
		sectionMarkup,
		/"id": "mobile_image"/,
		'Expected a dedicated mobile image picker'
	);
	assert.match(
		sectionMarkup,
		/"id": "enable_ripple"/,
		'Expected a merchant toggle for the ripple enhancement'
	);
	assert.match(
		sectionMarkup,
		/"id": "ripple_strength"/,
		'Expected a merchant control for ripple intensity'
	);
	assert.doesNotMatch(
		sectionMarkup,
		/"id": "auto_rotate"|\"id\": \"slider_visual\"|\"id\": \"change_slides_speed\"/,
		'Expected the simplified ripple hero to avoid slideshow controls'
	);
});

test('ripple hero only animates in response to direct interaction', () => {
	assert.doesNotMatch(
		rippleController,
		/scheduleIdleDrop\(/,
		'Expected the ripple hero controller to avoid ambient self-triggered ripple drops'
	);
	assert.doesNotMatch(
		rippleController,
		/dropAt\(this\.renderWidth \* 0\.5, this\.renderHeight \* 0\.72, 90\)/,
		'Expected the ripple hero controller to avoid injecting a startup ripple before hover or touch'
	);
});

test('ripple hero uses the Bourii-style WebGL engine without a jQuery dependency', () => {
	assert.match(
		rippleController,
		/getContext\('webgl'\)|getContext\('experimental-webgl'\)/,
		'Expected the ripple hero controller to initialize a WebGL context like the Bourii ripple engine'
	);
	assert.match(
		rippleController,
		/info\.g \*= 0\.995/,
		'Expected the ripple hero controller to keep the upstream ripple damping model'
	);
	assert.match(
		rippleController,
		/specular = pow\(max\(0\.0, dot\(offset, normalize\(vec2\(-0\.6, 1\.0\)\)\)\), 4\.0\)/,
		'Expected the ripple hero controller to keep the upstream Bourii-style highlight shader'
	);
	assert.doesNotMatch(
		rippleController,
		/['"]jquery['"]|\$\(/,
		'Expected the ripple hero controller to avoid any jQuery dependency'
	);
});
