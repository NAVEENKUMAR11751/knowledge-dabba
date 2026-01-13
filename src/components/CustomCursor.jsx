import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const TRAIL_LENGTH = 12;

const CustomCursor = () => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const [isHovering, setIsHovering] = useState(false);

    // Create a spring for the main cursor
    const springConfig = { damping: 25, stiffness: 700 };
    const cursorX = useSpring(mouseX, springConfig);
    const cursorY = useSpring(mouseY, springConfig);

    // Create an array of springs for the trail
    // We can't run hooks in loops easily, so we repeat manually or use a fixed array of hooks
    // For a simple smooth trail, we can just use delays, but chained springs are better.
    // Simplifying: Use one spring value, but render dots with delay is not possible with direct value.
    // Solution: Multiple springs with graduated stiffness.

    const trailSprings = Array.from({ length: TRAIL_LENGTH }).map((_, i) => {
        return {
            x: useSpring(mouseX, { damping: 20 + i * 2, stiffness: 200 - i * 10 }),
            y: useSpring(mouseY, { damping: 20 + i * 2, stiffness: 200 - i * 10 })
        };
    });

    useEffect(() => {
        const mouseMove = (e) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };

        const mouseOver = (e) => {
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('.clickable')) {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener('mousemove', mouseMove);
        window.addEventListener('mouseover', mouseOver);

        return () => {
            window.removeEventListener('mousemove', mouseMove);
            window.removeEventListener('mouseover', mouseOver);
        };
    }, [mouseX, mouseY]);

    return (
        <div style={{ pointerEvents: 'none', position: 'fixed', top: 0, left: 0, zIndex: 9999 }}>
            {/* Trail Dots */}
            {trailSprings.map((spring, index) => (
                <motion.div
                    key={index}
                    style={{
                        x: spring.x,
                        y: spring.y,
                        position: 'absolute',
                        width: isHovering ? 12 : 8,
                        height: isHovering ? 12 : 8,
                        backgroundColor: index === 0 ? 'var(--accent, #ec4899)' : 'var(--primary, #6366f1)',
                        borderRadius: '50%',
                        opacity: 1 - (index / TRAIL_LENGTH),
                        translateX: '-50%',
                        translateY: '-50%',
                        scale: 1 - (index / TRAIL_LENGTH),
                    }}
                />
            ))}
            {/* Main Cursor (Sharp) */}
            <motion.div
                style={{
                    x: mouseX,
                    y: mouseY,
                    position: 'absolute',
                    width: '8px',
                    height: '8px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    translateX: '-50%',
                    translateY: '-50%',
                    mixBlendMode: 'difference'
                }}
            />
        </div>
    );
};

export default CustomCursor;
