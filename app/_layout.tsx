import React, { useEffect, useState } from 'react'
import { View, ActivityIndicator, StyleSheet, DeviceEventEmitter } from 'react-native'
import { Stack, useRouter, useSegments, usePathname } from 'expo-router'
import { supabase } from '../src/lib/supabase'
import { Session } from '@supabase/supabase-js'

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const segments = useSegments()
  const pathname = usePathname()
  const router = useRouter()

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

    const forceLogoutSub = DeviceEventEmitter.addListener('FORCE_LOGOUT', () => {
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

  useEffect(() => {
    if (isLoading) return

    const firstSegment = segments[0] as string | undefined
    const inTabsGroup = firstSegment === '(tabs)'
    const inPublicScreen =
      !firstSegment ||
      firstSegment === 'index' ||
      firstSegment === 'cadastro' ||
      firstSegment === 'esqueci-senha'

    if (!session && inTabsGroup) {
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace('/')
    } else if (session && inPublicScreen && pathname === '/') {
      router.replace('/(tabs)')
    }
  }, [session, segments, pathname, isLoading, router])

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    )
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