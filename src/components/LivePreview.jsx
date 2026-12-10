import { useEffect, useRef } from 'react'

// Shows a project really running inside its card.
// The app is loaded at desktop size (1280 × 800) and scaled down to fit the card.
const WIDTH = 1280

export default function LivePreview({ src, title }) {
  const ref = useRef(null)

  useEffect(() => {
    const box = ref.current
    const fit = () => box.style.setProperty('--scale', box.clientWidth / WIDTH)
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(box)
    return () => watcher.disconnect()
  }, [])

  return (
    <a className="preview" href={src} target="_blank" rel="noreferrer" ref={ref} aria-label={`Open ${title} live`}>
      <span className="preview-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>Live</span>
      </span>
      <span className="preview-screen">
        <iframe src={src} title={`${title} running live`} loading="lazy" tabIndex={-1} />
      </span>
    </a>
  )
}
