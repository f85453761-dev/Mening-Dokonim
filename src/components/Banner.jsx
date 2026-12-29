import { useState, useEffect } from 'react'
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

  return (
    <section className="banner">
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
