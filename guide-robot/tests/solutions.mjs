/* Une solution par niveau écrit, complété ou corrigé (non publié). */
import { A, G, D, S, R, U, SI, SIN, MET, AJ, DIRE, V, SOL, op, c } from '../niveaux.js';
import { N } from '../niveaux5.js';
const arr = c('arrivee'), neige = c('neige'), dev = c('devant'), P = V('pas'), pc = V('pièces');
const GD = [U(arr, SIN(dev, [A], [SIN(c('droite'), [D], [G])]))], NEIGE = [U(arr, A, SI(neige, G))];
const main = [U(arr, SIN(c('droite'), [D, A], [SIN(dev, [A], [G])]))];
const T = V('taille'), X = V('x'), fois = k => MET('x', op('*', X, k));
export default {
  '5a1': [A, A, A], '5a3': [A, A, G, A, A], '5a5': [A, A, D, A, A, G, A, D, A], '5a6': [A, A, A, D, A, A, D, A, A, A], '5a7': [A, A, D, A, A, D, A, A],
  '5b1': [R(10, A)], '5b2': [R(4, A), D, R(3, A)], '5b5': [R(4, A), G, R(3, A)], '5b6': [R(5, A), D, R(4, A), D, R(3, A)],
  '5c2': [R(4, A, A, D)], '5c3': [R(3, A, D, A, G)], '5c4': [R(2, A, A, D, A, A, A, D)], '5c6': [R(3, A, A, G, A, D), A, A],
  '5d2': [R(5, A), G, R(3, A)], '5d3': [R(2, A), D, R(5, A)], '5d5': [D, R(4, A), D, R(4, A)],
  '5e3': [MET('taille', 3), R(4, N(T), D)], '5e5': [MET('taille', 2), R(4, N(T), D, AJ('taille', 1))], '5e6': [MET('taille', 2), R(3, N(T), G, AJ('taille', 1))], '5e7': [MET('taille', 2), R(4, N(T), D, AJ('taille', 2))],
  '5f3': [MET('x', SOL), fois(3), AJ('x', 5), DIRE(X)], '5f4': [MET('x', SOL), AJ('x', 5), fois(2), DIRE(X)], '5f5': [MET('x', SOL), AJ('x', 6), fois(4), DIRE(X)],
  '4a1': [A, G, A, A, D, A, A], '4a4': [R(6, A), D, R(5, A)], '4a5': [R(3, A, A, D, A, G)], '4a6': [R(3, A, A, A, D)], '4a7': [R(3, A, G, A, D, A, D, A, G, A)],
  '4b1': [U(arr, A)], '4b3': [U(neige, A), D, U(arr, A)], '4b5': [U(arr, A, S)], '4b6': [U(neige, A), D, U(arr, A)],
  '4c2': NEIGE, '4c3': [U(arr, SIN(c('caisse'), [S], [A]))], '4c5': [U(arr, SIN(dev, [A], [D]))], '4c6': [U(arr, SIN(dev, [A], [D]))], '4c7': GD,
  '4d3': [MET('pas', SOL), R(P, A), D, R(P, A)], '4d4': [MET('pas', SOL), R(3, R(P, A), G)],
  '4d6': [U(arr, A, SI(c('piece'), AJ('pièces', 1))), DIRE(pc)], '4d7': [MET('pièces', 0), U(arr, A, SI(c('piece'), AJ('pièces', 1))), DIRE(pc)],
  '4d8': [U(arr, A, AJ('total', SOL)), DIRE(V('total'))],
  '4d9': [U(arr, SIN(c('caisse'), [S], [SIN(dev, [A], [D])]), SI(c('piece'), AJ('pièces', 1))), DIRE(pc)],
  '3a1': NEIGE, '3a3': [U(arr, SIN(c('caisse'), [S], [SIN(dev, [A], [D])]))], '3a4': [U(arr, SIN(dev, [A], [SIN(c('gauche'), [G], [D])]))],
  '3b3': [R(3, R(4, A), D)], '3b4': [R(3, R(3, A), D, R(2, A), G)], '3b5': [R(2, A, G, R(2, A), D, R(2, A), D, R(2, A), G, A)],
  '3b6': [R(3, R(3, A), D, D, R(3, A), G), R(3, A)],
  '3c3': [MET('pas', 1), R(5, R(P, A), D, AJ('pas', 2))], '3c4': [MET('pas', 6), R(5, R(P, A), D, AJ('pas', -1))], '3c5': [MET('pas', 1), R(4, R(P, A), D, AJ('pas', 1))],
  '3c6': [U(arr, A, SI(c('piece'), AJ('points', 3)), SI(neige, AJ('points', -2))), DIRE(V('points'))],
  '3c8': [U(arr, A, SI(op('>', SOL, V('record')), MET('record', SOL))), DIRE(V('record'))],
  '3d2': [R(op('*', 2, SOL), A)], '3d3': [R(op('+', op('*', 2, SOL), 1), A)], '3d4': [MET('pas', SOL), R(P, A), D, R(op('-', 8, P), A)], '3d5': [R(op('*', SOL, SOL), A)],
  '3d6': [U(arr, A, SIN(op('>', SOL, 5), [D], [SI(op('>', SOL, 0), G)]))],
  '3e1': GD, '3e3': main, '3e4': main, '3e5': main,
};
