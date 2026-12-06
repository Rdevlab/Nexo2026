import { useState } from 'react'
import { FiHome, FiBookOpen, FiUsers, FiUser, FiBell, FiSettings, FiArrowLeft, FiChevronRight, FiDollarSign, FiCheckSquare, FiMessageSquare } from 'react-icons/fi'
import { useData } from '../lib/store'
import { Badge, Card, Empty, PageTitle, Stat, cx } from '../components/ui'
import { attPct, get, getAtt, idOf, inClass, myClasses, nameOf, statusOf, today } from '../lib/model'
import { ClassView, ProfileEditor, SettingsPage, StudentList, StudentPanel, TopBar, buildNotes, useNav } from './Shared'
import { TeacherSalary } from './Finance'
import { TeacherMessages } from './Messages'
import ChatRoom from './Chat'

export default function TeacherApp() {
  const { data, user } = useData()
  const nav = useNav({ page: 'home' })
  const [open, setOpen] = useState(null)
  const { route } = nav
  const mine = myClasses(user, data.classes)
  const students = data.students.filter((s) => mine.some((c) => inClass(s, c)))
  const teacherId = String(idOf(user))
  const unreadMessages = (data.notifications || []).filter((item) =>
    (item.recipientIds || []).some((id) => String(id) === teacherId) && !item.readReceipts?.[teacherId]?.readAt,
  ).length
  const count = buildNotes(user, data, false).filter((n) => n.id !== 'ok').length + unreadMessages
  const titles = { home: 'Home', classes: 'My classes', attendance: 'Attendance', class: 'Class', students: 'Students', account: 'My account', finance: 'Finance', notifications: 'Notifications', chat: 'Staff chat', settings: 'Settings' }
  const pcts = students.map(attPct).filter((x) => x !== null)
  const avgAtt = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : '-'

  const Tile = ({ icon: I, label, sub, page }) => (
    <button onClick={() => nav.go({ page })} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-600 dark:border-slate-800 dark:bg-slate-900">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-xl text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><I /></span>
      <span className="flex-1"><span className="block font-bold">{label}</span><span className="text-xs text-slate-500">{sub}</span></span><FiChevronRight className="text-slate-400" />
    </button>
  )
  const page = () => {
    switch (route.page) {
      case 'classes': return (<>
        <PageTitle title="My classes" sub="Open a class to take attendance or enter marks." />
        {!mine.length ? <Empty text="No classes are assigned to you yet. Ask the admin to assign one." /> : (
          <div className="grid gap-3 sm:grid-cols-2">{mine.map((c) => { const l = data.students.filter((s) => inClass(s, c)); const done = l.length && l.every((s) => getAtt(s)[today()] !== undefined); return (
            <button key={idOf(c, 'classes')} onClick={() => nav.go({ page: 'class', id: idOf(c, 'classes') })} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-emerald-600 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between"><span className="text-lg font-bold">{nameOf(c)}</span><Badge tone={done ? 'green' : 'amber'}>{done ? 'Attendance done' : 'Attendance due'}</Badge></div>
              <div className="mt-1 text-sm text-slate-500">{l.length} students{c.time ? ` · ${c.time}` : ''}{c.round ? ` · ${c.round}` : ''}</div></button>) })}</div>)}
      </>)
      case 'attendance': return (<>
        <PageTitle title="Attendance" sub="Choose one of your classes to take or review attendance." />
        {!mine.length ? <Empty text="No classes are assigned to you yet." /> : (
          <div className="grid gap-3 sm:grid-cols-2">{mine.map((c) => {
            const classStudents = data.students.filter((s) => inClass(s, c))
            const done = classStudents.length > 0 && classStudents.every((s) => getAtt(s)[today()] !== undefined)
            return (
              <button key={idOf(c, 'classes')} onClick={() => nav.go({ page: 'class', id: idOf(c, 'classes') })} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-emerald-600 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2"><span className="text-lg font-bold">{nameOf(c)}</span><Badge tone={done ? 'green' : 'amber'}>{done ? 'Attendance done' : 'Attendance due'}</Badge></div>
                <div className="mt-1 text-sm text-slate-500">{classStudents.length} students{c.time ? ` · ${c.time}` : ''}{c.round ? ` · ${c.round}` : ''}</div>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400"><FiCheckSquare />Take attendance</span>
              </button>
            )
          })}</div>
        )}
      </>)
      case 'class': return <ClassView id={route.id} admin={false} />
      case 'students': return (<><PageTitle title="Students" sub="Students in your classes" /><StudentList students={students} classes={data.classes} rounds={data.rounds} onOpen={setOpen} /></>)
      case 'finance': return <TeacherSalary />
      case 'chat': return <ChatRoom />
      case 'account': return (<>
        <PageTitle title="My account" />
        <div className="space-y-4">
          <ProfileEditor />
          <Card className="space-y-2">
            <div className="font-semibold">Account status</div>
            <Badge tone={statusOf(user) === 'approved' ? 'green' : 'amber'}>{statusOf(user)}</Badge>
            <div className="text-sm text-slate-500">Assigned classes: {mine.map(nameOf).join(', ') || 'None'}</div>
          </Card>
        </div>
      </>)
      case 'notifications': return <TeacherMessages notes={buildNotes(user, data, false)} />
      case 'settings': return <SettingsPage />
      default: return (<>
        <Card className="mb-4 !border-0 bg-emerald-900 text-white dark:bg-emerald-800">
          <div className="text-sm text-emerald-200">Welcome back</div><div className="text-2xl font-extrabold">{nameOf(user)}</div>
          <div className="mt-1 text-sm text-emerald-200">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </Card>
        <div className="mb-4 grid grid-cols-3 gap-3">
          <Stat icon={FiBookOpen} label="Classes" value={mine.length} /><Stat icon={FiUsers} label="Students" value={students.length} /><Stat icon={FiBell} label="Avg attendance" value={avgAtt === '-' ? '-' : avgAtt + '%'} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Tile icon={FiBookOpen} label="Classes" sub="Attendance and marks" page="classes" />
          <Tile icon={FiCheckSquare} label="Attendance" sub="Take attendance by class" page="attendance" />
          <Tile icon={FiUsers} label="Students list" sub="Profiles, marks, attendance" page="students" />
          <Tile icon={FiUser} label="My account" sub="Your details" page="account" />
          <Tile icon={FiDollarSign} label="Finance" sub="View your 70% share of paid fees" page="finance" />
          <Tile icon={FiBell} label="Notifications" sub={unreadMessages ? `${unreadMessages} new message${unreadMessages === 1 ? '' : 's'}` : count ? `${count} need attention` : 'All caught up'} page="notifications" />
          <Tile icon={FiMessageSquare} label="Staff chat" sub="Chat with teachers and admin" page="chat" />
          <Tile icon={FiSettings} label="Settings" sub="Theme and password" page="settings" />
          <button onClick={nav.back} disabled={!nav.canBack} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-xl text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><FiArrowLeft /></span>
            <span><span className="block font-bold">Back</span><span className="text-xs text-slate-500">Return to the previous page</span></span></button>
        </div>
      </>)
    }
  }
  const tabs = [['home', 'Home', FiHome], ['classes', 'Classes', FiBookOpen], ['attendance', 'Attendance', FiCheckSquare], ['chat', 'Chat', FiMessageSquare], ['students', 'Students', FiUsers], ['finance', 'Finance', FiDollarSign], ['account', 'Account', FiUser]]
  const active = route.page === 'class' ? 'attendance' : route.page
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      <div className="shrink-0"><TopBar title={titles[route.page]} nav={nav} count={count} onBell={() => nav.go({ page: 'notifications' })} onChat={() => nav.go({ page: 'chat' })} onSettings={() => nav.go({ page: 'settings' })} user={user} /></div>
      <main className={cx('mx-auto w-full max-w-3xl min-h-0 flex-1 p-4', route.page === 'chat' ? 'flex flex-col overflow-hidden' : 'overflow-y-auto overscroll-contain')}>{page()}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-3xl">{tabs.map(([k, l, I]) => (
          <button key={k} onClick={() => nav.tab({ page: k })} className={cx('flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-semibold', active === k ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500')}><I className="text-xl" />{l}</button>))}</div>
      </nav>
      {open && <StudentPanel student={open} admin={false} onClose={() => setOpen(null)} />}
    </div>
  )
}
