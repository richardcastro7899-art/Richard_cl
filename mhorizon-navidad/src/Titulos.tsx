import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {FPS, T, TEXTOS} from './datos';
import {MARCA, TEXTO, TITULO} from './fuentes';

const fijo = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const suave = Easing.bezier(0.33, 0, 0.2, 1);
const v = (t: number, a: number, b: number, e: (n: number) => number = suave) => interpolate(t, [a, b], [0, 1], {...fijo, easing: e});

/** Texto que se escribe de izquierda a derecha con un destello en la punta. */
const Escrito: React.FC<{t: number; desde: number; dura: number; children: string; tam: number}> = ({t, desde, dura, children, tam}) => {
  const p = v(t, desde, desde + dura, Easing.bezier(0.45, 0.05, 0.4, 1));
  const corte = p * 116 - 8;
  const punta = p > 0 && p < 1;
  const capa: React.CSSProperties = {
    fontFamily: TITULO,
    fontSize: tam,
    lineHeight: 1.18,
    whiteSpace: 'nowrap',
    padding: '0.12em 0.22em 0.2em',
  };
  const debajo: React.CSSProperties = {...capa, position: 'absolute', left: 0, top: 0};
  const mascara = `linear-gradient(97deg, #000 ${corte}%, transparent ${corte + 8}%)`;
  return (
    <div style={{position: 'relative', display: 'inline-block', fontSize: tam, margin: '-0.12em -0.22em -0.2em'}}>
      <div style={{position: 'relative', maskImage: mascara, WebkitMaskImage: mascara}}>
        <div style={{...debajo, color: 'rgba(20,8,2,.9)', filter: 'blur(14px)'}}>{children}</div>
        <div style={{...debajo, color: '#7a3f10', translate: '0px 3px'}}>{children}</div>
        <div
          style={{
            ...capa,
            position: 'relative',
            color: 'transparent',
            backgroundImage: 'linear-gradient(176deg, #fff4d2 18%, #f7d88c 46%, #dfa548 72%, #f8dc98 92%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          {children}
        </div>
      </div>
      {punta ? (
        <div
          style={{
            position: 'absolute',
            left: `${Math.min(100, corte + 3)}%`,
            top: `${52 + 16 * Math.sin(t * 21)}%`,
            width: 150,
            height: 150,
            translate: '-75px -75px',
            background: 'radial-gradient(circle, rgba(255,246,214,1) 0%, rgba(255,214,130,.6) 9%, rgba(255,170,70,.16) 32%, rgba(255,150,50,0) 66%)',
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
    </div>
  );
};

/** Logotipo tal como aparece en las tazas: la «O» es un horizonte con el arco superior naranja. */
export const Marca: React.FC<{alto: number}> = ({alto}) => {
  const r = 50;
  const arco = (a: number, b: number) => {
    const p = (g: number) => `${60 + r * Math.cos((g * Math.PI) / 180)} ${60 - r * Math.sin((g * Math.PI) / 180)}`;
    return `M ${p(a)} A ${r} ${r} 0 0 1 ${p(b)}`;
  };
  return (
    <div style={{display: 'flex', alignItems: 'center', fontFamily: MARCA, fontSize: alto / 0.7, lineHeight: 1, color: '#fff', textShadow: '0 2px 18px rgba(20,8,2,.7)'}}>
      <span>MH</span>
      <svg viewBox="0 0 120 120" style={{height: alto * 1.115, margin: `0 ${alto * 0.03}px 0 ${alto * 0.05}px`, translate: `0px ${alto * 0.015}px`}}>
        <path d={arco(174, 6)} fill="none" stroke="#F07A28" strokeWidth={15} />
        <path d={arco(-9, -171)} fill="none" stroke="#fff" strokeWidth={15} />
      </svg>
      <span>RIZON</span>
    </div>
  );
};

const Sombra: React.FC<{x: number; y: number; w: number; h: number; o: number}> = ({x, y, w, h, o}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, background: 'radial-gradient(closest-side, rgba(16,7,3,.86), rgba(16,7,3,.55) 48%, rgba(16,7,3,0))'}} />
);

export const Titulos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const salA = v(t, T.idea - 0.5, T.idea - 0.05);
  const salB = v(t, T.zambullida - 0.1, T.zambullida + 0.4);
  const salG = v(t, T.alejar - 0.1, T.alejar + 0.55);
  const centro: React.CSSProperties = {alignItems: 'center', justifyContent: 'center', textAlign: 'center'};

  return (
    <AbsoluteFill>
      {t < T.zambullida + 0.5 ? (
        <Sombra x={960} y={540} w={2100} h={1080} o={0.72 * v(t, 0.5, 1.6) * (1 - salB)} />
      ) : null}

      {t < T.idea ? (
        <AbsoluteFill style={{...centro, opacity: 1 - salA, translate: `0px ${-24 * salA}px`}}>
          <div style={{opacity: v(t, 0.55, 1.25), marginBottom: 34}}>
            <Marca alto={46} />
          </div>
          <Escrito t={t} desde={T.apertura} dura={1.25} tam={236}>
            {TEXTOS.apertura}
          </Escrito>
        </AbsoluteFill>
      ) : null}

      {t >= T.idea && t < T.zambullida + 0.5 ? (
        <AbsoluteFill style={{...centro, opacity: 1 - salB, scale: String(1 + 0.35 * salB)}}>
          <Escrito t={t} desde={T.idea} dura={0.95} tam={164}>
            {TEXTOS.idea[0]}
          </Escrito>
          <Escrito t={t} desde={T.idea + 0.75} dura={0.7} tam={164}>
            {TEXTOS.idea[1]}
          </Escrito>
        </AbsoluteFill>
      ) : null}

      {t > T.gracias - 0.4 && t < T.alejar + 0.6 ? (
        <AbsoluteFill style={{opacity: 1 - salG}}>
          <Sombra x={1330} y={520} w={1500} h={900} o={v(t, T.gracias - 0.4, T.gracias + 0.4) * 0.9} />
          <div style={{position: 'absolute', left: 890, top: 330}}>
            <div>
              <Escrito t={t} desde={T.gracias} dura={0.85} tam={158}>
                {TEXTOS.gracias[0]}
              </Escrito>
            </div>
            <div>
              <Escrito t={t} desde={T.gracias + 0.65} dura={0.8} tam={158}>
                {TEXTOS.gracias[1]}
              </Escrito>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {t > T.cierre - 1.4 ? (
        <AbsoluteFill>
          <Sombra x={430} y={500} w={1750} h={1300} o={v(t, T.cierre - 1.4, T.cierre + 0.2)} />
          <div style={{position: 'absolute', left: 104, top: 282, width: 760}}>
            <Escrito t={t} desde={T.cierre} dura={1.5} tam={186}>
              {TEXTOS.cierre}
            </Escrito>
            <div
              style={{
                marginTop: 30,
                marginLeft: 8,
                fontFamily: TEXTO,
                fontSize: 41,
                lineHeight: 1.3,
                color: '#fff3dc',
                textShadow: '0 2px 16px rgba(20,8,2,.8)',
                opacity: v(t, T.deseo, T.deseo + 0.8),
                translate: `0px ${14 * (1 - v(t, T.deseo, T.deseo + 0.8))}px`,
              }}
            >
              {TEXTOS.deseo}
            </div>
            <div style={{marginTop: 74, marginLeft: 8, opacity: v(t, T.marca, T.marca + 0.8)}}>
              <Marca alto={44} />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 112,
              bottom: 44,
              fontFamily: TEXTO,
              fontSize: 19,
              color: 'rgba(255,240,215,.72)',
              opacity: v(t, T.credito, T.credito + 0.8),
            }}
          >
            {TEXTOS.credito}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
