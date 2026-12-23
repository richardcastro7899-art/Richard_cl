import React from 'react';
import {Composition} from 'remotion';
import {ALTO, ANCHO, DURACION, FPS} from './datos';
import {Navidad} from './Navidad';

export const Root: React.FC = () => (
  <Composition id="Navidad" component={Navidad} durationInFrames={DURACION} fps={FPS} width={ANCHO} height={ALTO} />
);
