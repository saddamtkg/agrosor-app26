// @vitest-environment jsdom
// ==========================================================================
// পর্দার পরীক্ষা: ইনপুট দিয়ে বাটন চাপলে ফর্ম আসে কি না, আর নতুন প্রকল্প যোগ করলে
// ড্রপডাউনে আসে কি না। চালাতে: npm test
// ==========================================================================

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'

beforeEach(() => {
  cleanup()
  localStorage.clear()
})

async function fillForm(user, { loan, savings, project, product, profit, prior, workers, outside, pct }) {
  const box = (label) => screen.getByLabelText(label, { exact: false })
  await user.type(box('ঋণের পরিমাণ'), loan)
  await user.type(box('সদস্যের সঞ্চয়'), savings)
  await user.selectOptions(box('ঋণের প্রকল্পের ধরন'), project)
  await user.type(box('পণ্যের নাম'), product)
  await user.type(box('সংস্থার লাভ'), profit)
  await user.clear(box('আগের ঋণ'))
  await user.type(box('আগের ঋণ'), prior)
  await user.type(box('মোট শ্রমিক'), workers)
  await user.type(box('বাইরের শ্রমিক'), outside)
  await user.clear(box('ব্যয়ের শতাংশ'))
  await user.type(box('ব্যয়ের শতাংশ'), pct)
}

describe('অ্যাপের পর্দা', () => {
  it('ইনপুট দিয়ে বাটন চাপলে ০৬, ০৪, ০৩ নং ও মন্তব্য আসে (বাংলা অঙ্কসহ)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '১,০০,০০০', savings: '10500', project: 'মুরগির খামার (খাদ্য কাঁচামাল)',
      product: 'মুরগির খাদ্য', profit: '10800', prior: '0', workers: '3', outside: '1', pct: '60',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeTruthy()
    expect(screen.getByText(/০৬ নং: সম্ভাব্য আয়-ব্যয় হিসাব/)).toBeTruthy()
    expect(screen.getByText(/০৪ নং: বিনিয়োগ পরিকল্পনা/)).toBeTruthy()
    expect(screen.getByText(/০৩ নং: বর্তমান আর্থিক চিত্র/)).toBeTruthy()
    expect(screen.getByText(/অনুমোদিত বিনিয়োগ: ১,০০,০০০ \(এক লক্ষ\) টাকা, মেয়াদ ১ বছর/)).toBeTruthy()
    expect(screen.getByText('60%')).toBeTruthy()
  })

  it('রিসেট চাপলে সব ঘর ফাঁকা হয় ও ফলাফল চলে যায়', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '200000', savings: '20007', project: 'গরু পালন (গরু কেনা কাঁচামাল)',
      product: 'গরু', profit: '19400', prior: '50000', workers: '2', outside: '1', pct: '70',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'সব ফাঁকা করো (রিসেট)' }))
    expect(screen.queryByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeNull()
    expect(screen.getByLabelText('ঋণের পরিমাণ', { exact: false }).value).toBe('')
    expect(screen.getByLabelText('পণ্যের নাম', { exact: false }).value).toBe('')
    expect(screen.getByLabelText('ঋণের প্রকল্পের ধরন', { exact: false }).value).toBe('')
    expect(screen.getByLabelText('আগের ঋণ', { exact: false }).value).toBe('0')
    expect(screen.getByLabelText('ব্যয়ের শতাংশ', { exact: false }).value).toBe('70')
  })

  it('ফলাফলের নিচের "নতুন ফর্ম" বাটনেও রিসেট হয়', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '100000', savings: '10500', project: 'মুদি ব্যবসা',
      product: 'তেল', profit: '10800', prior: '0', workers: '2', outside: '1', pct: '70',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    await user.click(await screen.findByRole('button', { name: 'নতুন ফর্ম (সব ফাঁকা করো)' }))
    expect(screen.queryByText(/০৬ নং: সম্ভাব্য আয়-ব্যয় হিসাব/)).toBeNull()
    expect(screen.getByLabelText('ঋণের পরিমাণ', { exact: false }).value).toBe('')
  })

  it('ভুল বা ফাঁকা ইনপুটে ত্রুটির বার্তা দেখায়', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('ঋণের পরিমাণ লেখো')).toBeTruthy()
  })

  it('নতুন প্রকল্প যোগ করলে ফর্মের ড্রপডাউনে আসে', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'প্রকল্প' }))
    await user.click(screen.getByRole('button', { name: '+ নতুন প্রকল্প যোগ করো' }))
    const nameBox = screen.getByLabelText('প্রকল্পের নাম (ড্রপডাউনে যা দেখাবে)', { exact: false })
    await user.type(nameBox, 'সেলাই মেশিন ব্যবসা')
    await user.type(screen.getByLabelText('মন্তব্যে নাম', { exact: false }), 'সেলাই ব্যবসা')
    await user.click(screen.getByRole('button', { name: 'সংরক্ষণ' }))
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি' }))
    const select = screen.getByLabelText('ঋণের প্রকল্পের ধরন', { exact: false })
    expect(within(select).getByText('সেলাই মেশিন ব্যবসা')).toBeTruthy()
  })

  it('ছকে নগদের অঙ্কে ট্যাপ করে বদলালে নির্ভরশীল ঘর মেলে, ০৪ নিজস্ব তহবিল আলাদা বদলালে ✗ ও সমাধান আসে', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '200000', savings: '20007', project: 'গরু পালন (গরু কেনা কাঁচামাল)',
      product: 'গরু', profit: '19400', prior: '50000', workers: '2', outside: '1', pct: '70',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeTruthy()

    // নগদ বদলালে বাকি সব মিলে যায়, সবুজ থাকে (সমান গোল অঙ্ক দিলে ⚠-ও আসে না)
    await user.click(screen.getByRole('button', { name: /হাতে নগদ বদলাও/ }))
    const cashInput = screen.getByLabelText(/হাতে নগদ নতুন অঙ্ক/)
    await user.clear(cashInput)
    await user.type(cashInput, '3,00,000{Enter}')
    expect(screen.queryByText(/কঠিন অমিল আছে/)).toBeNull()
    expect(screen.getByRole('button', { name: /হাতে নগদ অটোয় ফেরাও/ })).toBeTruthy() // হলুদ + ↺

    // ০৪ নিজস্ব তহবিল আলাদা বদলালে অমিল ধরা পড়ে ও কী করতে হবে বলে
    await user.click(screen.getByRole('button', { name: /নিজস্ব তহবিল \(হাতে নগদ \+ ব্যাংক স্থিতি\) বদলাও/ }))
    const ownInput = screen.getByLabelText(/নতুন অঙ্ক/)
    await user.clear(ownInput)
    await user.type(ownInput, '100000{Enter}')
    expect(await screen.findByText(/কঠিন অমিল আছে/)).toBeTruthy()
    expect(screen.getAllByText(/০৪ নিজস্ব তহবিল .* করো/).length).toBeGreaterThan(0)

    // সব বদল তুলে অটোয় ফেরালে আবার সবুজ
    await user.click(screen.getByRole('button', { name: /সব বদল তুলে অটোয় ফেরাও/ }))
    expect(await screen.findByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeTruthy()
  })

  it('(vi)-এর বিবরণ ✎ দিয়ে বদলানো যায়', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '150000', savings: '15000', project: 'গাড়ির ব্যবসা',
      product: 'পার্টস', profit: '14500', prior: '0', workers: '0', outside: '0', pct: '65',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    await user.click(await screen.findByRole('button', { name: '(vi) বিবরণ বদলাও' }))
    const box = screen.getByLabelText('(vi) বিবরণ লেখো')
    await user.clear(box)
    await user.type(box, 'অন্যান্য (কমিশন, বিজ্ঞাপন){Enter}')
    expect(await screen.findByText(/\(vi\) অন্যান্য \(কমিশন, বিজ্ঞাপন\)/)).toBeTruthy()
  })

  it('পুরনো জমানো তালিকায় নতুন ডিফল্ট প্রকল্প (গাড়ির ব্যবসা) নিজে যোগ হয়', async () => {
    const old = [{
      id: 'p13', name: 'অন্যান্য দোকান-ব্যবসা', shortName: 'ব্যবসা', place: 'দোকান', stockSlot: '[মালামাল মজুদ]',
      basePay: 5000, wageShare: 0.1, rentShare: 0.15, transportShare: 0.1, fixedAssetBase: 40000, fixedAssetDesc: 'র‍্যাক',
      wageLabel: 'মজুরী', transportLabel: 'পরিবহন খরচ', otherLabel: 'অন্যান্য', isConstruction: false,
    }]
    localStorage.setItem('agrosor.projects', JSON.stringify(old)) // সংস্করণ কী নেই = পুরনো ফোন
    render(<App />)
    const select = screen.getByLabelText('ঋণের প্রকল্পের ধরন', { exact: false })
    expect(await within(select).findByText('গাড়ির ব্যবসা')).toBeTruthy()
    expect(within(select).getByText('অন্যান্য দোকান-ব্যবসা')).toBeTruthy()
  })
})
