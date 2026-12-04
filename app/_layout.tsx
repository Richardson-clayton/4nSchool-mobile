import React, { useEffect, useState } from 'react'
import { View, ActivityIndicator, StyleSheet, DeviceEventEmitter } from 'react-native'
import { Stack, useSegments } from 'expo-router'
import { supabase, limparSessaoLocal } from '../src/lib/supabase'
import { Session } from '@supabase/supabase-js'
import LoginScreen from './index'

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const segments = useSegments()

  useEffect(() => {
    let isMounted = true

    supabase.auth
      .getSession()
      .then(({ data: { session: initialSession } }) => {
        if (!isMounted) return
        setSession(initialSession)
        setIsLoading(false)
      })
      .catch(() => {
        if (isMounted) setIsLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (!isMounted) return
      setSession(currentSession)
      setIsLoading(false)
    })

    const forceLogoutSub = DeviceEventEmitter.addListener('FORCE_LOGOUT', async () => {
      await limparSessaoLocal()
      if (!isMounted) return
      setSession(null)
      setIsLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
      forceLogoutSub.remove()
    }
  }, [])

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    )
  }

  const firstSegment = segments[0] as string | undefined
  const inTabsGroup = firstSegment === '(tabs)'

  if (!session && inTabsGroup) {
    return <LoginScreen />
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="cadastro" options={{ headerShown: false }} />
      <Stack.Screen name="esqueci-senha" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E2B58',
  },
})