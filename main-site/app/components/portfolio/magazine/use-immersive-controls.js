import { useEffect } from 'react'

export function useImmersiveControls(shell, immersive) {
  useEffect(() => {
    if (!immersive) return
    const node = shell.current
    const toolbar = node.querySelector('.pf-toolbar')
    const handle = node.querySelector('.mg-reveal')
    let timer
    let held = false
    let hovering = false
    function hide() {
      if (held || hovering || toolbar.querySelector('[data-popup-open], :focus-visible')) {
        timer = setTimeout(hide, 500)
        return
      }
      if (toolbar.contains(document.activeElement)) document.activeElement.blur()
      node.setAttribute('data-quiet', 'true')
    }
    function reveal() {
      clearTimeout(timer)
      node.removeAttribute('data-quiet')
      timer = setTimeout(hide, 2100)
    }
    function request() {
      reveal()
      if (handle.matches(':focus-visible')) toolbar.querySelector('button')?.focus()
    }
    function move(e) {
      if (e.pointerType !== 'mouse' || e.buttons) return
      hovering = toolbar.contains(e.target)
      if (hovering || e.clientY <= 16) reveal()
    }
    function hold() { held = true; reveal() }
    function release() {
      if (!held) return
      held = false
      reveal()
    }
    function leave() { hovering = false }
    reveal()
    const listeners = [
      [handle, 'click', request], [node, 'pointermove', move], [node, 'pointerleave', leave],
      [toolbar, 'pointerdown', hold], [toolbar, 'focusin', reveal], [toolbar, 'keydown', reveal],
      [window, 'pointerup', release], [window, 'pointercancel', release], [window, 'blur', release],
    ]
    for (const [target, name, handler] of listeners) target.addEventListener(name, handler)
    return () => {
      clearTimeout(timer)
      node.removeAttribute('data-quiet')
      for (const [target, name, handler] of listeners) target.removeEventListener(name, handler)
    }
  }, [immersive, shell])
}
