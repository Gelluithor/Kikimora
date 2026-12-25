// The caretaker's game is a real one: Richard Réti - Savielly Tartakower, Vienna 1910, after Black's 8th move. White is to move and mates on the third move:
// 9. Qd8+! Kxd8 10. Bg5+ and 11. Bd8# or 11. Rd8#. tools/chess.mjs replays the game by the rules and proves the mate.
export const GAME = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4'.split(' ');
export const BOARD = 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR';
export const TAKEN = 'NPPpp'; // off the board: a white knight and two white pawns, two black pawns
