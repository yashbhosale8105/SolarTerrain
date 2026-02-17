import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

const ScrollAnimation = ({ children, delay = 0, direction = 'up', distance = 50, duration = 0.8 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setIsVisible(true);
          setHasAnimated(true);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [hasAnimated]);

  const getTransform = () => {
    switch (direction) {
      case 'up':
        return `translateY(${distance}px)`;
      case 'down':
        return `translateY(-${distance}px)`;
      case 'left':
        return `translateX(${distance}px)`;
      case 'right':
        return `translateX(-${distance}px)`;
      case 'scale':
        return 'scale(0.8)';
      case 'rotate':
        return 'rotateY(15deg) rotateX(15deg)';
      default:
        return `translateY(${distance}px)`;
    }
  };

  const getTransformOrigin = () => {
    switch (direction) {
      case 'rotate':
        return 'center center';
      case 'scale':
        return 'center center';
      default:
        return 'center center';
    }
  };

  return (
    <Box
      ref={elementRef}
      sx={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0) translateX(0) scale(1) rotateY(0) rotateX(0)' : getTransform(),
        transformOrigin: getTransformOrigin(),
        transition: `all ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s`,
        willChange: 'transform, opacity',
        perspective: '1000px',
        '&:hover': {
          transform: direction === 'rotate' ? 'rotateY(5deg) rotateX(5deg) scale(1.02)' : 'scale(1.02)',
          transition: 'transform 0.3s ease'
        }
      }}
    >
      {children}
    </Box>
  );
};

export default ScrollAnimation; 