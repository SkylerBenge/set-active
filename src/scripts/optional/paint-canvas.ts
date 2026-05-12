import { UcoastEl } from '@/scripts/core/UcoastEl'
import { TsDOM as q } from '@/scripts/core/TsDOM'	
import { PaintSurface } from '@/scripts/optional/paint-surface'

export class PaintCanvas extends UcoastEl {
    static htmlSelector = 'paint-canvas'
	toolsContainer?: HTMLElement
	colorsContainer?: HTMLElement
	surfaceElement?: PaintSurface
	footerElement?: HTMLElement
	private undoButton?: HTMLButtonElement
	private redoButton?: HTMLButtonElement
	private resetButton?: HTMLButtonElement
	private saveButton?: HTMLButtonElement
	private paintToolButton?: HTMLButtonElement
	private eraseToolButton?: HTMLButtonElement
	private moveToolButton?: HTMLButtonElement
	private brushToolButton?: HTMLButtonElement
	private infoButton?: HTMLButtonElement
	private liveRegion?: HTMLElement
	private onKeydown?: (e: KeyboardEvent) => void
	private warnTimeoutId?: number
	private hotkeysActive: boolean = false
	private log(...args: unknown[]) {
		// Filter in DevTools by: paint-canvas
		console.debug('[paint-canvas][canvas]', ...args)
	}
	private callSurface(action: (s: PaintSurface) => void) {
		// If already upgraded, invoke immediately
		if (this.surfaceElement instanceof PaintSurface) {
			action(this.surfaceElement)
			return
		}
		// Otherwise wait for definition, then re-query and invoke if upgraded
		customElements
			.whenDefined(PaintSurface.htmlSelector)
			.then(() => {
				const el = q.os<HTMLElement>('paint-surface', this)
				if (el instanceof PaintSurface) {
					this.surfaceElement = el
					action(el)
				} else {
					this.log('surface not upgraded yet after whenDefined')
				}
			})
			.catch((e) => this.log('whenDefined error', e))
	}

	constructor() {
		super()
	}

	override connectedCallback() {
		super.connectedCallback()
		this.log('connected')
		this.toolsContainer = q.os('.paint-canvas-tools', this)
		this.log('toolsContainer', !!this.toolsContainer)
		this.colorsContainer = q.os('.paint-canvas-colors', this)
		this.log('colorsContainer', !!this.colorsContainer)
		this.surfaceElement = q.os<PaintSurface>('paint-surface', this)
		this.log('surfaceElement', !!this.surfaceElement)
		this.footerElement = q.os('.paint-canvas-footer', this)
		this.log('footerElement', !!this.footerElement)
		this.liveRegion = q.os('[data-live-region]', this)

		this.hookTools()
		this.hookColors()
		this.hookFooter()
		this.hookInfoPopup()
		this.initializeDefaults()
		this.addHistoryListener()

		// Track when this instance is active for keyboard shortcuts
		this.addEventListener('pointerenter', () => {
			this.hotkeysActive = true
		})
		this.addEventListener('pointerleave', () => {
			this.hotkeysActive = false
		})
		this.addEventListener('focusin', () => {
			this.hotkeysActive = true
		})
		this.addEventListener('focusout', () => {
			this.hotkeysActive = false
		})

		// Keyboard shortcuts: P (paint), M (move), E (erase), R (reset), S (save)
		this.onKeydown = (e: KeyboardEvent) => {
			if (!this.hotkeysActive) return
			if ((e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable="true"]')) return
			// Ignore when using modifier keys (prevents Cmd+R/Ctrl+R etc. from triggering reset)
			if (e.metaKey || e.ctrlKey || e.altKey) return
			const key = e.key?.toLowerCase()
			if (key === 'p') {
				this.paintToolButton?.click()
				this.paintToolButton?.focus()
				this.announce('Paint mode')
			} else if (key === 'm') {
				this.moveToolButton?.click()
				this.moveToolButton?.focus()
				this.announce('Move mode')
			} else if (key === 'e') {
				this.eraseToolButton?.click()
				this.eraseToolButton?.focus()
				this.announce('Erase mode')
			} else if (key === 'r') {
				this.resetButton?.click()
			} else if (key === 's') {
				this.saveButton?.click()
				this.announce('Saving image. Download will start shortly.')
			}
		}
		document.addEventListener('keydown', this.onKeydown)

		// Show the warning popup 60 seconds BEFORE the countdown finishes
		const timerEl = q.os<HTMLElement>('ps-timer', this)
		const warn = q.os<HTMLElement>('.paint-canvas-popup', this)
		if (timerEl && warn) {
			const raw = timerEl.getAttribute('data-date') || ''
			// Parse "YYYY-MM-DD HH:MM:SS" as local time
			const parsed = raw.replace(' ', 'T')
			const targetMs = Date.parse(parsed)
			if (!Number.isNaN(targetMs)) {
				const now = Date.now()
				const msUntilEnd = Math.max(0, targetMs - now)
				const showAt = Math.max(0, msUntilEnd - 60000)
				if (msUntilEnd <= 60000) {
					// Less than a minute remaining: show immediately
					warn.classList.add('active')
					warn.setAttribute('aria-hidden', 'false')
					this.announce('Warning')
				} else {
					this.warnTimeoutId = window.setTimeout(() => {
						if (!warn.isConnected) return
						if (!warn.classList.contains('active')) {
							warn.classList.add('active')
							warn.setAttribute('aria-hidden', 'false')
							this.announce('Warning')
						}
					}, showAt)
				}
			}
		}
	}

	override disconnectedCallback() {
		super.disconnectedCallback?.()
		if (this.onKeydown) document.removeEventListener('keydown', this.onKeydown)
		if (this.warnTimeoutId) window.clearTimeout(this.warnTimeoutId)
	}

	private hookTools() {
		if (!this.toolsContainer) return
		this.paintToolButton = this.toolsContainer.querySelector<HTMLButtonElement>('button[data-role="paint"]') || undefined
		this.eraseToolButton = this.toolsContainer.querySelector<HTMLButtonElement>('button[data-role="erase"]') || undefined
		this.moveToolButton = this.toolsContainer.querySelector<HTMLButtonElement>('button[data-role="move"]') || undefined
		this.brushToolButton = this.toolsContainer.querySelector<HTMLButtonElement>('button[data-role="brush"]') || undefined
		this.infoButton = this.toolsContainer.querySelector<HTMLButtonElement>('button[data-role="info"]') || undefined
		this.log('hookTools: roles', {
			paint: !!this.paintToolButton,
			erase: !!this.eraseToolButton,
			move: !!this.moveToolButton,
			brush: !!this.brushToolButton,
			info: !!this.infoButton,
		})

		this.paintToolButton?.addEventListener('click', () => {
			this.log('tool: paint')
			this.setActiveToolButton(this.paintToolButton!)
			this.callSurface((s) => s.selectPaintTool())
			this.paintToolButton?.focus()
			this.announce('Paint mode')
		})
		this.brushToolButton?.addEventListener('click', () => {
			this.log('tool: brush')
			this.setActiveToolButton(this.brushToolButton!)
			this.callSurface((s) => s.selectBrushTool())
			this.brushToolButton?.focus()
			this.announce('Brush mode')
		})
		this.eraseToolButton?.addEventListener('click', () => {
			this.log('tool: erase')
			this.setActiveToolButton(this.eraseToolButton!)
			this.callSurface((s) => s.selectEraseTool())
			this.eraseToolButton?.focus()
			this.announce('Erase mode')
		})
		this.moveToolButton?.addEventListener('click', () => {
			this.log('tool: move')
			this.setActiveToolButton(this.moveToolButton!)
			this.callSurface((s) => s.selectMoveTool())
			this.moveToolButton?.focus()
			this.announce('Move mode')
		})

		// Emoji buttons: [data-emoji]
		const emojiButtons = Array.from(this.toolsContainer.querySelectorAll<HTMLButtonElement>('button[data-emoji]'))
		this.log('hookTools: emojiButtons', emojiButtons.length)
		emojiButtons.forEach((btn) => {
			const emojiFromData = btn.getAttribute('data-emoji')
			if (!emojiFromData) return
			btn.addEventListener('click', () => {
				const emoji = emojiFromData?.trim() || null
				this.log('tool: emoji', emoji)
				// Toggle off if same emoji already selected
				const isActive = btn.classList.contains('active')
				this.clearActiveToolButtons()
				if (isActive) {
					this.log('emoji: deactivate')
					btn.classList.remove('active')
					btn.setAttribute('aria-pressed', 'false')
					this.callSurface((s) => s.selectEmoji(null))
				} else {
					this.log('emoji: activate')
					btn.classList.add('active')
					btn.setAttribute('aria-pressed', 'true')
					this.callSurface((s) => s.selectEmoji(emoji))
					btn.focus()
					this.announce('Emoji tool selected')
				}
			})
		})
	}

	private hookColors() {
		if (!this.colorsContainer) return
		const radios = Array.from(
			this.colorsContainer.querySelectorAll<HTMLInputElement>(
				'.paint-canvas-colors__radio'
			)
		)
		this.log('hookColors: radios', radios.length)
		radios.forEach((radio) => {
			radio.addEventListener('change', () => {
				if (!radio.checked) return
				this.log('color: change', radio.value)
				this.callSurface((s) => s.setColor(radio.value))
				this.announce('Color selected')
			})
		})
	}

	private hookFooter() {
		if (!this.footerElement) return
		// Query by data-role for more maintainable code
		this.undoButton = this.footerElement.querySelector<HTMLButtonElement>(
			'button[data-role="undo"]'
		) || undefined
		this.redoButton = this.footerElement.querySelector<HTMLButtonElement>(
			'button[data-role="redo"]'
		) || undefined
		this.resetButton = this.footerElement.querySelector<HTMLButtonElement>(
			'button[data-role="reset"]'
		) || undefined
		this.saveButton = this.footerElement.querySelector<HTMLButtonElement>(
			'button[data-role="save"]'
		) || undefined
		this.log('hookFooter: buttons', {
			undo: !!this.undoButton,
			redo: !!this.redoButton,
			reset: !!this.resetButton,
			save: !!this.saveButton,
		})

		this.undoButton?.addEventListener('click', () => {
			this.log('action: undo')
			this.callSurface((s) => s.undo())
			this.announce('Undid last action')
		})
		this.redoButton?.addEventListener('click', () => {
			this.log('action: redo')
			this.callSurface((s) => s.redo())
			this.announce('Redid last action')
		})
		this.resetButton?.addEventListener('click', () => {
			this.log('action: reset')
			const confirmed = window.confirm(
				'Are you sure you want to reset your canvas?'
			)
			if (!confirmed) {
				this.log('action: reset cancelled')
				this.announce('Reset cancelled')
				return
			}
			this.callSurface((s) => s.reset())
			this.paintToolButton?.focus()
			this.announce('Canvas reset. All fills cleared.')
		})
		this.saveButton?.addEventListener('click', () => {
			this.log('action: save')
			this.callSurface((s) => s.saveAsImage())
			this.announce('Saving image. Download will start shortly.')
		})
	}

	private hookInfoPopup() {
		// Toggle the info popup visibility
		const infoPopup = q.os('.paint-canvas-info', this)
		// Close buttons (works for both warning/info popups)
		const allCloseButtons = this.querySelectorAll('.paint-canvas-popup-close')
		allCloseButtons.forEach((btn) => {
			btn.addEventListener('click', () => {
				const container = (btn as HTMLElement).closest('.paint-canvas-popup') as HTMLElement | null
				if (container) {
					container.classList.remove('active')
					container.setAttribute('aria-hidden', 'true')
				}
			})
		})
		this.infoButton?.addEventListener('click', () => {
			if (!infoPopup) return
			const isActive = infoPopup.classList.contains('active')
			if (isActive) {
				this.log('info: hide')
				infoPopup.classList.remove('active')
				infoPopup.setAttribute('aria-hidden', 'true')
			} else {
				this.log('info: show')
				infoPopup.classList.add('active')
				infoPopup.setAttribute('aria-hidden', 'false')
				// Focus management: move focus to close button
				const closeBtn = infoPopup.querySelector<HTMLElement>('.paint-canvas-popup-close')
				closeBtn?.focus()
			}
		})
	}

	private initializeDefaults() {
		// Default tool active state (Paint)
		if (this.paintToolButton) this.setActiveToolButton(this.paintToolButton)
		// Set initial color from checked radio if present
		const initial = q.os<HTMLInputElement>(
			'.paint-canvas-colors__radio:checked',
			this
		)
		if (initial) {
			this.log('init color', initial.value)
			this.callSurface((s) => s.setColor(initial.value))
		}
	}

	private addHistoryListener() {
		this.addEventListener('paint:historychange', (e) => {
			const detail = (e as CustomEvent).detail as {
				canUndo: boolean
				canRedo: boolean
			}
			this.log('history: change', detail)
			if (this.undoButton) this.undoButton.disabled = !detail.canUndo
			if (this.redoButton) this.redoButton.disabled = !detail.canRedo
		})
	}

	private clearActiveToolButtons() {
		if (!this.toolsContainer) return
		const buttons = this.toolsContainer.querySelectorAll<HTMLButtonElement>('button')
		buttons.forEach((b) => {
			b.classList.remove('active')
			b.setAttribute('aria-pressed', 'false')
		})
	}

	private setActiveToolButton(button: HTMLButtonElement) {
		this.clearActiveToolButtons()
		button.classList.add('active')
		button.setAttribute('aria-pressed', 'true')
	}

	private announce(message: string) {
		if (!this.liveRegion) return
		this.liveRegion.textContent = message
	}
}
