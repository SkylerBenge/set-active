/**
 * Dalmatian Cursor - Minimal positioning logic
 * CSS handles all styling, transitions, and blend modes
 */

class DalmatianCursor {
  private cursor: HTMLElement

  constructor() {
    console.log('[Dalmatian Cursor] Initializing...')

    // Respect reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      console.log('[Dalmatian Cursor] Reduced motion detected, skipping')
      return
    }

    this.cursor = this.createCursor()
    this.init()
    console.log('[Dalmatian Cursor] Initialized successfully')
  }

  private createCursor(): HTMLElement {
    const cursor = document.createElement('div')
    cursor.className = 'dalmatian-cursor'
    // Start at center of screen
    cursor.style.left = '50%'
    cursor.style.top = '50%'
    document.body.appendChild(cursor)
    console.log('[Dalmatian Cursor] Element created and appended')
    return cursor
  }

  private init(): void {
    // Remove CSS fallback cursor
    document.body.classList.add('dalmatian-cursor-js-loaded')
    console.log('[Dalmatian Cursor] JS loaded class added')

    // Track mouse position - this is all the JS does!
    document.addEventListener('mousemove', (e) => {
      this.cursor.style.left = `${e.clientX}px`
      this.cursor.style.top = `${e.clientY}px`
    })

    // Add hover state for interactive elements
    document.addEventListener('mouseover', (e) => {
      const target = e.target as HTMLElement
      if (this.isInteractive(target)) {
        this.cursor.classList.add('hover')
      }
    })

    document.addEventListener('mouseout', (e) => {
      const target = e.target as HTMLElement
      if (this.isInteractive(target)) {
        this.cursor.classList.remove('hover')
      }
    })
  }

  private isInteractive(element: HTMLElement): boolean {
    return (
      element.tagName === 'A' ||
      element.tagName === 'BUTTON' ||
      element.hasAttribute('role') && element.getAttribute('role') === 'button' ||
      element.classList.contains('button') ||
      element.closest('a, button, [role="button"], .button') !== null
    )
  }
}

// Initialize based on settings
function initDalmatianCursor() {
  // Only on desktop
  if (!window.matchMedia('(min-width: 768px)').matches) {
    return
  }

  const cursorSetting = document.body.dataset.dotCursorEnabled

  if (!cursorSetting || cursorSetting === 'disabled') {
    return
  }

  // Check if homepage only
  if (cursorSetting === 'homepage_only' && window.location.pathname !== '/') {
    return
  }

  new DalmatianCursor()
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDalmatianCursor)
} else {
  initDalmatianCursor()
}
