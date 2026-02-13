import { useState, useEffect, useRef, useCallback } from 'react';

const DecryptedText = ({
  text = '',
  speed = 50,
  maxIterations = 10,
  sequential = false,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  className = '',
  parentClassName = '',
  encryptedClassName = '',
  animateOn = 'view',
}) => {
  const [displayText, setDisplayText] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const containerRef = useRef(null);
  const intervalRef = useRef(null);

  const characters = useOriginalCharsOnly 
    ? [...new Set(text.split(''))]
    : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?'.split('');

  const getRandomChar = useCallback(() => {
    return characters[Math.floor(Math.random() * characters.length)];
  }, [characters]);

  const scrambleText = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);

    const textArray = text.split('');
    const revealed = new Array(textArray.length).fill(false);
    let iterations = 0;

    const animate = () => {
      if (sequential) {
        // Sequential reveal - one character at a time
        let revealIndex = -1;
        
        if (revealDirection === 'start') {
          revealIndex = revealed.findIndex(r => !r);
        } else if (revealDirection === 'end') {
          for (let i = revealed.length - 1; i >= 0; i--) {
            if (!revealed[i]) {
              revealIndex = i;
              break;
            }
          }
        } else if (revealDirection === 'center') {
          const center = Math.floor(revealed.length / 2);
          for (let offset = 0; offset <= center; offset++) {
            if (!revealed[center - offset]) {
              revealIndex = center - offset;
              break;
            }
            if (!revealed[center + offset]) {
              revealIndex = center + offset;
              break;
            }
          }
        }

        if (revealIndex !== -1) {
          revealed[revealIndex] = true;
        }

        const newText = textArray.map((char, i) => {
          if (char === ' ') return ' ';
          if (revealed[i]) return char;
          return getRandomChar();
        }).join('');

        setDisplayText(newText);

        if (revealed.every(r => r)) {
          clearInterval(intervalRef.current);
          setDisplayText(text);
          setIsAnimating(false);
          setHasAnimated(true);
        }
      } else {
        // Non-sequential - random scrambling
        iterations++;
        
        const newText = textArray.map((char, i) => {
          if (char === ' ') return ' ';
          if (iterations >= maxIterations * (i + 1) / textArray.length) {
            return char;
          }
          return getRandomChar();
        }).join('');

        setDisplayText(newText);

        if (iterations >= maxIterations) {
          clearInterval(intervalRef.current);
          setDisplayText(text);
          setIsAnimating(false);
          setHasAnimated(true);
        }
      }
    };

    // Initial scrambled state
    setDisplayText(textArray.map(char => char === ' ' ? ' ' : getRandomChar()).join(''));
    
    intervalRef.current = setInterval(animate, speed);
  }, [text, speed, maxIterations, sequential, revealDirection, getRandomChar, isAnimating]);

  // Intersection Observer for "view" trigger
  useEffect(() => {
    if (animateOn !== 'view') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          scrambleText();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [animateOn, hasAnimated, scrambleText]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (animateOn === 'hover' && !isAnimating) {
      setHasAnimated(false);
      scrambleText();
    }
  };

  // Initialize with scrambled or original text
  useEffect(() => {
    if (animateOn === 'hover') {
      setDisplayText(text);
    } else {
      setDisplayText(text.split('').map(char => char === ' ' ? ' ' : getRandomChar()).join(''));
    }
  }, [text, animateOn, getRandomChar]);

  return (
    <span
      ref={containerRef}
      className={parentClassName}
      onMouseEnter={handleMouseEnter}
      style={{ display: 'inline-block' }}
    >
      {displayText.split('').map((char, i) => (
        <span
          key={i}
          className={
            char === text[i] 
              ? className 
              : encryptedClassName || 'text-green-500/50'
          }
        >
          {char}
        </span>
      ))}
    </span>
  );
};

export default DecryptedText;
