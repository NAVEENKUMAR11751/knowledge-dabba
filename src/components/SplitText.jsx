import React from 'react';
import { motion } from 'framer-motion';

const SplitText = ({ text, className = '', delay = 0 }) => {
    // Split text into words, then characters to handle spacing correctly
    const words = text.split(' ');

    const container = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.05, delayChildren: 0.04 * i + delay },
        }),
    };

    const child = {
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
        hidden: {
            opacity: 0,
            y: 20,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
    };

    return (
        <motion.div
            style={{ overflow: 'hidden', display: 'flex', flexWrap: 'wrap', gap: '0.3em' }} // gap handles space between words
            variants={container}
            initial="hidden"
            animate="visible"
            className={className}
        >
            {words.map((word, index) => (
                <div key={index} style={{ display: 'flex' }}>
                    {Array.from(word).map((letter, idx) => (
                        <motion.span variants={child} key={idx}>
                            {letter}
                        </motion.span>
                    ))}
                </div>
            ))}
        </motion.div>
    );
};

export default SplitText;
