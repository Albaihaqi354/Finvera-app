"use client"
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { api } from '@/lib/api/client'
import { CURRENCIES, fetchExchangeRates, convertAmount as convertAmountUtil, formatConverted } from '@/lib/currency'

const DesktopContext = createContext(null)

export function DesktopProvider({ children }) {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true)
  const [currency, setCurrencyState] = useState('IDR')
  const [exchangeRates, setExchangeRates] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  // transactions: last 3 months only — enough for Statistics/Insights detail views.
  // For totals/charts, use txSummary (computed in DB, no row transfer).
  const [transactions, setTransactions] = useState([])
  // txSummary: pre-aggregated 12-month income/expense from the backend summary endpoint.
  const [txSummary, setTxSummary] = useState(null)
  const [templates, setTemplates] = useState([])
  const [scheduled, setScheduled] = useState([])
  const [isLoaded, setIsLoaded] = useState(false)
  // Keep a ref so getTotalsForRange can read the latest summary without stale closure
  const txSummaryRef = useRef(null)

  const loadData = useCallback(async () => {
    try {
      const [
        profileData,
        accountsData,
        categoriesData,
        tagsData,
        // Load only last 3 months for detail views (Statistics, Insights, etc.)
        recentTxData,
        summaryData,
        scheduledData,
        templatesData
      ] = await Promise.all([
        api.users.getProfile().catch(() => null),
        api.accounts.getAll({ limit: 1000 }).catch(() => []),
        api.categories.getAll({ limit: 1000 }).catch(() => []),
        api.tags.getAll({ limit: 1000 }).catch(() => []),
        api.transactions.getAll({
          limit: 500,
          startDate: new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString(),
        }).catch(() => ({ data: [] })),
        // Summary: 12-month aggregated totals — computed entirely in the DB
        api.transactions.summary({ months: 12 }).catch(() => null),
        api.scheduled.getAll({ limit: 1000 }).catch(() => []),
        api.templates.getAll({ limit: 500 }).catch(() => [])
      ])

      setAccounts(Array.isArray(accountsData) ? accountsData : (accountsData?.data || []))
      setCategories(Array.isArray(categoriesData) ? categoriesData : (categoriesData?.data || []))
      setTags(Array.isArray(tagsData) ? tagsData : (tagsData?.data || []))

      const txs = Array.isArray(recentTxData) ? recentTxData : (recentTxData?.data || [])
      const normalizedTxs = txs.map(tx => ({
        ...tx,
        accountId: tx.account?.id || tx.accountId,
        targetAccountId: tx.targetAccount?.id || tx.targetAccountId,
        categoryId: tx.category?.id || tx.categoryId,
        tagIds: tx.tags?.map(t => t.id) || tx.tagIds || []
      }))
      setTransactions(normalizedTxs)

      if (summaryData) {
        setTxSummary(summaryData)
        txSummaryRef.current = summaryData
      }

      const rawScheduled = Array.isArray(scheduledData) ? scheduledData : (scheduledData?.data || [])
      const normalizedScheduled = rawScheduled.map(s => ({
        ...s,
        accountId: s.account?.id || s.accountId,
        targetAccountId: s.targetAccount?.id || s.targetAccountId,
        categoryId: s.category?.id || s.categoryId,
      }))
      setScheduled(normalizedScheduled)

      // Templates — normalize nested → flat IDs to match what the page expects
      const rawTemplates = Array.isArray(templatesData) ? templatesData : (templatesData?.data || [])
      const normalizedTemplates = rawTemplates.map(t => ({
        ...t,
        accountId:       t.account?.id       || t.accountId,
        targetAccountId: t.targetAccount?.id || t.targetAccountId,
        categoryId:      t.category?.id      || t.categoryId,
        tagIds:          t.tags?.map(tg => tg.id) || t.tagIds || [],
      }))
      setTemplates(normalizedTemplates)

      const savedVisibility = localStorage.getItem('finvera_balance_visible')
      if (savedVisibility !== null) setIsBalanceVisible(savedVisibility === 'true')

      if (profileData?.defaultCurrency && CURRENCIES.find(c => c.code === profileData.defaultCurrency)) {
        setCurrencyState(profileData.defaultCurrency)
        localStorage.setItem('finvera_currency', profileData.defaultCurrency)
      } else {
        const savedCurrency = localStorage.getItem('finvera_currency')
        if (savedCurrency && CURRENCIES.find(c => c.code === savedCurrency)) {
          setCurrencyState(savedCurrency)
        }
      }

      setIsLoaded(true)
      fetchExchangeRates().then(rates => setExchangeRates(rates))
    } catch (err) {
      console.error('Failed to load data from API:', err)
      setIsLoaded(true)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('finvera_balance_visible', String(isBalanceVisible))
    }
  }, [isBalanceVisible, isLoaded])

  // ── Accounts ──────────────────────────────────────────────────────────────
  const addAccount = useCallback(async (account) => {
    try {
      const payload = { ...account, initialBalance: account.balance }
      const res = await api.accounts.create(payload)
      const fresh = await api.accounts.getAll({ limit: 1000 })
      setAccounts(Array.isArray(fresh) ? fresh : (fresh?.data || []))
      return res
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateAccount = useCallback(async (id, updates) => {
    try {
      const payload = { ...updates, initialBalance: updates.balance }
      await api.accounts.update(id, payload)
      setAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...updates } : acc))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const deleteAccount = useCallback(async (id) => {
    try {
      await api.accounts.delete(id)
      setAccounts(prev => prev.filter(a => a.id !== id))
      setTransactions(prev => prev.filter(t => t.accountId !== id && t.targetAccountId !== id))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  // ── Categories ────────────────────────────────────────────────────────────
  const addCategory = useCallback(async (category) => {
    try {
      const res = await api.categories.create({ ...category, parent_id: category.parentId || undefined })
      setCategories(prev => [...prev, { ...category, ...res }])
      return res
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateCategory = useCallback(async (id, updates) => {
    try {
      await api.categories.update(id, { ...updates, parent_id: updates.parentId || undefined })
      setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const deleteCategory = useCallback(async (id) => {
    try {
      await api.categories.delete(id)
      setCategories(prev => prev.filter(c => c.id !== id && c.parentId !== id))
      setTransactions(prev => prev.filter(t => t.categoryId !== id))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  // ── Tags ──────────────────────────────────────────────────────────────────
  const addTag = useCallback(async (name, color) => {
    try {
      const res = await api.tags.create({ name, color: color || '#E6923F' })
      setTags(prev => [...prev, res])
      return res
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateTag = useCallback(async (id, name, color) => {
    try {
      await api.tags.update(id, { name, color })
      setTags(prev => prev.map(t => t.id === id ? { ...t, name, ...(color ? { color } : {}) } : t))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const deleteTag = useCallback(async (id) => {
    try {
      await api.tags.delete(id)
      setTags(prev => prev.filter(t => t.id !== id))
      setTransactions(prev => prev.map(tx => ({
        ...tx,
        tagIds: (tx.tagIds || []).filter(tid => tid !== id)
      })))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  // ── Transactions ──────────────────────────────────────────────────────────
  const addTransaction = useCallback(async (tx) => {
    try {
      const payload = {
        type: tx.type,
        amount: parseFloat(tx.amount),
        accountId: tx.accountId || tx.account_id,
        targetAccountId: tx.targetAccountId || tx.target_account_id,
        categoryId: tx.categoryId || tx.category_id,
        date: tx.date,
        note: tx.note,
        tagIds: tx.tagIds || tx.tag_ids || []
      }
      const res = await api.transactions.create(payload)
      const newTx = {
        ...res,
        accountId: res.account?.id || res.accountId,
        targetAccountId: res.targetAccount?.id || res.targetAccountId,
        categoryId: res.category?.id || res.categoryId,
        tagIds: res.tags?.map(t => t.id) || res.tagIds || []
      }
      setTransactions(prev => [newTx, ...prev])
      const accountsData = await api.accounts.getAll()
      setAccounts(Array.isArray(accountsData) ? accountsData : (accountsData.data || []))
      return newTx
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateTransaction = useCallback(async (id, updates) => {
    try {
      const payload = {
        type: updates.type,
        amount: parseFloat(updates.amount),
        accountId: updates.accountId || updates.account_id,
        targetAccountId: updates.targetAccountId || updates.target_account_id,
        categoryId: updates.categoryId || updates.category_id,
        date: updates.date,
        note: updates.note,
        tagIds: updates.tagIds || updates.tag_ids || []
      }
      const res = await api.transactions.update(id, payload)
      const newTx = {
        ...res,
        accountId: res.account?.id || res.accountId,
        targetAccountId: res.targetAccount?.id || res.targetAccountId,
        categoryId: res.category?.id || res.categoryId,
        tagIds: res.tags?.map(t => t.id) || res.tagIds || []
      }
      setTransactions(prev => prev.map(t => t.id === id ? newTx : t))
      const accountsData = await api.accounts.getAll()
      setAccounts(Array.isArray(accountsData) ? accountsData : (accountsData.data || []))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const deleteTransaction = useCallback(async (id) => {
    try {
      await api.transactions.delete(id)
      setTransactions(prev => prev.filter(t => t.id !== id))
      const accountsData = await api.accounts.getAll()
      setAccounts(Array.isArray(accountsData) ? accountsData : (accountsData.data || []))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  // getTotalsForRange — queries the backend range-summary endpoint so it works
  // over the full transaction history, not just the 3-month window in context.
  // Returns a Promise<{ income, expense }>.
  const getTotalsForRange = useCallback(async (start, end) => {
    try {
      const startISO = start instanceof Date ? start.toISOString() : start
      const endISO   = end   instanceof Date ? end.toISOString()   : end
      const res = await api.transactions.rangeSummary({ startDate: startISO, endDate: endISO })
      return {
        income:  convertAmountUtil(res.income  || 0, 'IDR', currency, exchangeRates),
        expense: convertAmountUtil(res.expense || 0, 'IDR', currency, exchangeRates),
      }
    } catch {
      // Fallback to in-memory calculation if API fails
      const filtered = transactions.filter(t => {
        const d = new Date(t.date)
        return d >= start && d <= end && t.type !== 'transfer'
      })
      return {
        income:  filtered.filter(t => t.type === 'income').reduce((s, t) => s + convertAmountUtil(parseFloat(t.amount), t.currency || 'IDR', currency, exchangeRates), 0),
        expense: filtered.filter(t => t.type === 'expense').reduce((s, t) => s + convertAmountUtil(parseFloat(t.amount), t.currency || 'IDR', currency, exchangeRates), 0),
      }
    }
  }, [transactions, currency, exchangeRates])

  // ── Templates ─────────────────────────────────────────────────────────────
  const addTemplate = useCallback(async (template) => {
    try {
      const res = await api.templates.create({
        templateName:    template.templateName,
        type:            template.type,
        amount:          template.amount || null,
        accountId:       template.accountId,
        targetAccountId: template.targetAccountId || undefined,
        categoryId:      template.categoryId,
        note:            template.note || '',
        tagIds:          template.tagIds || [],
      })
      const normalized = {
        ...res,
        accountId:       res.account?.id       || res.accountId,
        targetAccountId: res.targetAccount?.id || res.targetAccountId,
        categoryId:      res.category?.id      || res.categoryId,
        tagIds:          res.tags?.map(t => t.id) || res.tagIds || [],
      }
      setTemplates(prev => [normalized, ...prev])
      return normalized
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateTemplate = useCallback(async (id, updates) => {
    try {
      const res = await api.templates.update(id, {
        templateName:    updates.templateName,
        type:            updates.type,
        amount:          updates.amount || null,
        accountId:       updates.accountId,
        targetAccountId: updates.targetAccountId || undefined,
        categoryId:      updates.categoryId,
        note:            updates.note || '',
        tagIds:          updates.tagIds || [],
      })
      const normalized = {
        ...res,
        accountId:       res.account?.id       || res.accountId,
        targetAccountId: res.targetAccount?.id || res.targetAccountId,
        categoryId:      res.category?.id      || res.categoryId,
        tagIds:          res.tags?.map(t => t.id) || res.tagIds || [],
      }
      setTemplates(prev => prev.map(t => t.id === id ? normalized : t))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const deleteTemplate = useCallback(async (id) => {
    try {
      await api.templates.delete(id)
      setTemplates(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  // ── Scheduled ─────────────────────────────────────────────────────────────
  const addScheduled = useCallback(async (item) => {
    try {
      const payload = {
        name: item.name,
        type: item.type,
        amount: parseFloat(item.amount),
        accountId: item.accountId,
        targetAccountId: item.targetAccountId || undefined,
        categoryId: item.categoryId,
        frequency: item.frequency,
        nextRun: item.nextRun,
        note: item.note || '',
        isActive: item.isActive ?? true,
      }
      const res = await api.scheduled.create(payload)
      const normalized = {
        ...res,
        accountId: res.account?.id || res.accountId,
        targetAccountId: res.targetAccount?.id || res.targetAccountId,
        categoryId: res.category?.id || res.categoryId,
      }
      setScheduled(prev => [...prev, normalized])
      return normalized
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const updateScheduled = useCallback(async (id, updates) => {
    try {
      const current = scheduled.find(s => s.id === id)
      if (!current) throw new Error('Scheduled transaction not found')
      const merged = { ...current, ...updates }
      const payload = {
        name: merged.name,
        type: merged.type,
        amount: parseFloat(merged.amount),
        accountId: merged.accountId,
        targetAccountId: merged.targetAccountId || undefined,
        categoryId: merged.categoryId,
        frequency: merged.frequency,
        nextRun: merged.nextRun,
        note: merged.note || '',
        isActive: merged.isActive ?? true,
      }
      await api.scheduled.update(id, payload)
      setScheduled(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [scheduled])

  const deleteScheduled = useCallback(async (id) => {
    try {
      await api.scheduled.delete(id)
      setScheduled(prev => prev.filter(s => s.id !== id))
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [])

  const setCurrency = useCallback((code) => {
    if (!CURRENCIES.find(c => c.code === code)) return
    setCurrencyState(code)
    if (typeof window !== 'undefined') {
      localStorage.setItem('finvera_currency', code)
    }
  }, [])

  const convertAmount = useCallback((amount, fromCurrency = 'IDR') => {
    return convertAmountUtil(amount, fromCurrency, currency, exchangeRates)
  }, [currency, exchangeRates])

  const formatAmount = useCallback((amount, fromCurrency = 'IDR') => {
    return formatConverted(amount, fromCurrency, currency, exchangeRates)
  }, [currency, exchangeRates])

  return (
    <DesktopContext.Provider value={{
      isBalanceVisible, setIsBalanceVisible,
      currency, setCurrency,
      exchangeRates,
      convertAmount,
      formatAmount,
      accounts, setAccounts, addAccount, updateAccount, deleteAccount,
      categories, addCategory, updateCategory, deleteCategory,
      tags, addTag, updateTag, deleteTag,
      transactions, addTransaction, updateTransaction, deleteTransaction,
      txSummary,
      templates, addTemplate, updateTemplate, deleteTemplate,
      scheduled, addScheduled, updateScheduled, deleteScheduled,
      getTotalsForRange,
      isLoaded
    }}>
      {children}
    </DesktopContext.Provider>
  )
}

// Guard: throw a clear error if useDesktop is called outside DesktopProvider
export function useDesktop() {
  const ctx = useContext(DesktopContext)
  if (!ctx) throw new Error('useDesktop must be used within DesktopProvider')
  return ctx
}
