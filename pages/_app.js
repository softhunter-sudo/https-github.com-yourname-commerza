import '../styles/globals.css'
import Layout from '../components/Layout'
import Notify from '../components/Notify'
import { DataProvider } from '../store/GlobalState'
import { useRouter } from 'next/router'

function MyApp({ Component, pageProps }) {
  const router = useRouter()
  const path = router.pathname || ''

  const useCustomShell =
    path === '/' ||
    path.startsWith('/dashboard') ||
    path.startsWith('/admin') ||
    path.startsWith('/store/')

  return (
    <DataProvider>
      <Notify />
      {useCustomShell ? (
        <Component {...pageProps} />
      ) : (
        <Layout>
          <Component {...pageProps} />
        </Layout>
      )}
    </DataProvider>
  )
}

export default MyApp
