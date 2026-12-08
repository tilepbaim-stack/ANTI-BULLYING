import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import {
  HeartHandshake, ShieldCheck, MessageCircleHeart, Brain, LockKeyhole,
  Send, LogIn, LogOut, RefreshCw, CircleAlert, CheckCircle2, HandHeart,
  BookOpen, ChevronRight, Eye, EyeOff
} from 'lucide-react'

const initialForm = {
  report_type: 'bullying',
  message: '',
  urgency: 'normal',
  contact_method: '',
  contact_value: '',
}

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [form, setForm] = useState(initialForm)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [mood, setMood] = useState(3)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [session, setSession] = useState(null)
  const [reports, setReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadReports()
    else setReports([])
  }, [session])

  async function submitReport(event) {
    event.preventDefault()
    setNotice('')
    setError('')
    if (!supabase) {
      setError('Сначала нужно настроить подключение к базе данных. Обратитесь к администратору сайта.')
      return
    }
    setSending(true)
    const payload = {
      ...form,
      contact_method: form.contact_method || null,
      contact_value: form.contact_value.trim() || null,
    }
    const { error: submitError } = await supabase.from('student_reports').insert(payload)
    setSending(false)
    if (submitError) {
      setError('Не удалось отправить обращение. Попробуйте позже или обратитесь напрямую к психологу.')
      return
    }
    setForm(initialForm)
    setNotice('Ваше обращение отправлено. Спасибо за доверие. Если вам угрожает опасность прямо сейчас, обратитесь за срочной помощью к взрослому, которому доверяете.')
  }

  async function signIn(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!supabase) return setError('Подключение к Supabase пока не настроено.')
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError('Не удалось войти. Проверьте электронную почту и пароль.')
  }

  async function signOut() {
    await supabase?.auth.signOut()
    setReports([])
  }

  async function loadReports() {
    if (!supabase) return
    setLoadingReports(true)
    setError('')
    const { data, error: loadError } = await supabase
      .from('student_reports')
      .select('id, created_at, report_type, message, urgency, contact_method, contact_value')
      .order('created_at', { ascending: false })
      .limit(100)
    setLoadingReports(false)
    if (loadError) {
      setError('Не удалось загрузить обращения. Убедитесь, что аккаунту психолога выдан доступ.')
      return
    }
    setReports(data || [])
  }

  const dateText = (value) => new Date(value).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => setActiveTab('home')}>
          <span className="brand-mark"><HeartHandshake size={23} /></span>
          <span><strong>ANTI-BULLYING</strong><small>пространство поддержки</small></span>
        </a>
        <nav className="nav">
          <button className={activeTab === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab('home')}>Главная</button>
          <button className={activeTab === 'report' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab('report')}>Попросить о помощи</button>
          <button className={activeTab === 'support' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab('support')}>Поддержка</button>
          <button className={activeTab === 'psychologist' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab('psychologist')}>Кабинет психолога</button>
        </nav>
      </header>

      <main>
        {activeTab === 'home' && <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><ShieldCheck size={15} /> ТВОЯ БЕЗОПАСНОСТЬ ВАЖНА</span>
            <h1>Здесь тебя <em>услышат.</em><br />Ты не один.</h1>
            <p className="hero-text">Пространство, где можно рассказать о травле, получить поддержку и сделать первый шаг к безопасной образовательной среде.</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => setActiveTab('report')}>Мне нужна помощь <ChevronRight size={18} /></button>
              <button className="btn btn-secondary" onClick={() => setActiveTab('support')}>Узнать больше</button>
            </div>
            <div className="trust-note"><LockKeyhole size={15} /> Можно обратиться без указания имени</div>
          </div>
          <div className="hero-art">
            <div className="art-circle"><HeartHandshake size={92} strokeWidth={1.25} /></div>
            <div className="float-card float-one"><span className="float-icon"><HandHeart size={19} /></span><span><b>Поддержка рядом</b><small>Ты заслуживаешь уважения</small></span></div>
            <div className="float-card float-two"><span className="float-icon lavender"><MessageCircleHeart size={19} /></span><span><b>Тебя услышат</b><small>Каждое обращение важно</small></span></div>
          </div>
        </section>}

        {activeTab === 'home' && <section className="feature-grid">
          <article className="feature-card"><span className="feature-icon blue"><ShieldCheck /></span><h3>Безопасное обращение</h3><p>Расскажи о ситуации, которая тебя беспокоит. Имя указывать необязательно.</p><button onClick={() => setActiveTab('report')}>Написать психологу <ChevronRight size={16} /></button></article>
          <article className="feature-card"><span className="feature-icon pink"><Brain /></span><h3>Эмоциональное состояние</h3><p>Небольшая пауза, чтобы прислушаться к себе и понять, какая поддержка нужна.</p><button onClick={() => setActiveTab('support')}>Перейти к практике <ChevronRight size={16} /></button></article>
          <article className="feature-card"><span className="feature-icon green"><HeartHandshake /></span><h3>Поддержка и уважение</h3><p>Узнай, что можно сделать, если ты столкнулся с травлей или стал её свидетелем.</p><button onClick={() => setActiveTab('support')}>Получить поддержку <ChevronRight size={16} /></button></article>
        </section>}

        {activeTab === 'report' && <section className="content-section narrow">
          <span className="eyebrow">ТЫ МОЖЕШЬ РАССКАЗАТЬ</span>
          <h2>Обращение к психологу</h2>
          <p className="section-lead">Опиши, что произошло. Можно не указывать своё имя. Пожалуйста, не добавляй в текст пароли и другие личные данные.</p>
          <form className="panel form-panel" onSubmit={submitReport}>
            <label>О чём ты хочешь сообщить?
              <select value={form.report_type} onChange={e => setForm({ ...form, report_type: e.target.value })}>
                <option value="bullying">Травля / буллинг</option>
                <option value="cyberbullying">Кибербуллинг</option>
                <option value="other">Другая ситуация</option>
              </select>
            </label>
            <label>Расскажи, что случилось <span className="required">*</span>
              <textarea required minLength={10} maxLength={5000} rows={6} placeholder="Напиши столько, сколько считаешь нужным..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              <small className="field-hint">От 10 до 5000 символов.</small>
            </label>
            <label>Насколько срочно нужна помощь?
              <select value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                <option value="normal">Можно ответить в обычном порядке</option>
                <option value="urgent">Нужна помощь как можно скорее</option>
              </select>
            </label>
            <div className="optional-block">
              <b>Как с тобой связаться? <span className="muted">(необязательно)</span></b>
              <div className="two-col">
                <label><span className="sr-only">Способ связи</span><select value={form.contact_method} onChange={e => setForm({ ...form, contact_method: e.target.value })}><option value="">Не указывать</option><option value="email">Электронная почта</option><option value="phone">Телефон</option><option value="in_person">Лично через куратора</option></select></label>
                <label><span className="sr-only">Контакт для связи</span><input value={form.contact_value} onChange={e => setForm({ ...form, contact_value: e.target.value })} placeholder="Контакт (по желанию)" /></label>
              </div>
            </div>
            <div className="privacy-note"><LockKeyhole size={17} /><span>Обращение доступно только уполномоченному психологу. Если оставишь контакт, он будет сохранён вместе с обращением.</span></div>
            {error && <div className="alert error"><CircleAlert size={18} />{error}</div>}
            {notice && <div className="alert success"><CheckCircle2 size={18} />{notice}</div>}
            <button className="btn btn-primary full" disabled={sending} type="submit">{sending ? 'Отправляем...' : 'Отправить обращение'} <Send size={17} /></button>
          </form>
        </section>}

        {activeTab === 'support' && <section className="content-section">
          <span className="eyebrow">ПОДДЕРЖКА НАЧИНАЕТСЯ С ВНИМАНИЯ К СЕБЕ</span>
          <h2>Ты заслуживаешь уважения</h2>
          <p className="section-lead">Буллинг — это не шутка и не твоя вина. Просить о помощи — смелый и правильный шаг.</p>
          <div className="support-grid">
            <article className="panel support-card"><span className="feature-icon blue"><BookOpen /></span><h3>Если травят тебя</h3><ul><li>По возможности перейди в безопасное место.</li><li>Расскажи взрослому, которому доверяешь: психологу, куратору, родителю.</li><li>Сохрани сообщения и скриншоты, если травля происходит онлайн.</li><li>Не оставайся с этим один на один.</li></ul></article>
            <article className="panel support-card"><span className="feature-icon pink"><HandHeart /></span><h3>Если ты стал свидетелем</h3><ul><li>Не поддерживай обидные шутки и унижения.</li><li>Поддержи человека и спроси, нужна ли ему помощь.</li><li>Сообщи взрослому, которому доверяешь.</li><li>Не распространяй фото, видео и слухи.</li></ul></article>
          </div>
          <div className="panel mood-panel">
            <div><span className="eyebrow">МИНУТА ДЛЯ СЕБЯ</span><h3>Как ты себя чувствуешь сейчас?</h3><p>Это не тест и не диагноз. Просто отметь своё состояние.</p></div>
            <div className="mood-options">{['😟','😕','😐','🙂','😊'].map((emoji, i) => <button key={emoji} className={mood === i + 1 ? 'mood-choice chosen' : 'mood-choice'} onClick={() => setMood(i + 1)} aria-label={'Оценка настроения ' + (i + 1)}>{emoji}</button>)}</div>
            <p className="mood-feedback">{mood <= 2 ? 'Похоже, сейчас непросто. Попробуй поговорить с тем, кому доверяешь. Ты не обязан справляться в одиночку.' : mood === 3 ? 'Можно дать себе немного времени. Сделай спокойный вдох и выдох.' : 'Радостно, что сейчас тебе хорошо. Подумай, что помогает тебе чувствовать себя так.'}</p>
          </div>
          <div className="urgent-note"><CircleAlert size={20} /><div><b>Если опасность происходит прямо сейчас</b><p>Найди безопасное место и немедленно обратись к взрослому, которому доверяешь. При непосредственной угрозе жизни или здоровью звони в экстренные службы по номеру 112.</p></div></div>
        </section>}

        {activeTab === 'psychologist' && <section className="content-section narrow">
          <span className="eyebrow">ЗАКРЫТЫЙ РАЗДЕЛ</span>
          <h2>Кабинет психолога</h2>
          <p className="section-lead">Вход предназначен только для уполномоченного специалиста.</p>
          {!session ? <form className="panel form-panel" onSubmit={signIn}>
            <label>Рабочая электронная почта<input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@college.kz" /></label>
            <label>Пароль<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Введите пароль" /><button type="button" className="icon-button" onClick={() => setShowPassword(!showPassword)} aria-label="Показать или скрыть пароль">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {error && <div className="alert error"><CircleAlert size={18} />{error}</div>}
            <button className="btn btn-primary full" type="submit">Войти <LogIn size={17} /></button>
            <p className="field-hint">Если у вас нет доступа, обратитесь к администратору проекта.</p>
          </form> : <div className="panel dashboard">
            <div className="dashboard-head"><div><span className="eyebrow">ПАНЕЛЬ СПЕЦИАЛИСТА</span><h3>Обращения студентов</h3><p>{session.user.email}</p></div><button className="btn btn-secondary small" onClick={signOut}>Выйти <LogOut size={16} /></button></div>
            {error && <div className="alert error"><CircleAlert size={18} />{error}</div>}
            <div className="report-toolbar"><span>{reports.length} обращений загружено</span><button className="refresh-btn" onClick={loadReports} disabled={loadingReports}><RefreshCw size={15} /> Обновить</button></div>
            {loadingReports ? <p>Загрузка обращений...</p> : reports.length === 0 ? <div className="empty-state">Пока нет обращений.</div> : <div className="report-list">{reports.map(report => <article className="report-item" key={report.id}><div className="report-meta"><span>{dateText(report.created_at)}</span><span className={report.urgency === 'urgent' ? 'urgent-tag' : 'normal-tag'}>{report.urgency === 'urgent' ? 'Срочно' : 'Обычный порядок'}</span></div><b>{report.report_type === 'bullying' ? 'Буллинг' : report.report_type === 'cyberbullying' ? 'Кибербуллинг' : 'Другая ситуация'}</b><p>{report.message}</p>{report.contact_value && <div className="contact-info">Контакт ({report.contact_method}): {report.contact_value}</div>}</article>)}</div>}
          </div>}
        </section>}
      </main>

      <footer className="footer"><div className="footer-brand"><HeartHandshake size={19} /> ANTI-BULLYING</div><p>Безопасная среда начинается с уважения друг к другу.</p><small>© 2026 ANTI-BULLYING · Пространство психологической поддержки</small></footer>
      {!isSupabaseConfigured && <div className="setup-banner"><CircleAlert size={17} /> Сайт создан. Для отправки обращений и входа психолога требуется добавить настройки Supabase.</div>}
    </div>
  )
}

export default App