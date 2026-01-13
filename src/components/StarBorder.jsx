import React from 'react';

const StarBorder = ({
    as: Component = 'button',
    className = '',
    color = 'cyan',
    speed = '6s',
    children,
    ...props
}) => {
    return (
        <Component className={`star-border-container ${className}`} {...props}>
            <div
                className="border-gradient-bottom"
                style={{
                    background: `radial-gradient(circle, ${color}, transparent 10%)`,
                    animationDuration: speed,
                }}
            ></div>
            <div
                className="border-gradient-top"
                style={{
                    background: `radial-gradient(circle, ${color}, transparent 10%)`,
                    animationDuration: speed,
                }}
            ></div>
            <div className="inner-content">{children}</div>
            <style>{`
        .star-border-container {
          position: relative;
          display: inline-block;
          padding: 1px;
          border-radius: 999px; /* Pill shape standard */
          background: transparent;
          overflow: hidden;
          cursor: pointer;
        }

        .border-gradient-bottom {
          position: absolute;
          width: 300%;
          height: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.8;
          z-index: 0;
          animation: star-border-rotate infinite linear;
        }
        
        .border-gradient-top {
          position: absolute;
          width: 300%;
          height: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.8;
          z-index: 0;
          animation: star-border-rotate infinite linear;
          animation-direction: reverse; /* Optional for double effect */
        }

        .inner-content {
          position: relative;
          z-index: 1;
          background: var(--bg-void); /* Default to dark, override if needed */
          border-radius: 999px;
          padding: 0.6rem 1.25rem;
          color: var(--text-main);
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        /* Adjust background for Light Mode */
        [data-theme='light'] .inner-content {
            background: var(--bg-surface);
        }

        @keyframes star-border-rotate {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
             transform: translate(-50%, -50%) rotate(360deg);
          }
        }
      `}</style>
        </Component>
    );
};

export default StarBorder;
