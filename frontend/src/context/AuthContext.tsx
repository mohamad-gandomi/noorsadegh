"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import type { UserAddress, UserProfile } from "@/types/store"
import { pccRequest } from "@/lib/pcc/client"
import { mapPccAddress, mapPccUser, type PccAddressRaw, type PccUserRaw } from "@/lib/pcc/mappers"
import { jalaliToISODate, latinDigits, normalizePhone } from "@/lib/utils"

const TOKEN_KEY = "noorsadegh_pcc_token"
const SELECTED_ADDRESS_KEY = "noorsadegh_selected_address"

interface AuthContextValue {
  isLoggedIn: boolean
  isReady: boolean
  token: string | null
  user: UserProfile | null
  addresses: UserAddress[]
  selectedAddress: UserAddress | null
  sendOtp: (phone: string) => Promise<{ devCode?: string }>
  verifyOtp: (code: string) => Promise<void>
  loginWithPassword: (identifier: string, password: string) => Promise<void>
  loginWithToken: (accessToken: string) => Promise<void>
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>
  addAddress: (addr: Omit<UserAddress, "id">) => Promise<void>
  deleteAddress: (id: string) => Promise<void>
  selectAddress: (id: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [pendingPhone, setPendingPhone] = useState("")
  const [user, setUser] = useState<UserProfile | null>(null)
  const [addresses, setAddresses] = useState<UserAddress[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    const savedAddrId = localStorage.getItem(SELECTED_ADDRESS_KEY)
    if (savedAddrId) setSelectedAddressId(savedAddrId)
    if (!savedToken) {
      setIsReady(true)
      return
    }
    pccRequest<PccUserRaw>("/auth/me", {}, savedToken)
      .then((me) => {
        setToken(savedToken)
        setUser(mapPccUser(me))
        setAddresses((me.addresses || []).map(mapPccAddress))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
      })
      .finally(() => setIsReady(true))
  }, [])

  const applySession = async (accessToken: string, fallbackPhone = "") => {
    localStorage.setItem(TOKEN_KEY, accessToken)
    setToken(accessToken)
    const me = await pccRequest<PccUserRaw>("/auth/me", {}, accessToken)
    setUser(mapPccUser(me, fallbackPhone))
    setAddresses((me.addresses || []).map(mapPccAddress))
  }

  const sendOtp = async (phone: string) => {
    const normalized = normalizePhone(phone)
    const result = await pccRequest<{ devCode?: string }>("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone: normalized }),
    })
    setPendingPhone(normalized)
    return result
  }

  const verifyOtp = async (code: string) => {
    const result = await pccRequest<{ accessToken: string; user: PccUserRaw }>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone: pendingPhone, code: latinDigits(code).trim() }),
    })
    await applySession(result.accessToken, pendingPhone)
  }

  const loginWithPassword = async (identifier: string, password: string) => {
    const cleanId = latinDigits(identifier).trim()
    const normalized = /^0?9\d{9}$/.test(cleanId.replace(/[\s\-()]/g, ""))
      ? normalizePhone(cleanId)
      : cleanId
    const result = await pccRequest<{ accessToken: string; user?: PccUserRaw }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: normalized, password }),
    })
    await applySession(result.accessToken, normalized)
  }

  const loginWithToken = async (accessToken: string) => {
    await applySession(accessToken)
  }

  const updateProfile = async (profile: Partial<UserProfile>) => {
    if (!token) throw new Error("ابتدا وارد حساب کاربری شوید.")
    const payload = {
      ...(profile.firstName !== undefined ? { firstName: profile.firstName.trim() } : {}),
      ...(profile.lastName !== undefined ? { lastName: profile.lastName.trim() } : {}),
      ...(profile.nationalId ? { nationalId: latinDigits(profile.nationalId) } : {}),
      ...(profile.birthDate ? { birthDate: jalaliToISODate(profile.birthDate) } : {}),
    }
    const updated = await pccRequest<PccUserRaw>(
      "/auth/profile",
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    )
    setUser(mapPccUser(updated, user?.phone))
  }

  const selectAddress = (id: string) => {
    localStorage.setItem(SELECTED_ADDRESS_KEY, id)
    setSelectedAddressId(id)
  }

  const addAddress = async (addr: Omit<UserAddress, "id">) => {
    if (!token) throw new Error("ابتدا وارد حساب کاربری شوید.")
    const created = await pccRequest<PccAddressRaw>(
      "/users/addresses",
      {
        method: "POST",
        body: JSON.stringify({
          title: addr.title.trim(),
          recipientName: addr.recipientName.trim(),
          phone: normalizePhone(addr.recipientPhone || user?.phone || ""),
          street: addr.street.trim(),
          city: addr.city.trim(),
          province: addr.province.trim(),
          postalCode: latinDigits(addr.postalCode.trim()),
          isDefaultShipping: addr.isDefault,
        }),
      },
      token
    )
    const mapped = mapPccAddress(created)
    setAddresses((prev) => [
      ...prev.map((item) => (addr.isDefault ? { ...item, isDefault: false } : item)),
      mapped,
    ])
    selectAddress(mapped.id)
  }

  const deleteAddress = async (id: string) => {
    if (!token) throw new Error("ابتدا وارد حساب کاربری شوید.")
    await pccRequest(`/users/addresses/${id}`, { method: "DELETE" }, token)
    setAddresses((prev) => prev.filter((item) => item.id !== id))
    if (selectedAddressId === id) {
      localStorage.removeItem(SELECTED_ADDRESS_KEY)
      setSelectedAddressId(null)
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(SELECTED_ADDRESS_KEY)
    setToken(null)
    setUser(null)
    setAddresses([])
    setSelectedAddressId(null)
  }

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: Boolean(token && user),
        isReady,
        token,
        user,
        addresses,
        selectedAddress,
        sendOtp,
        verifyOtp,
        loginWithPassword,
        loginWithToken,
        updateProfile,
        addAddress,
        deleteAddress,
        selectAddress,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
