import React, { useEffect, useState, useRef } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

export default function AnimatedCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  const springConfig = { damping: 25, stiffness: 400 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    // Check if device has pointer (not touch)
    const hasPointer = window.matchMedia('(pointer: fine)').matches;
    if (!hasPointer) return;

    setIsVisible(true);

    const moveCursor = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e) => {
      const target = e.target;
      
      // Check for interactive elements
      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('[role="button"]') ||
        target.closest('.cursor-pointer') ||
        target.dataset.cursor === 'pointer'
      ) {
        setIsHovering(true);
        setCursorText(target.dataset.cursorText || '');
      }
    };

    const handleMouseOut = (e) => {
      const target = e.target;
      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('[role="button"]') ||
        target.closest('.cursor-pointer') ||
        target.dataset.cursor === 'pointer'
      ) {
        setIsHovering(false);
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, [cursorX, cursorY]);

  if (!isVisible) return null;

  return (
    <>
      {/* Main cursor dot */}
      <motion.div
        className="cursor-main"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          position: 'fixed',
          top: 0,
          left: 0,
          width: isHovering ? 48 : 12,
          height: isHovering ? 48 : 12,
          marginLeft: isHovering ? -24 : -6,
          marginTop: isHovering ? -24 : -6,
          borderRadius: '50%',
          background: isHovering 
            ? 'rgba(59, 130, 246, 0.15)' 
            : 'linear-gradient(135deg, #3b82f6, #6366f1)',
          border: isHovering ? '2px solid rgba(59, 130, 246, 0.5)' : 'none',
          pointerEvents: 'none',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mixBlendMode: isHovering ? 'normal' : 'difference',
        }}
        animate={{
          scale: isClicking ? 0.8 : 1,
        }}
        transition={{ duration: 0.15 }}
      >
        {cursorText && (
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: '#3b82f6',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {cursorText}
          </motion.span>
        )}
      </motion.div>

      {/* Trailing ring */}
      <motion.div
        className="cursor-ring"
        style={{
          x: cursorX,
          y: cursorY,
          position: 'fixed',
          top: 0,
          left: 0,
          width: isHovering ? 64 : 32,
          height: isHovering ? 64 : 32,
          marginLeft: isHovering ? -32 : -16,
          marginTop: isHovering ? -32 : -16,
          borderRadius: '50%',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          pointerEvents: 'none',
          zIndex: 9998,
        }}
        animate={{
          scale: isClicking ? 0.9 : 1,
          opacity: isHovering ? 0.6 : 0.3,
        }}
        transition={{
          type: 'spring',
          damping: 30,
          stiffness: 200,
          mass: 0.5,
        }}
      />

      {/* Cursor trail effect */}
      <CursorTrail cursorX={cursorX} cursorY={cursorY} />

      <style>{`
        * {
          cursor: none !important;
        }
        
        @media (pointer: coarse) {
          * {
            cursor: auto !important;
          }
          .cursor-main,
          .cursor-ring,
          .cursor-trail {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}

function CursorTrail({ cursorX, cursorY }) {
  const trailRef = useRef([]);
  const maxTrail = 8;

  useEffect(() => {
    const interval = setInterval(() => {
      trailRef.current = [
        { x: cursorX.get(), y: cursorY.get(), id: Date.now() },
        ...trailRef.current.slice(0, maxTrail - 1),
      ];
    }, 50);

    return () => clearInterval(interval);
  }, [cursorX, cursorY]);

  return (
    <>
      {trailRef.current.map((point, index) => (
        <motion.div
          key={point.id}
          className="cursor-trail"
          initial={{ opacity: 0.6 - index * 0.07, scale: 1 - index * 0.1 }}
          animate={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'fixed',
            left: point.x,
            top: point.y,
            width: 8,
            height: 8,
            marginLeft: -4,
            marginTop: -4,
            borderRadius: '50%',
            background: `rgba(99, 102, 241, ${0.3 - index * 0.04})`,
            pointerEvents: 'none',
            zIndex: 9997,
          }}
        />
      ))}
    </>
  );
}
