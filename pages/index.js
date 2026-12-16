import Head from 'next/head'
import Link from 'next/link'
import { useContext } from 'react'
import { DataContext } from '../store/GlobalState'
import { TEMPLATES } from '../utils/templatesData'

export default function CommerzaHome() {
  const { state } = useContext(DataContext)
  const { auth } = state
  const isLoggedIn = Boolean(auth && auth.user)
  const isAdmin = auth?.user?.role === 'admin' || auth?.user?.root

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#202223' }}>
      <Head>
        <title>Commerza — Multi-Store E-Commerce Website Builder</title>
      </Head>

      {/* Light Shopify-Inspired Navigation */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white" style={{ borderBottom: '1px solid #e1e3e5', padding: '0.9rem 1.5rem' }}>
        <div className="container">
          <Link href="/">
            <a className="navbar-brand d-flex align-items-center font-weight-bold" style={{ fontSize: '1.35rem', color: '#202223', letterSpacing: '-0.02em' }}>
              <span style={{ width: 34, height: 34, borderRadius: 9, background: '#0d9488', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                <i className="fas fa-store text-white" style={{ fontSize: '0.95rem' }} />
              </span>
              Commerza
            </a>
          </Link>
          <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#czNav">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="czNav">
            <ul className="navbar-nav mx-auto">
              <li className="nav-item"><a className="nav-link font-weight-medium px-3" href="#features">Features</a></li>
              <li className="nav-item"><a className="nav-link font-weight-medium px-3" href="#how-it-works">How It Works</a></li>
              <li className="nav-item"><a className="nav-link font-weight-medium px-3" href="#templates">Templates</a></li>
              <li className="nav-item"><a className="nav-link font-weight-medium px-3" href="#faq">FAQ</a></li>
            </ul>
            <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Link href="/admin">
                      <a className="cz-btn-outline btn-sm">Admin Panel</a>
                    </Link>
                  )}
                  <Link href="/dashboard">
                    <a className="cz-btn-primary btn-sm">Go to Dashboard</a>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/signin">
                    <a className="font-weight-medium px-2" style={{ color: '#202223' }}>Sign In</a>
                  </Link>
                  <Link href="/register">
                    <a className="cz-btn-primary">Create Your Store</a>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Light Hero Section */}
      <section className="cz-hero-bg py-5" style={{ paddingTop: '5rem', paddingBottom: '5rem' }}>
        <div className="container py-4">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <span className="badge badge-pill px-3 py-2 mb-3" style={{ background: '#ccfbf1', color: '#0f766e', fontSize: '0.85rem', fontWeight: 600 }}>
                Commerza Commerce Platform
              </span>
              <h1 className="font-weight-bold mb-3" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.35rem)', lineHeight: 1.15, fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#202223' }}>
                Launch Your Online Store in Minutes with Commerza
              </h1>
              <p className="mb-4" style={{ fontSize: '1.1rem', color: '#4a4f55', maxWidth: 600, lineHeight: 1.65 }}>
                A complete, simplified Shopify-inspired platform where entrepreneurs can register, pick from 8 professionally designed storefront templates, customize branding, accept COD &amp; Easypaisa payments, and manage orders from one unified dashboard.
              </p>
              <div className="d-flex flex-wrap" style={{ gap: '1rem' }}>
                <Link href={isLoggedIn ? '/dashboard' : '/register'}>
                  <a className="cz-btn-primary" style={{ padding: '0.85rem 1.75rem', fontSize: '1rem' }}>
                    Create Your Store <i className="fas fa-arrow-right ml-1" />
                  </a>
                </Link>
                <a href="#features" className="cz-btn-outline" style={{ padding: '0.85rem 1.75rem', fontSize: '1rem' }}>
                  Explore Features
                </a>
              </div>
            </div>
            <div className="col-lg-5 mt-5 mt-lg-0">
              <div className="cz-card p-4" style={{ borderRadius: 16 }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="font-weight-bold" style={{ color: '#202223' }}>Commerza Storefront Engine</span>
                  <span className="badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>Live Multi-Tenant</span>
                </div>
                <div className="p-3 mb-3" style={{ background: '#f6f6f7', borderRadius: 10, border: '1px solid #e1e3e5' }}>
                  <small className="text-muted d-block mb-1">Independent Store URLs</small>
                  <code style={{ color: '#0d9488', fontWeight: 600 }}>/store/fashion-hub</code> · <code style={{ color: '#0d9488', fontWeight: 600 }}>/store/tech-zone</code>
                </div>
                <div className="row no-gutters" style={{ gap: '0.75rem' }}>
                  <div className="col p-3" style={{ background: '#f6f6f7', borderRadius: 10, border: '1px solid #e1e3e5' }}>
                    <div className="h4 font-weight-bold mb-0" style={{ color: '#0d9488' }}>8</div>
                    <small className="text-muted">Store Templates</small>
                  </div>
                  <div className="col p-3" style={{ background: '#f6f6f7', borderRadius: 10, border: '1px solid #e1e3e5' }}>
                    <div className="h4 font-weight-bold mb-0" style={{ color: '#0d9488' }}>COD + EP</div>
                    <small className="text-muted">Local Payments</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-5" style={{ background: '#f6f6f7' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="font-weight-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Everything You Need to Sell Online</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: 620 }}>Built with strict multi-tenant data isolation so every store owner gets a private, secure, and customizable e-commerce workspace.</p>
          </div>
          <div className="row">
            {[
              { icon: 'fa-palette', title: '8 Ready-Made Templates', desc: 'Switch between Fashion, Electronics, Grocery, Beauty, Furniture, Footwear, General, and Minimal Modern designs.' },
              { icon: 'fa-sliders-h', title: 'No-Code Customization', desc: 'Update your store logo, brand colors, hero banner, contact details, and footer text with live preview.' },
              { icon: 'fa-box-open', title: 'Product & Category Manager', desc: 'Add products with pricing, discounts, stock tracking, and store-specific categories.' },
              { icon: 'fa-shopping-bag', title: 'Order & Customer CRM', desc: 'Track Pending, Confirmed, Shipped, and Delivered orders alongside customer spending history.' },
              { icon: 'fa-money-bill-wave', title: 'COD & Easypaisa Ready', desc: 'Enable Cash on Delivery or configure manual Easypaisa account instructions with TID verification.' },
              { icon: 'fa-shield-alt', title: 'Multi-Store Isolation', desc: 'Every API route validates store ownership on the server so store data remains completely private.' }
            ].map((f, idx) => (
              <div key={idx} className="col-md-6 col-lg-4 mb-4">
                <div className="cz-card h-100">
                  <div className="mb-3" style={{ width: 44, height: 44, borderRadius: 10, background: '#ccfbf1', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`fas ${f.icon}`} />
                  </div>
                  <h5 className="font-weight-bold mb-2">{f.title}</h5>
                  <p className="text-muted mb-0" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="font-weight-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>How Commerza Works</h2>
            <p className="text-muted">Go from idea to a live public storefront in three simple steps.</p>
          </div>
          <div className="row">
            {[
              { step: '01', title: 'Register & Create Store', desc: 'Sign up for a Commerza account and set your store name, unique URL slug, and category.' },
              { step: '02', title: 'Choose & Customize Template', desc: 'Preview 8 distinct storefront designs, apply your favorite, and tailor colors and hero content.' },
              { step: '03', title: 'Add Products & Start Selling', desc: 'Upload products, enable COD or Easypaisa, and share your public /store/your-slug link.' }
            ].map((item, idx) => (
              <div key={idx} className="col-md-4 mb-4">
                <div className="p-4 h-100" style={{ border: '1px solid #e1e3e5', borderRadius: 12, background: '#ffffff' }}>
                  <span className="font-weight-bold" style={{ color: '#0d9488', fontSize: '1.5rem' }}>{item.step}</span>
                  <h5 className="font-weight-bold mt-2 mb-2">{item.title}</h5>
                  <p className="text-muted mb-0" style={{ fontSize: '0.95rem' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template Showcase */}
      <section id="templates" className="py-5" style={{ background: '#f6f6f7' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="font-weight-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Professionally Designed Store Templates</h2>
            <p className="text-muted">Each template has its own layout, typography, navigation style, and product card design.</p>
          </div>
          <div className="row">
            {TEMPLATES.map((tpl) => (
              <div key={tpl.slug} className="col-md-6 col-lg-3 mb-4">
                <div className="cz-card h-100 p-0 overflow-hidden d-flex flex-column">
                  <div style={{ height: 110, background: tpl.accentBg, borderBottom: '1px solid #e1e3e5', padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: tpl.defaultSecondary }}>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="badge" style={{ background: tpl.defaultPrimary, color: '#fff' }}>{tpl.category}</span>
                      {tpl.badge && <small className="font-weight-bold">{tpl.badge}</small>}
                    </div>
                    <div style={{ fontFamily: tpl.fontFamily, fontSize: '1.15rem', fontWeight: 700 }}>{tpl.name}</div>
                  </div>
                  <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                    <p className="text-muted small mb-3">{tpl.description}</p>
                    <Link href={isLoggedIn ? '/dashboard/templates' : '/register'}>
                      <a className="cz-btn-outline btn-sm btn-block justify-content-center">Use Template</a>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-5 bg-white">
        <div className="container py-4" style={{ maxWidth: 820 }}>
          <div className="text-center mb-4">
            <h2 className="font-weight-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Frequently Asked Questions</h2>
          </div>
          {[
            { q: 'Can I create multiple stores under one account?', a: 'Yes! Commerza supports creating and managing multiple independent stores from your Store Owner Dashboard.' },
            { q: 'How do Easypaisa payments work?', a: 'Store owners enter their Easypaisa account details in Payment Settings. Customers see those instructions at checkout, submit their Transaction ID (TID), and owners verify it in Orders.' },
            { q: 'Is my store data isolated from other stores?', a: 'Yes. Every product, category, order, and customer record is scoped to a specific storeId and verified on the server.' }
          ].map((item, idx) => (
            <div key={idx} className="mb-3 p-4" style={{ border: '1px solid #e1e3e5', borderRadius: 12 }}>
              <h6 className="font-weight-bold mb-1">{item.q}</h6>
              <p className="text-muted mb-0 small">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Light Footer */}
      <footer className="py-4 bg-white" style={{ borderTop: '1px solid #e1e3e5', color: '#6d7175' }}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center">
          <div className="font-weight-bold" style={{ color: '#202223' }}>Commerza</div>
          <small>© {new Date().getFullYear()} Commerza Multi-Store E-Commerce Platform. All rights reserved.</small>
        </div>
      </footer>
    </div>
  )
}
