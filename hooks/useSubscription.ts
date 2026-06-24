'use client'

import { useState, useEffect, useCallback } from 'react'
import * as api from '@/lib/api'

interface SubscriptionState {
  subscription: api.SubscriptionInfo | null
  plans: api.PlanInfo[]
  isLoading: boolean
  error: string | null
}

export function useSubscription() {
  const [state, setState] = useState<SubscriptionState>({
    subscription: null,
    plans: [],
    isLoading: true,
    error: null,
  })

  // Load subscription and plans on mount
  useEffect(() => {
    async function load() {
      try {
        const [subscription, plans] = await Promise.all([
          api.isAuthenticated() ? api.getSubscription() : null,
          api.getPlans(),
        ])
        setState({
          subscription,
          plans,
          isLoading: false,
          error: null,
        })
      } catch (error) {
        setState((s) => ({
          ...s,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Failed to load subscription',
        }))
      }
    }
    load()
  }, [])

  const subscribe = useCallback(
    async (planId: string, billingCycle: 'monthly' | 'yearly') => {
      setState((s) => ({ ...s, isLoading: true, error: null }))
      try {
        const session = await api.createCheckoutSession(planId, billingCycle)

        // Redirect to Stripe Checkout
        if (typeof window !== 'undefined') {
          window.location.href = session.checkout_url
        }

        return { success: true, session }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Subscription failed'
        setState((s) => ({ ...s, isLoading: false, error: errorMessage }))
        return { success: false, error: errorMessage }
      }
    },
    []
  )

  const cancel = useCallback(async () => {
    setState((s) => ({ ...s, isLoading: true, error: null }))
    try {
      await api.cancelSubscription()
      const subscription = await api.getSubscription()
      setState((s) => ({
        ...s,
        subscription,
        isLoading: false,
      }))
      return { success: true }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Cancellation failed'
      setState((s) => ({ ...s, isLoading: false, error: errorMessage }))
      return { success: false, error: errorMessage }
    }
  }, [])

  const openBillingPortal = useCallback(async () => {
    try {
      const { portal_url } = await api.createPortalSession()
      if (typeof window !== 'undefined') {
        window.location.href = portal_url
      }
    } catch (error) {
      setState((s) => ({
        ...s,
        error: error instanceof Error ? error.message : 'Failed to open billing portal',
      }))
    }
  }, [])

  const refreshSubscription = useCallback(async () => {
    if (api.isAuthenticated()) {
      try {
        const subscription = await api.getSubscription()
        setState((s) => ({ ...s, subscription }))
      } catch {
        // Ignore errors
      }
    }
  }, [])

  // Helper to check if user is on a specific plan
  const isPlan = useCallback(
    (planId: string) => {
      return state.subscription?.plan_id === planId
    },
    [state.subscription]
  )

  // Helper to check if user has access to a feature based on plan limits
  const hasAccess = useCallback(
    (feature: 'lines' | 'projects' | 'team_members', count: number = 1) => {
      if (!state.subscription) return false
      const plan = state.plans.find((p) => p.id === state.subscription?.plan_id)
      if (!plan) return false

      const limitKey = `${feature === 'lines' ? 'lines_per_month' : feature}` as keyof typeof plan.limits
      const limit = plan.limits[limitKey]

      // -1 means unlimited
      return limit === -1 || count <= limit
    },
    [state.subscription, state.plans]
  )

  return {
    ...state,
    subscribe,
    cancel,
    openBillingPortal,
    refreshSubscription,
    isPlan,
    hasAccess,
  }
}
