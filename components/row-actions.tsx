'use client'

import { EllipsisVerticalIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

interface RowActionsProps {
  label: string
  onEdit: () => void
  onDelete: () => void
  disabled?: boolean
  /** Always render the overflow menu, even on desktop. */
  menuOnly?: boolean
}

/**
 * Edit/delete actions for a table row or card.
 * Desktop: two icon buttons. Mobile (or `menuOnly`): a single overflow menu to save space.
 */
export function RowActions({ label, onEdit, onDelete, disabled, menuOnly }: RowActionsProps) {
  return (
    <>
      {!menuOnly && (
        <div className="hidden items-center justify-end gap-1.5 md:flex">
          <Button variant="outline" size="icon-sm" onClick={onEdit} aria-label={`Edit ${label}`}>
            <PencilIcon />
          </Button>
          <Button
            variant="destructive"
            size="icon-sm"
            onClick={onDelete}
            disabled={disabled}
            aria-label={`Delete ${label}`}
          >
            <Trash2Icon />
          </Button>
        </div>
      )}
      <div className={menuOnly ? 'flex justify-end' : 'flex justify-end md:hidden'}>
        {/* modal={false} so opening a Dialog from a menu item doesn't leave pointer-events locked */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled={disabled} aria-label={`${label} actions`}>
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onEdit}>
              <PencilIcon />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2Icon />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  )
}
