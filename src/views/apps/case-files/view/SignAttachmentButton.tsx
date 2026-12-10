import React, { useState } from 'react'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import type { CaseFileChecklistItem } from 'src/types/apps/caseFileTypes'
import {
  describeSignedPages,
  describeUnsignableRow,
  getSignableAttachments,
  SignTarget,
  toSignTarget
} from '../signableAttachments'

interface SignAttachmentButtonProps {
  item: CaseFileChecklistItem
  onSign: (target: SignTarget) => void
}

/** Ícono "Agregar firma" de la fila. Si hay varios documentos para firmar, primero se elige cuál. */
const SignAttachmentButton = ({ item, onSign }: SignAttachmentButtonProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const targets = getSignableAttachments(item)
    .map(toSignTarget)
    .filter((target): target is SignTarget => target !== null)
  const disabled = targets.length === 0

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (targets.length === 1) {
      onSign(targets[0])

      return
    }
    setAnchor(event.currentTarget)
  }

  const choose = (target: SignTarget) => {
    setAnchor(null)
    onSign(target)
  }

  return (
    <>
      <Tooltip title={disabled ? describeUnsignableRow(item) : 'Agregar firma'}>
        <span>
          <IconButton size='small' color='primary' aria-label='Agregar firma' disabled={disabled} onClick={handleClick}>
            <Icon icon='tabler:signature' fontSize={19} />
          </IconButton>
        </span>
      </Tooltip>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {targets.map(target => (
          <MenuItem key={target.documentId} onClick={() => choose(target)}>
            <ListItemIcon>
              <Icon icon='tabler:file-type-pdf' fontSize={18} />
            </ListItemIcon>
            <ListItemText primary={target.name} secondary={describeSignedPages(target)} />
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default SignAttachmentButton
