import { useState } from 'react'
import {
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhone,
  FaUserShield,
} from 'react-icons/fa'

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import { useTranslation } from '~/hooks/useTranslation'

const PROFILE_DATA = {
  id: 1,
  name: 'Ade Mugni Rusmana',
  role: 'Full-Stack Developer',
  email: 'mugnirusmana95@gmail.com',
  phone: '+62 812-3456-7890',
  location: 'Jakarta Pusat, Indonesia',
  status: 'Active',
  joinedAt: '2025-07-20',
  bio: 'Full-stack software developer specializing in TypeScript, React, Node.js, and PostgreSQL.',
}

const ProfilePage = () => {
  const { t } = useTranslation()
  const [profile] = useState(PROFILE_DATA)

  const initials = profile.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={t('title', { target: 'profile' })}
        subtitle={t('subtitle', { target: 'profile' })}
        data={[{ title: t('title', { target: 'profile' }) }]}
      />

      {/* Hero Banner Card */}
      <div className="overflow-hidden rounded-md border border-theme-border bg-theme-surface shadow-sm">
        <div className="relative h-48 w-full bg-linear-to-r from-theme-rail via-theme-accent-hover to-theme-accent sm:h-56" />

        {/* Bagian Avatar & Nama */}
        <div className="px-6 pb-6 pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              {/* Avatar overlap ke banner */}
              <div className="relative -mt-16 flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-theme-surface bg-theme-accent text-2xl font-bold text-theme-on-accent shadow-md sm:-mt-14">
                {initials}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-theme-text">
                    {profile.name}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-medium text-success">
                    {profile.status}
                  </span>
                </div>
                <p className="text-sm text-theme-text-secondary">
                  {profile.role} · {profile.location}
                </p>
              </div>
            </div>

            <div>
              <Button
                label="Edit Profil"
                type="button"
                variant="theme"
                onClick={() => console.log('Edit profile clicked', profile)}
              />
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm text-theme-text-secondary">
            {profile.bio}
          </p>
        </div>
      </div>

      {/* Detail Informasi */}
      <Card>
        <div className="flex flex-col gap-6">
          <div className="border-b border-theme-border-subtle pb-4">
            <h3 className="text-base font-semibold text-theme-text">
              Informasi Akun
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <FaEnvelope className="mt-1 text-theme-accent" />
              <div>
                <p className="text-xs text-theme-text-muted">Email</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-sm font-medium text-theme-text hover:text-theme-accent hover:underline"
                >
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaPhone className="mt-1 text-theme-accent" />
              <div>
                <p className="text-xs text-theme-text-muted">No. Telepon</p>
                <p className="text-sm font-medium text-theme-text">
                  {profile.phone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaUserShield className="mt-1 text-theme-accent" />
              <div>
                <p className="text-xs text-theme-text-muted">Role</p>
                <p className="text-sm font-medium text-theme-text">
                  {profile.role}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaMapMarkerAlt className="mt-1 text-theme-accent" />
              <div>
                <p className="text-xs text-theme-text-muted">Lokasi</p>
                <p className="text-sm font-medium text-theme-text">
                  {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ProfilePage