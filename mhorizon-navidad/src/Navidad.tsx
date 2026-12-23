import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {ALTO, ANCHO, DURACION, FPS} from './datos';
import {cargarEscena, pintar, Recursos} from './escena';
import {cargarFuentes} from './fuentes';
import {Titulos} from './Titulos';

let promesa: Promise<Recursos> | null = null;
const recursos = () => (promesa ??= Promise.all([cargarEscena(), cargarFuentes()]).then(([r]) => r));

const Escena: React.FC<{R: Recursos}> = ({R}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const dibujar = useCallback(() => {
    const x = ref.current?.getContext('2d', {alpha: false});
    if (x) pintar(x, R, frame);
  }, [R, frame]);
  useLayoutEffect(dibujar, [dibujar]);
  return <canvas ref={ref} width={ANCHO} height={ALTO} style={{width: ANCHO, height: ALTO}} />;
};

export const Navidad: React.FC = () => {
  const frame = useCurrentFrame();
  const [R, setR] = useState<Recursos | null>(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [espera] = useState(() => delayRender('Cargando fotos, escena y fuentes', {timeoutInMilliseconds: 60000}));

  useEffect(() => {
    recursos().then(setR).catch(cancelRender);
  }, [cancelRender]);
  useEffect(() => {
    if (R) continueRender(espera);
  }, [R, espera, continueRender]);

  const negro = interpolate(frame, [0, 0.9 * FPS, DURACION - 1.1 * FPS, DURACION - 4], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#0b0604'}}>
      {R ? (
        <>
          <Escena R={R} />
          <Titulos />
        </>
      ) : null}
      <AbsoluteFill style={{backgroundColor: '#0b0604', opacity: negro}} />
      <Audio src={staticFile('audio/villancico.mp3')} />
    </AbsoluteFill>
  );
};
