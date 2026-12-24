import Vault from './Vault'
import VerifiedReport from './VerifiedReport'

export default function TrustCenter() {
  return <div className="stack" style={{ gap: 28 }}><Vault /><VerifiedReport /></div>
}
