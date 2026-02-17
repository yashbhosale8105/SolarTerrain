import React from 'react';
import {
  Card, CardContent, Typography, Box, Chip, Button, Tooltip, IconButton
} from '@mui/material';
import {
  AttachMoney as MoneyIcon, Build as BuildIcon, CheckCircle as CheckCircleIcon, Info as InfoIcon
} from '@mui/icons-material';

const SubsidyCard = ({
  subsidy,
  onSelectForCalculator,
  onApply,
  isSelected,
  isApplied,
  source = 'DB',
  categoryColor
}) => {
  const getCategoryColor = (category) => {
    switch (category) {
      case 'Agricultural': return '#4CAF50';
      case 'Residential': return '#2196F3';
      case 'Commercial': return '#FF9800';
      case 'General': return '#9C27B0';
      default: return '#9C27B0';
    }
  };

  const color = categoryColor || getCategoryColor(subsidy.category);

  return (
    <Card sx={{
      borderRadius: 3,
      boxShadow: 3,
      height: '100%',
      transition: 'transform 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: 6
      },
      border: source === 'PDF' ? '2px solid #FF9800' : 'none'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
            {subsidy.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, ml: 1 }}>
            <Chip
              label={subsidy.category}
              sx={{
                bgcolor: color,
                color: '#fff',
                fontWeight: 600
              }}
              size="small"
            />
            <Chip
              label={source}
              sx={{
                bgcolor: source === 'PDF' ? '#FF9800' : '#2196F3',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.7rem'
              }}
              size="small"
            />
          </Box>
        </Box>

        <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
          {subsidy.description}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <MoneyIcon sx={{ mr: 1, color: '#4CAF50' }} />
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {subsidy.amount}
          </Typography>
        </Box>

        <Typography variant="body2" sx={{ mb: 2 }}>
          <strong>Eligibility:</strong> {subsidy.eligibility}
        </Typography>

        {subsidy.source && subsidy.source !== 'DB' && (
          <Typography variant="body2" sx={{ mb: 2, fontStyle: 'italic', color: 'text.secondary' }}>
            <strong>Source:</strong> {subsidy.source}
          </Typography>
        )}

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Tooltip title={isSelected ? 'Remove from calculator' : 'Add to calculator'}>
            <Button
              variant="outlined"
              onClick={() => onSelectForCalculator(subsidy.id)}
              sx={{
                borderColor: color,
                color: color,
                '&:hover': {
                  borderColor: color,
                  bgcolor: color,
                  color: '#fff'
                }
              }}
            >
              {isSelected ? 'Selected' : 'Select for Calculator'}
            </Button>
          </Tooltip>

          <Tooltip title={isApplied ? 'Already applied' : 'Apply for this subsidy'}>
            <span>
              <Button
                variant="contained"
                onClick={() => onApply(subsidy.id)}
                disabled={isApplied}
                sx={{
                  bgcolor: isApplied ? '#4CAF50' : (source === 'PDF' ? '#FF9800' : '#2196F3'),
                  '&:hover': {
                    bgcolor: isApplied ? '#45a049' : (source === 'PDF' ? '#F57C00' : '#1976D2')
                  },
                  '&:disabled': {
                    bgcolor: '#4CAF50',
                    color: '#fff'
                  }
                }}
              >
                {isApplied ? (
                  <>
                    <CheckCircleIcon sx={{ mr: 1, fontSize: '1rem' }} />
                    Applied
                  </>
                ) : (
                  'Apply Now'
                )}
              </Button>
            </span>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SubsidyCard;
