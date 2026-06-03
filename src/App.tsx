import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

type Customer = {
  id: number
  name: string
  mobile: string
  status: 'waiting' | 'serving' | 'done'
  created_at: string
}

function App() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQueue()
  }, [])

  const fetchQueue = async () => {
    const { data } = await supabase
      .from('queue_entries')
      .select('*')
      .neq('status', 'done')
      .order('created_at', { ascending: true })
    if (data) setCustomers(data)
    setLoading(false)
  }

  const addCustomer = async () => {
    if (!name || !mobile) return
    await supabase.from('queue_entries').insert({ name, mobile, status: 'waiting' })
    setName('')
    setMobile('')
    fetchQueue()
  }

  const nextStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'waiting' ? 'serving' : 'done'
    await supabase.from('queue_entries').update({ status: newStatus }).eq('id', id)
    fetchQueue()
  }

  return (
    <div dir="rtl" style={{ fontFamily: 'Arial', padding: 20, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ color: '#b8860b' }}>💇‍♀️ Queue Beauty</h1>

      <div style={{ background: '#fff8e7', padding: 16, borderRadius: 12, marginBottom: 20 }}>
        <h2>إضافة عميلة</h2>
        <input
          placeholder="الاسم"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ display: 'block', marginBottom: 8, padding: 8, width: '100%', borderRadius: 8, border: '1px solid #ddd' }}
        />
        <input
          placeholder="رقم الجوال"
          value={mobile}
          onChange={e => setMobile(e.target.value)}
          style={{ display: 'block', marginBottom: 8, padding: 8, width: '100%', borderRadius: 8, border: '1px solid #ddd' }}
        />
        <button
          onClick={addCustomer}
          style={{ background: '#b8860b', color: 'white', padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer' }}
        >
          إضافة للطابور
        </button>
      </div>

      <h2>الطابور الحالي</h2>
      {loading ? <p>جاري التحميل...</p> : customers.map(c => (
        <div key={c.id} style={{ background: 'white', padding: 12, borderRadius: 10, marginBottom: 10, boxShadow: '0 2px 8px #0001' }}>
          <strong>{c.name}</strong> — {c.mobile}
          <span style={{ marginRight: 10, color: c.status === 'serving' ? 'green' : 'orange' }}>
            {c.status === 'waiting' ? '⏳ تنتظر' : '✂️ قيد الخدمة'}
          </span>
          <button
            onClick={() => nextStatus(c.id, c.status)}
            style={{ float: 'left', background: '#4caf50', color: 'white', padding: '4px 12px', borderRadius: 6, border: 'none', cursor: 'pointer' }}
          >
            {c.status === 'waiting' ? 'ابدأ الخدمة' : 'إنهاء'}
          </button>
        </div>
      ))}
    </div>
  )
}

export default App