import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import MuiTimeline, { TimelineProps } from '@mui/lab/Timeline'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import { AuditHistoryEntry } from 'src/types/apps/auditTypes'
import { actionColors, actionLabels, formatEntityCategory, splitDateAndTime } from 'src/views/apps/audit/utils/auditFormatters'

const Timeline = styled(MuiTimeline)<TimelineProps>({
  padding: 0,
  '& .MuiTimelineItem-root': { width: '100%', '&:before': { display: 'none' } }
})

type DotColor = 'success' | 'error' | 'warning' | 'info' | 'primary' | 'secondary'

const formatActor = (entry: AuditHistoryEntry) => {
  const fromUser = [entry.user?.name, entry.user?.lastName].filter(Boolean).join(' ')

  return fromUser || entry.userName || 'Proceso automático'
}

/** Línea de tiempo de eventos: quién hizo qué y cuándo. */
const EntityHistoryTimeline = ({ entries }: { entries: AuditHistoryEntry[] }) => (
  <Timeline>
    {entries.map((entry, index) => {
      const { date, time } = splitDateAndTime(entry.createdAt)
      const color = (actionColors[entry.action] as DotColor) || 'primary'

      return (
        <TimelineItem key={entry.id}>
          <TimelineSeparator>
            <TimelineDot color={color} />
            {index < entries.length - 1 && <TimelineConnector />}
          </TimelineSeparator>
          <TimelineContent sx={{ pb: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip size='small' color={color} variant='outlined' label={actionLabels[entry.action] || entry.actionLabel || entry.action} />
                <Chip size='small' variant='outlined' label={formatEntityCategory(entry.entity)} />
              </Box>
              <Typography variant='caption' sx={{ color: 'text.disabled' }}>
                {date} · {time}
              </Typography>
            </Box>
            <Typography variant='body2' sx={{ mt: 1.5, fontWeight: 500 }}>
              {entry.description || 'Sin descripción'}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
              Por {formatActor(entry)}
            </Typography>
          </TimelineContent>
        </TimelineItem>
      )
    })}
  </Timeline>
)

export default EntityHistoryTimeline
