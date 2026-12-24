import Tracker from './Tracker'
import Medicines from './Medicines'
import Vitals from './Vitals'

export default function DailyHealth() {
  return <div className="stack" style={{ gap: 28 }}><Tracker /><Vitals /><Medicines /></div>
}
