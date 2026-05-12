import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const pageSidebarSection = fs.readFileSync('sections/page-sidebar.liquid', 'utf8');

test('sidebar menu wraps accordion groups in list items', () => {
    assert.match(
        pageSidebarSection,
        /<li{% if link\.links == blank %} class="s-down-hide"{% endif %}>\s*{% if link\.links != blank %}\s*<details/s,
        'Expected accordion groups to be wrapped in an li before rendering details'
    );
});

test('sidebar menu renders child links inside a nested list', () => {
    assert.match(
        pageSidebarSection,
        /<ul class="sidebar__submenu list-unstyled">[\s\S]*{% for childlink in link\.links %}[\s\S]*<li>/,
        'Expected child links to render inside a nested ul'
    );
});

test('sidebar menu closes the nested child list before the accordion content wrapper closes', () => {
    assert.match(
        pageSidebarSection,
        /{% for childlink in link\.links %}[\s\S]*{% endfor %}\s*<\/ul>\s*<\/div>/,
        'Expected accordion content containers to close the nested ul before closing the wrapper div'
    );
});
