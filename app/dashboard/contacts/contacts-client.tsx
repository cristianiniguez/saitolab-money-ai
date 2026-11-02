'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, UsersIcon, UploadIcon } from 'lucide-react'
import { type Contact } from '@/lib/schemas/contacts'
import { ContactCard } from './contact-card'
import { ContactModal } from './contact-modal'
import { ImportCsvModal } from './import-csv-modal'
import { Button } from '@/components/ui/button'
import { CARD_GRID_CLASS, EntityCardSkeleton } from '@/components/entity-card'

interface ContactsClientProps {
  contacts: Contact[]
  balances: Record<string, number>
  currencySymbol: string
}

export function ContactsClient({ contacts, balances, currencySymbol }: ContactsClientProps) {
  const router = useRouter()
  const [isRefreshing, startRefreshTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const handleSuccess = () => {
    startRefreshTransition(() => {
      router.refresh()
    })
  }

  const openCreate = () => {
    setSelectedContact(null)
    setModalOpen(true)
  }

  const openEdit = (contact: Contact) => {
    setSelectedContact(contact)
    setModalOpen(true)
  }

  const skeletonCount = Math.max(contacts.length, 1)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Contacts</h1>
        <div className="flex gap-2 *:flex-1 sm:*:flex-none">
          <Button variant="outline" onClick={() => setImportModalOpen(true)} disabled={isRefreshing}>
            <UploadIcon />
            Import CSV
          </Button>
          <Button onClick={openCreate} disabled={isRefreshing}>
            <PlusIcon />
            New Contact
          </Button>
        </div>
      </div>

      {isRefreshing
        ? (
            <div className={CARD_GRID_CLASS}>
              {Array.from({ length: skeletonCount }).map((_, i) => (
                <EntityCardSkeleton key={i} />
              ))}
            </div>
          )
        : contacts.length === 0
          ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 py-20 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <UsersIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">No contacts yet</p>
                  <p className="text-sm text-muted-foreground">
                    Create your first contact to start tracking loans with them.
                  </p>
                </div>
                <Button onClick={openCreate}>
                  <PlusIcon />
                  Create your first contact
                </Button>
              </div>
            )
          : (
              <div className={CARD_GRID_CLASS}>
                {contacts.map(contact => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    balance={balances[contact.id] ?? 0}
                    currencySymbol={currencySymbol}
                    onEdit={() => openEdit(contact)}
                    onSuccess={handleSuccess}
                  />
                ))}
              </div>
            )}

      <ContactModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        contact={selectedContact}
        onSuccess={handleSuccess}
      />
      <ImportCsvModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onSuccess={handleSuccess}
      />
    </div>
  )
}
