// ফোনের ব্রাউজারে তথ্য জমিয়ে রাখার ছোট সাহায্যকারী।
// useState-এর মতোই ব্যবহার করা যায়, কিন্তু পাতা বন্ধ করলেও তথ্য থেকে যায়।
import { useState, useEffect } from 'react'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // জায়গা ভরা থাকলে বা ব্লক থাকলে চুপচাপ ছেড়ে দেয়
    }
  }, [key, value])

  return [value, setValue]
}
