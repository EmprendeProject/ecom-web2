import logoEcom from '../assets/logo/LOGO ECOM.webp'

export function EcomLogo({ className = '', animated = false }) {
  return (
    <img
      src={logoEcom}
      alt="eCOM®"
      width="1200"
      height="226"
      decoding="async"
      className={`ecom-logo-svg ${animated ? 'is-animated' : ''} ${className}`.trim()}
    />
  )
}
