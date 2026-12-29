import { useParams, Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { formatPrice } from '../utils'

function OrderSuccess() {
  const { id } = useParams()
  const { orders } = useShop()
  const { t } = useSettings()
  const order = orders.find((o) => String(o.id) === id)

  return (
    <div className="container">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <h1>{t('order.success')}</h1>
        <p className="muted">{t('order.thanks')}</p>
        {order && (
          <div className="success-info">
            <div><span>{t('order.number')}</span><strong>#{order.id}</strong></div>
            <div><span>{t('cart.total')}</span><strong>{formatPrice(order.total, t('currency'))}</strong></div>
            <div><span>{t('checkout.s2')}</span><strong>{t(`delivery.${order.deliveryMethod}`)}</strong></div>
            <div><span>{t('checkout.s3')}</span><strong>{t(`pay.${order.payment}`)}</strong></div>
          </div>
        )}
        <div className="success-buttons">
          <Link to="/profile?tab=orders" className="btn outline">{t('order.toOrders')}</Link>
          <Link to="/catalog" className="btn primary">{t('order.continue')}</Link>
        </div>
      </div>
    </div>
  )
}

export default OrderSuccess
