import { Box, CloseButton } from '@mantine/core'
import { ReactNode } from 'react'

type Props = {
  color: string
  children: ReactNode
  onRemove?: () => void
}

export const ItemTagBadge = ({ color, children, onRemove }: Props) => {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        backgroundColor: color,
        color: 'white',
        borderRadius: 4,
        paddingInline: 6,
        paddingBlock: 1,
        fontSize: 13,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
      {onRemove && (
        <CloseButton
          size="xs"
          iconSize={12}
          variant="transparent"
          sx={{ color: 'white' }}
          onMouseDown={(e) => {
            // keeps MultiSelect dropdown from opening
            e.preventDefault()
            e.stopPropagation()
          }}
          onClick={onRemove}
          aria-label="Remove tag"
        />
      )}
    </Box>
  )
}
