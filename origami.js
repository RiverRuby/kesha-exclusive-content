import React, { useState, useEffect } from 'react';

const App = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hintText, setHintText] = useState('Tap to Unfold');

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300&family=Inter:wght@300;400;500&display=swap');

      :root {
        --bg-color: #EBE8E1;
        --paper-open-color: #F9F8F6;
        --text-main: #3A3835;
        --text-meta: #8C867B;
        --shadow-dark: rgba(138, 131, 120, 0.25);
        --shadow-light: rgba(255, 255, 255, 0.9);
        --fold-line: rgba(138, 131, 120, 0.4);
        --fold-highlight: rgba(255, 255, 255, 0.3);
        --path-crane: path("M 120 160 L 160 140 L 180 180 L 320 100 L 240 200 L 300 280 L 200 260 L 100 280 L 160 220 L 140 200 L 130 180 L 110 170 Z");
        --path-square: path("M 0 133 L 0 0 L 133 0 L 400 0 L 400 200 L 400 400 L 200 400 L 0 400 L 0 266 L 0 200 L 0 166 L 0 133 Z");
        --ease-unfold: cubic-bezier(0.77, 0, 0.175, 1);
      }

      body {
        background-color: var(--bg-color);
        font-family: 'Inter', sans-serif;
        overflow: hidden;
        -webkit-font-smoothing: antialiased;
        color: var(--text-main);
        touch-action: manipulation;
      }

      .stage-container {
        width: 100vw;
        height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
      }

      .stage {
        position: relative;
        width: 400px;
        height: 400px;
        transform: scale(calc(min(85vw, 400px) / 400));
        transform-origin: center center;
        display: flex;
        justify-content: center;
        align-items: center;
        transition: transform 0.3s ease;
      }

      .shadow-host {
        position: absolute;
        width: 100%;
        height: 100%;
        filter: drop-shadow(6px 10px 12px var(--shadow-dark)) drop-shadow(-4px -4px 10px var(--shadow-light));
        transition: filter 1.4s var(--ease-unfold), transform 1.4s var(--ease-unfold);
        transform: scale(0.75) translateY(-2%);
        cursor: pointer;
        will-change: filter, transform;
        -webkit-tap-highlight-color: transparent;
      }

      .shadow-host:active {
        transform: scale(0.72) translateY(0%);
      }

      .origami-element {
        width: 100%;
        height: 100%;
        background-image: url('https://cdn.usegalileo.ai/sd/00a57783-f710-47f3-ab88-0692feaccf8d.png');
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        background-color: #E2DFD8;
        clip-path: var(--path-crane);
        transition: clip-path 1.4s var(--ease-unfold);
        position: relative;
        overflow: hidden;
        will-change: clip-path;
      }

      .paper-overlay {
        position: absolute;
        inset: 0;
        background-color: var(--paper-open-color);
        opacity: 0;
        transition: opacity 1.4s var(--ease-unfold);
        z-index: 1;
      }

      .fold-lines {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        transition: opacity 0.8s ease;
        opacity: 0.8;
        z-index: 2;
      }

      .fold-lines path {
        fill: none;
        stroke: var(--fold-line);
        stroke-width: 1.5px;
        filter: drop-shadow(1px 1px 0px var(--fold-highlight));
      }

      .message-content {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        padding: 2rem;
        opacity: 0;
        transform: scale(0.9) translateY(15px);
        transition: opacity 0.8s ease, transform 1.2s var(--ease-unfold);
        pointer-events: none;
        z-index: 3;
      }

      .message-meta {
        font-size: 0.6rem;
        letter-spacing: 0.3em;
        color: var(--text-meta);
        margin-bottom: 3rem;
        position: relative;
        text-transform: uppercase;
      }

      .message-meta::after {
        content: '';
        position: absolute;
        bottom: -1.2rem;
        left: 50%;
        transform: translateX(-50%);
        width: 1px;
        height: 16px;
        background-color: var(--text-meta);
        opacity: 0.4;
      }

      .message-title {
        font-family: 'Cormorant Garamond', serif;
        font-size: 4rem;
        font-weight: 300;
        font-style: italic;
        letter-spacing: 0.02em;
        color: var(--text-main);
        margin-bottom: 1.2rem;
        line-height: 1;
      }

      .message-body {
        font-family: 'Inter', sans-serif;
        font-size: 0.75rem;
        font-weight: 300;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--text-meta);
        max-width: 80%;
        line-height: 1.8;
      }

      .frame-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        box-shadow: inset 1px 2px 8px rgba(138, 131, 120, 0.05), inset -1px -1px 8px rgba(255, 255, 255, 0.6);
        opacity: 0;
        transition: opacity 1.4s var(--ease-unfold);
        pointer-events: none;
        z-index: 4;
        border: 1px solid rgba(255,255,255,0.4);
      }

      .stage.is-open .shadow-host {
        transform: scale(1) translateY(0);
        filter: drop-shadow(12px 20px 24px rgba(138, 131, 120, 0.12)) drop-shadow(-8px -8px 16px var(--shadow-light));
        cursor: default;
      }

      .stage.is-open .origami-element {
        clip-path: var(--path-square);
      }

      .stage.is-open .paper-overlay {
        opacity: 0.93;
      }

      .stage.is-open .fold-lines {
        opacity: 0;
        transition: opacity 0.4s ease;
      }

      .stage.is-open .frame-overlay {
        opacity: 1;
        transition-delay: 0.3s;
      }

      .stage.is-open .message-content {
        opacity: 1;
        transform: scale(1) translateY(0);
        transition-delay: 0.4s;
        pointer-events: auto;
      }

      .hint-text {
        position: absolute;
        bottom: 12vh;
        left: 50%;
        transform: translateX(-50%);
        font-size: 0.65rem;
        letter-spacing: 0.25em;
        color: var(--text-meta);
        text-transform: uppercase;
        opacity: 0.7;
        transition: opacity 0.5s ease;
        pointer-events: none;
        animation: subtle-pulse 3s infinite ease-in-out;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .hint-text::before {
        content: '';
        display: block;
        width: 1px;
        height: 20px;
        background-color: var(--text-meta);
        opacity: 0.5;
      }

      .stage.is-open ~ .hint-text {
        opacity: 0;
        animation: none;
      }

      @keyframes subtle-pulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 0.8; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const handleTriggerClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      setTimeout(() => {
        setHintText('Tap to Fold');
      }, 500);
    } else {
      setIsOpen(false);
      setTimeout(() => {
        setHintText('Tap to Unfold');
      }, 500);
    }
  };

  return (
    <div className="stage-container" style={{ backgroundColor: '#EBE8E1', width: '100vw', height: '100vh' }}>
      <div className={`stage${isOpen ? ' is-open' : ''}`}>
        <div className="shadow-host" onClick={handleTriggerClick}>
          <div className="origami-element">
            <div className="paper-overlay"></div>

            <svg className="fold-lines" viewBox="0 0 400 400" preserveAspectRatio="none">
              <path d="M 160 220 L 180 180 L 240 200 L 200 260 Z"></path>
              <path d="M 180 180 L 320 100"></path>
              <path d="M 200 260 L 100 280"></path>
              <path d="M 160 220 L 120 160"></path>
              <path d="M 240 200 L 300 280"></path>
              <path d="M 180 180 L 220 140" style={{ opacity: 0.4, strokeWidth: '1px' }}></path>
              <path d="M 200 260 L 140 250" style={{ opacity: 0.4, strokeWidth: '1px' }}></path>
            </svg>

            <div className="frame-overlay"></div>

            <div className="message-content">
              <div className="message-meta">Layers // 01</div>
              <h1 className="message-title">Reveal</h1>
              <p className="message-body">True form emerges when we allow the complex layers to unfold.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="hint-text">{hintText}</div>
    </div>
  );
};

export default App;