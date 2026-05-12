import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const mainProductSection = fs.readFileSync(
	'sections/main-product.liquid',
	'utf8'
)
const cardProductContentSnippet = fs.readFileSync(
	'snippets/card-product-content.liquid',
	'utf8'
)
const productThumbnailSnippet = fs.readFileSync(
	'snippets/product-thumbnail.liquid',
	'utf8'
)
const buildSetInfoSnippet = fs.readFileSync(
	'snippets/product-build-set-info.liquid',
	'utf8'
)

test('PDP tag block uses a valid Liquid contains operator for back-ordered tags', () => {
	assert.doesNotMatch(
		mainProductSection,
		/product_tag_value\s+contain\s+['"]back-ordered['"]/,
		'Expected PDP back-ordered matching to use the Liquid contains operator'
	)

	assert.match(
		mainProductSection,
		/product_tag_value\s+contains\s+['"]back-ordered['"]/,
		'Expected PDP tag block to recognize back-ordered tags'
	)
})

test('manual sold-out badges normalize merchant tag casing and hyphenation', () => {
	for (const [name, source] of [
		['card product content', cardProductContentSnippet],
		['product thumbnail', productThumbnailSnippet],
	]) {
		assert.match(
			source,
			/\|\s*downcase\s*\|\s*strip/,
			`Expected ${name} sold-out matching to normalize metafield text`
		)

		assert.match(
			source,
			/contains\s+['"]sold out['"][\s\S]*contains\s+['"]sold-out['"]/,
			`Expected ${name} to recognize sold out and sold-out tags`
		)
	}
})

test('build-set tag labels include back-ordered products', () => {
	const backOrderedMatches =
		buildSetInfoSnippet.match(/contains\s+["']back-ordered["']/g) ?? []

	assert.equal(
		backOrderedMatches.length,
		2,
		'Expected both grouped and fallback build-set product tag logic to recognize back-ordered'
	)

	assert.match(
		buildSetInfoSnippet,
		/assign\s+build_set_product_tag_label\s+=\s+["']Back-ordered["']/,
		'Expected grouped build-set products to render the Back-ordered label'
	)

	assert.match(
		buildSetInfoSnippet,
		/assign\s+main_build_set_product_tag_label\s+=\s+["']Back-ordered["']/,
		'Expected fallback build-set products to render the Back-ordered label'
	)
})
