import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'

// Aylanuvchi reklama bannerlari (karusel)
function Banner({ slides }) {
  const { t } = useSettings()
  const [index, setIndex] = useState(0)

  // Har 5 soniyada keyingi slayd
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  // Telefonda barmoq bilan surish (swipe): chapga — keyingi, o'ngga — oldingi
  const touchX = useRef(null)
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 40) return
    setIndex((i) => (dx < 0 ? (i + 1) % slides.length : (i - 1 + slides.length) % slides.length))
  }

  return (
    <section className="banner" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {slides.map((s, i) => (
        <div key={s.key} className={i === index ? 'slide active' : 'slide'} style={{ background: s.color }}>
          <div className="slide-text">
            <span className="slide-tag">{t(`banner.${s.key}.tag`)}</span>
            <h2>{t(`banner.${s.key}.title`)}</h2>
            <p>{t(`banner.${s.key}.text`)}</p>
            <Link to={s.link} className="slide-btn">{t('banner.buy')}</Link>
          </div>
          {s.image && <img src={s.image} alt="" />}
        </div>
      ))}

      <button className="arrow left" onClick={() => setIndex((index - 1 + slides.length) % slides.length)}>‹</button>
      <button className="arrow right" onClick={() => setIndex((index + 1) % slides.length)}>›</button>
      <div className="dots">
        {slides.map((s, i) => (
          <button key={s.key} className={i === index ? 'dot active' : 'dot'} onClick={() => setIndex(i)} />
        ))}
      </div>
    </section>
  )
}

export default Banner
