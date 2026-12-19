// ==========================================================================
// অ্যাপের মূল কাঠামো: উপরে নাম, নিচে তিনটি ট্যাব (ফর্ম / প্রকল্প / সেটিংস)।
// প্রকল্পের তালিকা ও সেটিংস এখানে জমা থাকে এবং বাকি পাতাগুলোকে দেওয়া হয়।
// ==========================================================================

import { useEffect, useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { defaultProjects, DEFAULT_PROJECTS_VERSION } from './data/defaultProjects.js'
import { defaultSettings } from './data/defaultSettings.js'
import { APP_VERSION } from './version.js'
import FormPage from './components/FormPage.jsx'
import ProjectManager from './components/ProjectManager.jsx'
import SettingsPage from './components/SettingsPage.jsx'

const TABS = [
  { id: 'form', label: 'ফর্ম তৈরি' },
  { id: 'projects', label: 'প্রকল্প' },
  { id: 'settings', label: 'সেটিংস' },
]

const VERSION_KEY = 'agrosor.projectsVersion'

export default function App() {
  const [tab, setTab] = useState('form')
  const [projects, setProjects] = useLocalStorage('agrosor.projects', defaultProjects)
  const [settings, setSettings] = useLocalStorage('agrosor.settings', defaultSettings)

  // ডিফল্ট তালিকায় নতুন প্রকল্প যোগ হলে ফোনের জমানো তালিকায় নিজে নিজে যোগ হয়ে যায়।
  // (যেগুলো তুমি মুছেছ বা বদলেছ সেগুলো ঠিক থাকে; শুধু যে নামের প্রকল্প নেই সেগুলোই যোগ হয়)
  useEffect(() => {
    let seen = 1
    try {
      seen = Number(localStorage.getItem(VERSION_KEY) || 1)
    } catch {
      return
    }
    if (seen < DEFAULT_PROJECTS_VERSION) {
      setProjects((current) => {
        const names = new Set(current.map((p) => p.name))
        return [...current, ...defaultProjects.filter((p) => !names.has(p.name))]
      })
      try {
        localStorage.setItem(VERSION_KEY, String(DEFAULT_PROJECTS_VERSION))
      } catch {
        // জায়গা না থাকলে চুপচাপ ছেড়ে দেয়
      }
    }
  }, [setProjects])

  return (
    <div className="min-h-screen pb-10">
      <header className="bg-[#1f3864] text-white print:hidden">
        <div className="max-w-5xl mx-auto px-3 pt-3">
          <h1 className="text-lg font-bold">অগ্রসর ফর্ম ক্যালকুলেটর</h1>
          <p className="text-xs text-blue-100">০৩, ০৪, ০৬ নং-এর হিসাব ও মন্তব্য · সংস্করণ {APP_VERSION}</p>
          <nav className="flex gap-1 mt-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={
                  'px-4 py-2 text-sm rounded-t-lg ' +
                  (tab === t.id ? 'bg-gray-100 text-[#1f3864] font-semibold' : 'text-blue-100 hover:bg-white/10')
                }
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-3">
        {tab === 'form' && <FormPage projects={projects} settings={settings} />}
        {tab === 'projects' && <ProjectManager projects={projects} setProjects={setProjects} />}
        {tab === 'settings' && <SettingsPage settings={settings} setSettings={setSettings} />}
      </main>
    </div>
  )
}
