const DELAY_MS = 480
const MOVE_TOLERANCE_PX = 10

export const longPress = {
  mounted(el, binding) {
    const state = { timer: null, x: 0, y: 0, fired: false }

    const clear = () => {
      clearTimeout(state.timer)
      state.timer = null
    }

    const start = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      state.fired = false
      state.x = event.clientX
      state.y = event.clientY
      state.timer = setTimeout(() => {
        state.fired = true
        navigator.vibrate?.(18)
        binding.value?.(event)
      }, DELAY_MS)
    }

    const move = (event) => {
      if (state.timer && Math.hypot(event.clientX - state.x, event.clientY - state.y) > MOVE_TOLERANCE_PX) clear()
    }

    const swallowClick = (event) => {
      if (!state.fired) return
      event.preventDefault()
      event.stopPropagation()
      state.fired = false
    }

    const noMenu = (event) => event.preventDefault()

    const listeners = [
      ['pointerdown', start],
      ['pointermove', move],
      ['pointerup', clear],
      ['pointercancel', clear],
      ['pointerleave', clear],
      ['contextmenu', noMenu],
    ]
    for (const [name, fn] of listeners) el.addEventListener(name, fn)
    el.addEventListener('click', swallowClick, true)

    el._longPressCleanup = () => {
      clear()
      for (const [name, fn] of listeners) el.removeEventListener(name, fn)
      el.removeEventListener('click', swallowClick, true)
    }
  },

  unmounted(el) {
    el._longPressCleanup?.()
  },
}
